/* Speak mode engine. Two recognizers listen to the same press of the talk key:
   - Vosk (vosk-browser, small English model, ~41 MB once, then browser cache), offline. It is
     given only the lines in reach (plus "um"/"uh" and [unk]) and picks one or none, which is
     what makes lone short words like "Hi" work.
   - The browser's SpeechRecognition (Chrome/Edge/Safari) for everything Vosk can't place.
     Chrome sends that audio to Google; only while the key is held.
   Speed: the microphone stays open while Speak mode is in use (warm/cool), with the last 0.4 s
   kept so a line started with the key is heard whole; a Vosk recognizer for the lines in reach
   is built before the press (prepare); every partial result goes to the game (onUpdate), which
   strikes as soon as the player has stopped talking and the answer is safe, without waiting for
   the key. Hands-free mode uses Vosk alone and starts on voice.
   ?asr=whisper or ?asr=moonshine switch to the older in-browser transformers.js models.
   The game calls: load(onProgress), warm(), prepare(lines), start(onMax, track, lines, onUpdate),
   stop() -> {text, alts, engine, web}, finish(), handsFree(on, cb), hush(ms), cool(). */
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
  // Subresource Integrity: the browser refuses the file if the CDN ever serves different bytes.
  const VOSK_SRI = "sha384-nqyY8clHf93uBYFkgkACShMTuvE3U57yXSJaf0Ws+XgzcoUe6OB/1BiOfHqKOWeg";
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
      tag.integrity = VOSK_SRI;
      tag.crossOrigin = "anonymous";
      tag.onload = resolve;
      tag.onerror = function () { reject(new Error("vosk library")); };
      document.head.appendChild(tag);
    }).then(function () {
      return window.Vosk.createModel(VOSK_MODEL);
    }).then(function (m) {
      voskModel = m;
      if (mic) prepare(wantLines);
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
  function voskLine(text, lines) {
    const words = String(text || "").split(" ").filter(function (w) { return w && FILLERS.indexOf(w) < 0; });
    if (words.indexOf("[unk]") >= 0) return "";
    const said = words.join(" ");
    return lines.indexOf(said) >= 0 ? said : "";
  }

  // --- The warm microphone ------------------------------------------------------------------
  // While Speak mode is on (and the game is being played) the microphone stays open, so a press
  // costs nothing: no permission round trip, no audio start-up, and the last PREROLL_MS of sound
  // before the press is kept, so a line started together with the key is heard whole. Nothing
  // leaves this page until the key is held; the level is only used for the meter and to tell
  // when the player has stopped talking.
  const CHUNK = 2048; // ~43 ms at 48 kHz: how often Vosk and the level update
  const PREROLL_MS = 400;
  let mic = null;
  let warming = null;

  function warm(track) {
    if (!combo || !navigator.mediaDevices) return Promise.resolve(false);
    if (mic && (!track || mic.track === track)) return Promise.resolve(true);
    if (track && mic) cool();
    if (warming) return warming;
    warming = (track ? Promise.resolve(null) : navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    })).then(function (stream) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const tr = track || stream.getAudioTracks()[0];
      const m = {
        stream: stream, track: tr, ctx: ctx, rate: ctx.sampleRate,
        ring: new Float32Array(Math.ceil(ctx.sampleRate * PREROLL_MS / 1000 / CHUNK + 1) * CHUNK), ringAt: 0,
        level: 0, floor: 0.01, voice: false, run: 0, sinceVoice: 1e9, chunkMs: CHUNK / ctx.sampleRate * 1000
      };
      m.src = ctx.createMediaStreamSource(new MediaStream([tr]));
      m.node = ctx.createScriptProcessor(CHUNK, 1, 1);
      m.node.onaudioprocess = function (e) { onChunk(m, e.inputBuffer.getChannelData(0)); };
      m.src.connect(m.node);
      m.node.connect(ctx.destination);
      if (ctx.state === "suspended") ctx.resume();
      mic = m;
      warming = null;
      prepare(wantLines);
      return true;
    }, function (err) {
      warming = null;
      throw err;
    });
    return warming;
  }

  function cool() {
    if (sess) finish();
    const m = mic;
    mic = null;
    if (!m) return;
    dropPrepared();
    try { m.node.disconnect(); m.src.disconnect(); } catch (err) { /* ignore */ }
    if (m.stream) m.stream.getTracks().forEach(function (tr) { tr.stop(); });
    m.ctx.close();
  }

  // Level and a simple voice detector: the floor follows the quietest recent sound (fast down,
  // slow up), and voice is anything ~10 dB above it.
  function onChunk(m, data) {
    let p = 0;
    for (let i = 0; i < data.length; i += 1) p += data[i] * data[i];
    const rms = Math.sqrt(p / data.length);
    m.floor = rms < m.floor ? m.floor * 0.6 + rms * 0.4 : Math.min(m.floor * 1.003, 0.05);
    const loud = rms > Math.max(m.floor * 3.2, 0.004);
    m.run = loud ? m.run + 1 : 0;
    if (loud) m.sinceVoice = 0;
    else m.sinceVoice += m.chunkMs;
    m.level = Math.min(1, rms * 12);
    m.ring.set(data, m.ringAt);
    m.ringAt = (m.ringAt + data.length) % m.ring.length;
    const s = sess;
    if (s && s.v) {
      try { s.v.rec.acceptWaveformFloat(data, m.rate); } catch (err) { /* recognizer gone */ }
      if (s.vc) { try { s.vc.rec.acceptWaveformFloat(data, m.rate); } catch (err) { /* gone */ } }
      if (m.run >= 2) s.voiced = true;
      if (s.voiced) s.silentMs = m.sinceVoice;
      update(s);
    } else if (s) {
      if (m.run >= 2) s.voiced = true;
      if (s.voiced) s.silentMs = m.sinceVoice;
      update(s);
    }
    if (hands && !sess && m.run >= 2 && performance.now() > hushUntil) handsStart();
  }

  function preroll(m, ms) {
    const n = Math.min(m.ring.length, Math.round(m.rate * ms / 1000 / CHUNK) * CHUNK);
    const out = new Float32Array(n);
    const start = (m.ringAt - n + m.ring.length) % m.ring.length;
    for (let i = 0; i < n; i += 1) out[i] = m.ring[(start + i) % m.ring.length];
    return out;
  }

  // --- Recognizers made before they are needed --------------------------------------------
  // The game says which lines are in reach whenever that changes; a Vosk recognizer for them is
  // built in the background so a press starts listening at once.
  let wantLines = [];
  let prepared = null;

  function linesKey(lines) { return lines.slice().sort().join("|"); }

  function cleanLines(lines) {
    const want = [];
    (lines || []).forEach(function (l) { const f = lineForm(l); if (f && want.indexOf(f) < 0) want.push(f); });
    return want;
  }

  // Every game line, as decoys: Vosk can then answer with a line that is not in reach (a miss)
  // instead of forcing what it heard onto one that is.
  let decoys = [];
  function grammarFor(lines, withDecoys) {
    const grammar = lines.slice();
    FILLERS.forEach(function (f) { lines.forEach(function (l) { grammar.push(f + " " + l); }); });
    if (withDecoys) decoys.forEach(function (d) { if (grammar.indexOf(d) < 0) grammar.push(d); });
    grammar.push("[unk]");
    return grammar;
  }

  function makeVosk(lines, withDecoys) {
    if (!voskModel || !mic || !lines.length) return null;
    const grammar = grammarFor(lines, withDecoys == null ? useDecoys : withDecoys);
    const rec = new voskModel.KaldiRecognizer(mic.rate, JSON.stringify(grammar));
    const v = { rec: rec, key: linesKey(lines), lines: lines, partial: "", partialAt: 0, finals: [], waiters: [], s: null };
    rec.on("result", function (msg) {
      const t = (msg && msg.result && msg.result.text) || "";
      if (t) v.finals.push(t);
      v.partial = "";
      v.waiters.splice(0).forEach(function (w) { w(); });
      if (v.s) update(v.s);
    });
    rec.on("partialresult", function (msg) {
      const t = (msg && msg.result && msg.result.partial) || "";
      if (t !== v.partial) { v.partial = t; v.partialAt = performance.now(); }
      if (v.s) update(v.s);
    });
    return v;
  }

  function dropVosk(v) {
    if (!v) return;
    v.s = null;
    try { v.rec.remove(); } catch (err) { /* ignore */ }
  }

  function dropPrepared() {
    dropVosk(prepared);
    prepared = null;
    dropVosk(preparedCheck);
    preparedCheck = null;
  }

  // A second recognizer whose grammar holds every game line. It does not pick the line (the
  // plain one does); the game uses it to drop a line that this one heard as a line out of reach
  // (hands-free, 240 accented clips: out-of-reach lines struck 23 -> 9, struck 161 -> 158), and
  // in Hold to trust Vosk's own words when Chrome heard something else.
  let preparedCheck = null;
  function takeCheck(lines) {
    if (!decoys.length) return null;
    let v = null;
    if (preparedCheck && preparedCheck.key === linesKey(lines)) {
      v = preparedCheck;
      preparedCheck = null;
    } else v = makeVosk(lines, true);
    return v;
  }

  function prepare(lines) {
    wantLines = cleanLines(lines);
    if (!mic || !voskModel) return;
    const key = linesKey(wantLines);
    if (!(prepared && prepared.key === key)) {
      dropVosk(prepared);
      prepared = makeVosk(wantLines);
    }
    if (decoys.length && !(preparedCheck && preparedCheck.key === key)) {
      dropVosk(preparedCheck);
      preparedCheck = makeVosk(wantLines, true);
    }
  }

  function takeVosk(lines) {
    let v = null;
    if (prepared && prepared.key === linesKey(lines)) {
      v = prepared;
      prepared = null;
    } else v = makeVosk(lines);
    // The next press gets its own, built now.
    setTimeout(function () { if (mic && (!prepared || (decoys.length && !preparedCheck))) prepare(wantLines); }, 0);
    return v;
  }

  // --- One utterance: Vosk (fed from the warm mic) and, on a press, the browser recognizer ---
  // The game hears about every change through onUpdate(state) and may strike before the key
  // is up; see state() for what it gets.
  let sess = null;
  let hands = false;
  let handsCb = null;
  let hushUntil = 0;

  function state(s) {
    const v = s.v;
    let said = "";
    let raw = "";
    if (v) {
      raw = v.finals.concat(v.partial ? [v.partial] : []).join(" ").trim();
      said = voskLine(raw, s.lines);
      if (said) s.lastLine = said;
    }
    const w = s.web;
    return {
      vosk: said, // one of the lines, exactly, or ""
      voskRaw: raw,
      voskStableMs: v && v.partialAt ? Math.round(performance.now() - v.partialAt) : 0,
      web: w ? (w.finals.join(" ") || w.interim).trim() : "",
      webFinal: !!(w && w.finals.length && !w.interim),
      webAlts: w ? w.alts : [],
      voiced: !!s.voiced,
      silentMs: s.voiced ? Math.round(s.silentMs) : 0,
      level: mic ? mic.level : 0,
      handsFree: !!s.hands,
      checkRaw: s.vc ? s.vc.finals.concat(s.vc.partial ? [s.vc.partial] : []).join(" ").trim() : ""
    };
  }

  function update(s) {
    if (sess !== s || !s.onUpdate || s.updating) return;
    s.updating = true;
    try { s.onUpdate(state(s)); } finally { s.updating = false; }
  }

  async function comboStart(onMax, track, lines, onUpdate, opts) {
    if (sess) return;
    await warm(track);
    if (!mic) throw new Error("no microphone");
    const want = cleanLines(lines);
    const s = { lines: want, v: takeVosk(want), web: null, onUpdate: onUpdate || null, voiced: false, silentMs: 0, t0: performance.now() };
    s.vc = s.v ? takeCheck(want) : null;
    if (s.vc) s.vc.s = s;
    if (s.v && !(opts && opts.preroll === false)) {
      s.v.s = s;
      // What was said just before the press counts too.
      const pre = preroll(mic, PREROLL_MS);
      try { s.v.rec.acceptWaveformFloat(pre, mic.rate); } catch (err) { /* ignore */ }
      if (s.vc) { try { s.vc.rec.acceptWaveformFloat(pre, mic.rate); } catch (err) { /* ignore */ } }
    }
    if (s.v) s.v.s = s;
    sess = s;
    if (useWeb) {
      try {
        await webStart(null, mic.track);
        s.web = web;
        web = null; // the session owns it
        s.web.rec.addEventListener("result", function () { update(s); });
      } catch (err) {
        if (!s.v) {
          sess = null;
          throw err;
        }
      }
    } else if (!s.v) {
      sess = null;
      throw new Error("no recognizer");
    }
    if (sess !== s) { // finished (early strike) while Chrome was starting
      if (s.web) { try { s.web.rec.abort(); } catch (err) { /* ignore */ } }
      return;
    }
    clearTimeout(stopTimer);
    stopTimer = setTimeout(function () { if (sess === s && onMax) onMax(); }, MAX_SECONDS * 1000);
  }

  // End the utterance without an answer (the game already struck from a partial result).
  function finish() {
    const s = sess;
    sess = null;
    clearTimeout(stopTimer);
    if (!s) return;
    dropVosk(s.v);
    dropVosk(s.vc);
    if (s.web) { try { s.web.rec.abort(); } catch (err) { /* ignore */ } }
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function comboStop() {
    const s = sess;
    sess = null;
    clearTimeout(stopTimer);
    const t0 = performance.now();
    // A quick "Hi" is often let go before its end reaches the recognizers. Wait only as long
    // as the player is still making sound (up to TAIL_MS), not a fixed tail.
    while (mic && performance.now() - t0 < TAIL_MS && !(s.voiced && mic.sinceVoice >= 120) && (s.voiced || performance.now() - t0 < 150)) {
      await wait(20);
    }
    // Ask both recognizers for their final answer at the same time.
    let vDone = Promise.resolve("");
    if (s.v) {
      const v = s.v;
      vDone = new Promise(function (r) { v.waiters.push(r); }).then(function () { return voskLine(v.finals.join(" "), s.lines); });
      try { v.rec.retrieveFinalResult(); } catch (err) { /* ignore */ }
      vDone = Promise.race([vDone, wait(1200).then(function () { return voskLine(v.finals.join(" "), s.lines); })]);
    }
    let cDone = Promise.resolve();
    if (s.vc) {
      const vc = s.vc;
      cDone = Promise.race([new Promise(function (r) { vc.waiters.push(r); }), wait(1200)]);
      try { vc.rec.retrieveFinalResult(); } catch (err) { /* ignore */ }
    }
    let wDone = Promise.resolve(null);
    if (s.web) {
      const st = s.web;
      try { st.rec.stop(); } catch (err) { /* ignore */ }
      wDone = st.ended.then(function () {
        if (st.error && st.error !== "no-speech" && st.error !== "aborted") throw new Error(st.error);
        return { text: (st.finals.join(" ") || st.interim).trim(), alts: st.alts, conf: st.conf };
      });
    }
    const line = await vDone;
    await cDone;
    const voskRaw = s.v ? s.v.finals.join(" ").trim() : "";
    const checkRaw = s.vc ? s.vc.finals.join(" ").trim() : "";
    dropVosk(s.v);
    dropVosk(s.vc);
    let out = null;
    if (line) {
      out = { text: line, alts: [], engine: "vosk" };
      // Vosk always picks one of the lines it was given, even for a different sentence.
      // Chrome's answer (if it comes within 0.4 s) lets the game catch that.
      if (s.web) {
        const second = await Promise.race([wDone.catch(function () { return null; }), wait(400).then(function () { return null; })]);
        if (second) out.web = second;
        else { try { s.web.rec.abort(); } catch (err) { /* ignore */ } }
      }
    } else if (s.web) {
      try {
        const r = await wDone;
        out = { text: r.text, alts: r.alts, conf: r.conf, engine: "web" };
      } catch (err) {
        if (!s.v) throw err;
      }
    }
    out = out || { text: "", alts: [], engine: s.v ? "vosk" : "web" };
    out.ms = Math.round(performance.now() - t0);
    out.voskRaw = voskRaw;
    // Vosk's final can be worse than what it said on the way ("how are you" -> "how where you").
    out.partialLine = s.lastLine || "";
    if (s.vc) out.checkRaw = checkRaw;
    return out;
  }

  // --- Hands-free: no key, Vosk only (nothing is sent anywhere) ----------------------------
  // An utterance starts when the voice detector hears speech (with the sound just before it) and
  // ends when the game strikes from it or after HANDS_END_MS of quiet.
  const HANDS_END_MS = 650;

  function handsStart() {
    if (!wantLines.length || !voskModel) return;
    const s = { lines: wantLines.slice(), v: takeVosk(wantLines), web: null, onUpdate: null, voiced: true, silentMs: 0, hands: true, t0: performance.now() };
    if (!s.v) return;
    s.v.s = s;
    s.vc = takeCheck(wantLines);
    if (s.vc) s.vc.s = s;
    s.onUpdate = function (st) {
      if (handsCb && handsCb.update) handsCb.update(st);
      if (sess === s && st.silentMs >= HANDS_END_MS) handsEnd(s);
    };
    sess = s;
    const pre = preroll(mic, PREROLL_MS);
    try { s.v.rec.acceptWaveformFloat(pre, mic.rate); } catch (err) { /* ignore */ }
    if (s.vc) { try { s.vc.rec.acceptWaveformFloat(pre, mic.rate); } catch (err) { /* ignore */ } }
    clearTimeout(stopTimer);
    stopTimer = setTimeout(function () { if (sess === s) handsEnd(s); }, MAX_SECONDS * 1000);
  }

  function handsEnd(s) {
    if (sess !== s) return;
    comboStop().then(function (r) {
      if (handsCb && handsCb.done) handsCb.done(r);
    }, function () { /* ignore */ });
  }

  const combo = useWeb || useVosk;
  // Off: with decoys Vosk wanders onto other lines' words for accented speech (240 accented
  // clips: 78% -> 65% struck). The offline clip test can still turn them on (voskFile).
  let useDecoys = false;

  // Offline test (?debug=1): one audio file through a fresh Vosk recognizer for `lines`.
  async function voskFile(url, lines, withDecoys) {
    await loadVosk();
    if (!voskModel) throw new Error("no vosk");
    const want = cleanLines(lines);
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const buf = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
    ctx.close();
    const rec = new voskModel.KaldiRecognizer(buf.sampleRate, JSON.stringify(grammarFor(want, withDecoys == null ? useDecoys : withDecoys)));
    const finals = [];
    let done;
    const got = new Promise(function (r) { done = r; });
    let final = false;
    rec.on("result", function (m) {
      const t = (m && m.result && m.result.text) || "";
      if (t) finals.push(t);
      if (final) done();
    });
    const data = buf.getChannelData(0);
    // Half a second of silence on each side, like a press around the line.
    const pad = new Float32Array(Math.round(buf.sampleRate * 0.5));
    rec.acceptWaveformFloat(pad, buf.sampleRate);
    for (let i = 0; i < data.length; i += CHUNK) rec.acceptWaveformFloat(data.slice(i, i + CHUNK), buf.sampleRate);
    rec.acceptWaveformFloat(pad, buf.sampleRate);
    final = true;
    rec.retrieveFinalResult();
    await Promise.race([got, wait(4000)]);
    try { rec.remove(); } catch (err) { /* ignore */ }
    const raw = finals.join(" ").trim();
    return { raw: raw, line: voskLine(raw, want) };
  }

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
    // Keep the microphone open (and recognizers built) while Speak mode is in use; cool() closes it.
    warm: function (track) { return combo && (useWeb || voskModel || useVosk) ? warm(track) : Promise.resolve(false); },
    cool: cool,
    isWarm: function () { return !!mic; },
    // The lines in reach; a recognizer for them is built ahead of the next press.
    prepare: prepare,
    level: function () { return mic ? mic.level : 0; },
    // The open microphone's track (the Japanese engine's hands-free listens on it too).
    micTrack: function () { return mic ? mic.track : null; },
    // start(onMax, track, lines, onUpdate): onUpdate(state) runs on every partial result.
    start: function (onMax, track, lines, onUpdate, opts) {
      if (combo && (useWeb || voskModel)) return comboStart(onMax, track, lines, onUpdate, opts);
      return start(onMax, track);
    },
    stop: function () {
      if (sess) return comboStop();
      return web ? webStop() : stop();
    },
    finish: finish,
    // Hands-free (Vosk only): cb = { update(state), done(result) }. Needs warm() and Vosk.
    handsFree: function (on, cb) {
      hands = !!on && !!useVosk;
      handsCb = cb || null;
      if (!hands && sess && sess.hands) finish();
      return hands;
    },
    canHandsFree: function () { return !!useVosk && !voskFail; },
    // The game's own voice is playing: hands-free ignores the microphone until then.
    hush: function (ms) {
      hushUntil = Math.max(hushUntil, performance.now() + ms);
      if (sess && sess.hands) finish();
    },
    transcribeUrl: transcribeUrl,
    // All game lines (the game sets them once); `on` false turns the decoys off (tests).
    setDecoys: function (lines, on) {
      decoys = cleanLines(lines);
      if (on != null) useDecoys = !!on;
      dropPrepared();
      if (mic) prepare(wantLines);
    },
    voskFile: voskFile
  };
})();
