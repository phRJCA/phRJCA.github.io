/* Speak mode engine: Whisper (openai/whisper-base.en, ONNX build by onnx-community)
   running in the browser through Hugging Face transformers.js, inside a Web Worker
   so the game keeps drawing while it listens. The model (~77 MB) downloads from
   Hugging Face the first time and is then served from the browser cache.
   The game only calls: load(onProgress), start(onMax), stop() -> text, transcribeUrl(url). */
(function () {
  // The self-contained build (transformers.web.js imports onnxruntime-web by bare name).
  const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.1/dist/transformers.min.js";
  const MODEL = "onnx-community/whisper-base.en";
  const RATE = 16000; // Whisper hears 16 kHz mono
  const MAX_SECONDS = 8;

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
    "      const out = await asr(audio);",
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
  async function start(onMax) {
    if (recorder) return;
    stream = await navigator.mediaDevices.getUserMedia({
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

  window.LANGUAGE_HELL_SPEAK = {
    model: MODEL,
    load: load,
    isReady: function () { return ready; },
    isListening: function () { return !!recorder; },
    supported: function () {
      return !!(window.Worker && window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    },
    start: start,
    stop: stop,
    transcribeUrl: transcribeUrl
  };
})();
