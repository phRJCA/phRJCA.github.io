/* Speak mode engine. Two recognizers listen to the same press of the talk key:
   - Vosk (vosk-browser, small English model, ~41 MB once, then browser cache), offline. It is
     given only the lines in reach (plus "um"/"uh" and [unk]) and picks one or none, which is
     what makes lone short words like "Hi" work. A match strikes as soon as the key is up.
   - The browser's SpeechRecognition (Chrome/Edge/Safari) for everything Vosk can't place.
     Chrome sends that audio to Google.
   Measured on 240 simulated push-to-talk clips: Chrome 71%, Vosk 78%, both 83%.
   ?asr=whisper or ?asr=moonshine switch to the older in-browser transformers.js models.
   The game calls: load(onProgress), start(onMax, track, lines), stop() -> {text, alts}. */
(function () {
  // The self-contained build (transformers.web.js imports onnxruntime-web by bare name).
  const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.1/dist/transformers.min.js";
  // ?asr=moonshine (test switch): Moonshine Tiny (~30 MB q8, MIT). Its cost scales with the
  // length of what you say, where Whisper always encodes a padded 30 s window.
  const PARAM = new URLSearchParams(location.search).get("asr");
  const ASR = PARAM === "moonshine" ? "moonshine" : "whisper";
  // The browser's own recognizer (Chrome/Edge/Safari) answers in a few hundred ms with no
  // download, but Chrome sends the audio to Google. It is the default where it exists;
  // ?asr=whisper or ?asr=moonshine forces the local model, which is also the fallback.
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let useWeb = !!SR && (PARAM === null || PARAM === "web" || PARAM === "vosk");
  const useVosk = PARAM === null || PARAM === "vosk";
  if (PARAM === "vosk") useWeb = false;
  const VOSK_LIB = "https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js";
  const VOSK_MODEL = "/assets/models/vosk-model-small-en-us-0.15.tar.gz";
  const FILLERS = ["um", "uh"];
  const MODEL = ASR === "moonshine" ? "onnx-community/moonshine-tiny-ONNX" : "onnx-community/whisper-base.en";
  const RATE = 16000; // Whisper hears 16 kHz mono
  const MAX_SECONDS = 8;
  // Keep listening this long after the key comes up: a quick "Hi" is often released
  // before its end reaches the recognizer, which then hears nothing.
  const TAIL_MS = 350;

  const WORKER_SRC = [
    'import { pipeline, env } from "' + LIB + '";',
    "env.allowLocalModels = false;",
    "let asr = null;",
    "self.onmessage = async (e) => {",
    "  const { id, type, audio } = e.data;",
    "  try {",
    '    if (type === "load") {',
    '      asr = asr || await pipeline("automatic-speech-recognition", "' + MODEL + '", {',
    '        dtype: { encoder_model: "q8", decoder_model_merged: "q8" },',
    '        device: "wasm",',
    '        progress_callback: (p) => self.postMessage({ id, type: "progress", p: p })',
    "      });",
    '      self.postMessage({ id, type: "done" });',
    '    } else if (type === "run") {',
    "      const t0 = performance.now();",
    // Moonshine caps its output length by the audio length, so a short "Hi" comes back
    // cut off; half a second of silence on each side (2 s minimum) gives it room.
    ASR === "moonshine"
      ? "      const pad = Math.max(8000, Math.ceil((32000 - audio.length) / 2)); const a = new Float32Array(audio.length + pad * 2); a.set(audio, pad);" +
        " const out = await asr(a, { max_new_tokens: 40 });"
      : "      const out = await asr(audio);",
    '      self.postMessage({ id, type: "done", text: out.text || "", ms: performance.now() - t0 });',
    "    }",
    "  } catch (err) {",
    '    self.postMessage({ id, type: "error", error: String((err && err.message) || err) });',
    "  }",
    "};"
  ].join("\n");

  let worker = null;
  let nextId = 1;
  const pending = {};
  let loading = null;
  let ready = false;

  function getWorker() {
    if (worker) return worker;
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
    worker = new Worker(url, { type: "module" });
    worker.onmessage = function (e) {
      const job = pending[e.data.id];
      if (!job) return;
      if (e.data.type === "progress") {
        if (job.onProgress) job.onProgress(e.data.p);
        return;
      }
      delete pending[e.data.id];
      if (e.data.type === "error") job.reject(new Error(e.data.error));
      else job.resolve(e.data);
    };
    // A worker that fails to start (e.g. the library can't load) must not leave callers waiting.
    worker.onerror = function (e) {
      Object.keys(pending).forEach(function (id) {
        pending[id].reject(new Error((e && e.message) || "speech worker failed"));
        delete pending[id];
      });
      worker = null;
    };
    return worker;
  }

  function ask(msg, onProgress, transfer) {
    return new Promise(function (resolve, reject) {
      const id = nextId++;
      pending[id] = { resolve: resolve, reject: reject, onProgress: onProgress };
      getWorker().postMessage(Object.assign({ id: id }, msg), transfer || []);
    });
  }

  // Download progress across the model files, as one 0..1 number.
  function load(onProgress) {
    if (loading) return loading;
    const files = {};
    loading = ask({ type: "load" }, function (p) {
      if (!p || !p.file || p.total == null) return;
      files[p.file] = { loaded: p.loaded || 0, total: p.total || 0 };
      let a = 0;
      let b = 0;
      Object.keys(files).forEach(function (k) {
        a += files[k].loaded;
        b += files[k].total;
      });
      if (onProgress && b) onProgress(a / b, b);
    }).then(function () {
      ready = true;
    }, function (err) {
      loading = null;
      throw err;
    });
    return loading;
  }

  // Any decodable audio (mic recording, mp3) -> 16 kHz mono Float32Array.
  async function toWhisperAudio(arrayBuffer) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    ctx.close();
    const len = Math.max(1, Math.ceil(decoded.duration * RATE));
    const off = new OfflineAudioContext(1, len, RATE);
    const src = off.createBufferSource();
    src.buffer = decoded;
    src.connect(off.destination);
    src.start();
    const out = await off.startRendering();
    return out.getChannelData(0).slice();
  }

  async function transcribe(audio) {
    await load();
    const r = await ask({ type: "run", audio: audio }, null, [audio.buffer]);
    return { text: r.text.trim(), ms: Math.round(r.ms) };
  }

  async function transcribeUrl(url, noise) {
    const buf = await (await fetch(url)).arrayBuffer();
    const audio = await toWhisperAudio(buf);
    if (noise) addNoise(audio, noise);
    return transcribe(audio);
  }

  // Mix white noise in at a signal-to-noise ratio in dB (for the robustness test).
  function addNoise(audio, snrDb) {
    let p = 0;
    for (let i = 0; i < audio.length; i += 1) p += audio[i] * audio[i];
    p /= audio.length || 1;
    const amp = Math.sqrt(p / Math.pow(10, snrDb / 10) * 3);
    for (let i = 0; i < audio.length; i += 1) audio[i] += (Math.random() * 2 - 1) * amp;
  }

  let stream = null;
  let recorder = null;
  let chunks = [];
  let stopTimer = 0;

  // onMax runs if the player is still talking after MAX_SECONDS (the game then calls stop()).
  async function start(onMax, track) {
    if (recorder) return;
    // A test can pass an audio track (?debug=1 play-tests); players always use the microphone.
    stream = track ? new MediaStream([track]) : await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }
    });
    chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = function (e) {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    recorder.start();
    stopTimer = setTimeout(function () { if (recorder && onMax) onMax(); }, MAX_SECONDS * 1000);
  }

  // Stop listening and return what Whisper heard ("" if nothing was recorded).
  async function stop() {
    if (!recorder) return { text: "", ms: 0 };
    clearTimeout(stopTimer);
    await new Promise(function (r) { setTimeout(r, TAIL_MS); });
    const rec = recorder;
    recorder = null;
    const done = new Promise(function (resolve) { rec.onstop = resolve; });
    rec.stop();
    await done;
    stream.getTracks().forEach(function (tr) { tr.stop(); });
    stream = null;
    if (!chunks.length) return { text: "", ms: 0 };
    const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
    const audio = await toWhisperAudio(await blob.arrayBuffer());
    if (audio.length < RATE * 0.25) return { text: "", ms: 0 };
    return transcribe(audio);
  }

  // --- Browser recognizer -------------------------------------------------------------
  let web = null;

  function webStart(onMax, track) {
    return new Promise(function (resolve, reject) {
      const rec = new SR();
      rec.lang = "en-US";
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      const st = { rec: rec, finals: [], interim: "", alts: [], conf: 0, error: "", started: false };
      st.ended = new Promise(function (done) { rec.onend = done; });
      rec.onstart = function () {
        st.started = true;
        resolve();
      };
      rec.onresult = function (e) {
        st.finals = [];
        st.interim = "";
        st.alts = [];
        for (let i = 0; i < e.results.length; i += 1) {
          const res = e.results[i];
          if (res.isFinal) st.finals.push(res[0].transcript);
          else st.interim += res[0].transcript;
        }
        // One finished phrase (the usual case): keep every guess, so "high" can lose to "hi".
        if (e.results.length === 1 && e.results[0].isFinal) {
          for (let j = 0; j < e.results[0].length; j += 1) st.alts.push(e.results[0][j].transcript.trim());
          st.conf = e.results[0][0].confidence || 0;
        }
      };
      rec.onerror = function (e) {
        st.error = e.error || "error";
        // No service (offline, or a browser without Google's backend): use Whisper from now on.
        if (st.error === "network" || st.error === "service-not-allowed" || st.error === "language-not-supported") useWeb = false;
        if (!st.started) {
          web = null;
          reject(new Error(st.error));
        }
      };
      web = st;
      try {
        // Chrome 135+ takes the track (one microphone for both recognizers); others open their own.
        if (track) {
          try { rec.start(track); } catch (err) { rec.start(); }
        } else rec.start();
      } catch (err) {
        web = null;
        reject(err);
        return;
      }
      stopTimer = setTimeout(function () { if (web === st && onMax) onMax(); }, MAX_SECONDS * 1000);
    });
  }

  async function webStop(noTail) {
    const st = web;
    web = null;
    clearTimeout(stopTimer);
    const t0 = performance.now();
    if (!noTail) await new Promise(function (r) { setTimeout(r, TAIL_MS); });
    st.rec.stop();
    await st.ended;
    if (st.error && st.error !== "no-speech" && st.error !== "aborted") throw new Error(st.error);
    const text = (st.finals.join(" ") || st.interim).trim();
    return { text: text, alts: st.alts.length ? st.alts : [], conf: st.conf, ms: Math.round(performance.now() - t0), engine: "web" };
  }

  // --- Vosk -------------------------------------------------------------------------------
  let voskModel = null;
  let voskLoad = null;
  let voskFail = false;

  function loadVosk() {
    if (!useVosk || voskFail) return Promise.resolve(null);
    if (voskModel) return Promise.resolve(voskModel);
    if (voskLoad) return voskLoad;
    voskLoad = new Promise(function (resolve, reject) {
      if (window.Vosk) { resolve(); return; }
      const tag = document.createElement("script");
      tag.src = VOSK_LIB;
      tag.onload = resolve;
      tag.onerror = function () { reject(new Error("vosk library")); };
      document.head.appendChild(tag);
    }).then(function () {
      return window.Vosk.createModel(VOSK_MODEL);
    }).then(function (m) {
      voskModel = m;
      return m;
    }, function () {
      voskFail = true;
      voskLoad = null;
      return null;
    });
    return voskLoad;
  }

  function lineForm(text) {
    return String(text || "").toLowerCase().replace(/[^a-z'\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  // What Vosk said, as one of the lines, or "" (fillers dropped; any [unk] means no).
  function voskLine(segs, lines) {
    const words = segs.join(" ").split(" ").filter(function (w) { return w && FILLERS.indexOf(w) < 0; });
    if (words.indexOf("[unk]") >= 0) return "";
    const said = words.join(" ");
    return lines.indexOf(said) >= 0 ? said : "";
  }

  function voskStart(track, lines) {
    if (!voskModel || !lines.length) return null;
    const grammar = lines.slice();
    FILLERS.forEach(function (f) { lines.forEach(function (l) { grammar.push(f + " " + l); }); });
    grammar.push("[unk]");
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const rec = new voskModel.KaldiRecognizer(ctx.sampleRate, JSON.stringify(grammar));
    const v = { ctx: ctx, rec: rec, segs: [], waiters: [] };
    rec.on("result", function (m) {
      const t = (m && m.result && m.result.text) || "";
      if (t) v.segs.push(t);
      v.waiters.splice(0).forEach(function (w) { w(); });
    });
    const src = ctx.createMediaStreamSource(new MediaStream([track]));
    const node = ctx.createScriptProcessor(4096, 1, 1);
    node.onaudioprocess = function (e) {
      try { rec.acceptWaveform(e.inputBuffer); } catch (err) { /* recognizer gone */ }
    };
    src.connect(node);
    node.connect(ctx.destination);
    v.src = src;
    v.node = node;
    if (ctx.state === "suspended") ctx.resume();
    return v;
  }

  async function voskStop(v, lines) {
    const done = new Promise(function (r) { v.waiters.push(r); });
    try { v.rec.retrieveFinalResult(); } catch (err) { /* ignore */ }
    await Promise.race([done, new Promise(function (r) { setTimeout(r, 1200); })]);
    try { v.node.disconnect(); v.src.disconnect(); } catch (err) { /* ignore */ }
    try { v.rec.remove(); } catch (err) { /* ignore */ }
    v.ctx.close();
    return voskLine(v.segs, lines);
  }

  // --- One press of the talk key: Vosk and the browser recognizer together ----------------
  let sess = null;

  async function comboStart(onMax, track, lines) {
    if (sess) return;
    const want = [];
    (lines || []).forEach(function (l) { const f = lineForm(l); if (f && want.indexOf(f) < 0) want.push(f); });
    let mic = null;
    if (!track) {
      mic = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      track = mic.getAudioTracks()[0];
    }
    const s = { mic: mic, lines: want, vosk: voskStart(track, want), web: null };
    sess = s;
    if (useWeb) {
      try {
        await webStart(null, track);
        s.web = web;
      } catch (err) {
        if (!s.vosk) {
          sess = null;
          if (mic) mic.getTracks().forEach(function (tr) { tr.stop(); });
          throw err;
        }
      }
    } else if (!s.vosk) {
      sess = null;
      if (mic) mic.getTracks().forEach(function (tr) { tr.stop(); });
      throw new Error("no recognizer");
    }
    clearTimeout(stopTimer);
    stopTimer = setTimeout(function () { if (sess === s && onMax) onMax(); }, MAX_SECONDS * 1000);
  }

  async function comboStop() {
    const s = sess;
    sess = null;
    clearTimeout(stopTimer);
    const t0 = performance.now();
    await new Promise(function (r) { setTimeout(r, TAIL_MS); });
    let out = null;
    if (s.vosk) {
      const line = await voskStop(s.vosk, s.lines);
      if (line) {
        out = { text: line, alts: [], engine: "vosk" };
        // Vosk always picks one of the lines it was given, even for a different sentence.
        // Chrome's answer (if it comes within 0.4 s) lets the game catch that.
        if (s.web) {
          web = s.web;
          const second = await Promise.race([
            webStop(true).catch(function () { return null; }),
            new Promise(function (r) { setTimeout(function () { r(null); }, 400); })
          ]);
          if (second) out.web = { text: second.text, alts: second.alts, conf: second.conf };
          else { try { s.web.rec.abort(); } catch (err) { /* ignore */ } }
          if (web === s.web) web = null;
        }
      }
    }
    if (!out && s.web) {
      web = s.web;
      try { out = await webStop(true); } catch (err) { if (!s.vosk) { stopMic(s); throw err; } }
    }
    stopMic(s);
    out = out || { text: "", alts: [], engine: s.vosk ? "vosk" : "web" };
    out.ms = Math.round(performance.now() - t0);
    return out;
  }

  function stopMic(s) {
    if (s.mic) s.mic.getTracks().forEach(function (tr) { tr.stop(); });
  }

  const combo = useWeb || useVosk;

  window.LANGUAGE_HELL_SPEAK = {
    model: MODEL,
    engine: function () {
      if (!combo) return ASR;
      return [voskModel ? "vosk" : "", useWeb ? "web" : ""].filter(Boolean).join("+") || "loading";
    },
    // Chrome answers at once; Vosk downloads in the background and joins when ready.
    // Without a browser recognizer (Firefox) Speak mode waits for Vosk, then Whisper if Vosk fails.
    load: function (onProgress) {
      if (!combo) return load(onProgress);
      const v = loadVosk();
      if (useWeb) return Promise.resolve();
      return v.then(function (m) { return m ? null : load(onProgress); });
    },
    isReady: function () { return combo ? (useWeb || !!voskModel || (voskFail && ready)) : ready; },
    isListening: function () { return !!recorder || !!web || !!sess; },
    supported: function () {
      return !!SR || !!(window.Worker && window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    },
    start: function (onMax, track, lines) {
      if (combo && (useWeb || voskModel)) return comboStart(onMax, track, lines);
      return start(onMax, track);
    },
    stop: function () {
      if (sess) return comboStop();
      return web ? webStop() : stop();
    },
    transcribeUrl: transcribeUrl
  };
})();
