import { MDXSeparator, SeparationStage } from "web-audio-separation";

const MODEL = Object.freeze({
  name: "UVR_MDXNET_3_9662",
  url: "https://github.com/TRvlvr/model_repo/releases/download/all_public_uvr_models/UVR_MDXNET_3_9662.onnx",
  bytes: 29704436,
  sha256: "e02220e80d8253f4c2209f8924298b2b686bbdf2868b788ff5500fb9bd94aadc",
  modelData: {
    compensate: 1.035,
    mdx_dim_f_set: 2048,
    mdx_dim_t_set: 8,
    mdx_n_fft_scale_set: 6144,
    primary_stem: "Vocals"
  }
});

const input = document.querySelector("#spike-audio-file");
const runButton = document.querySelector("#spike-run");
const status = document.querySelector("#spike-status");
const filePanel = document.querySelector("#spike-file");
const fileName = document.querySelector("#spike-file-name");
const fileInfo = document.querySelector("#spike-file-info");
const results = document.querySelector("#spike-results");
const diagnostics = document.querySelector("#spike-diagnostics");
const copyButton = document.querySelector("#spike-copy");

let outputUrls = [];
let diagnosticText = "";

function setStatus(message) {
  status.textContent = message;
}

function formatBytes(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function memorySnapshot() {
  const result = {};
  if (performance.memory) {
    result.jsHeapUsedBytes = performance.memory.usedJSHeapSize;
    result.jsHeapLimitBytes = performance.memory.jsHeapSizeLimit;
  }
  if (navigator.deviceMemory) result.deviceMemoryGiB = navigator.deviceMemory;
  if (navigator.hardwareConcurrency) result.logicalCpuCores = navigator.hardwareConcurrency;
  result.webgpuApiPresent = "gpu" in navigator;
  result.crossOriginIsolated = Boolean(globalThis.crossOriginIsolated);
  return result;
}

async function verifyAndCacheModel() {
  if (!globalThis.crypto?.subtle || !globalThis.caches) {
    throw new Error("Secure browser storage and SHA-256 verification are unavailable. Open this page over HTTPS in a supported browser.");
  }

  const cache = await caches.open("web-demix2-models");
  const cached = await cache.match(MODEL.url);
  if (cached) {
    const cachedBytes = await cached.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", cachedBytes);
    const actualHash = [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, "0")).join("");
    if (cachedBytes.byteLength === MODEL.bytes && actualHash === MODEL.sha256) {
      setStatus("Verified model already cached. Initialising engine…");
      return;
    }
    await cache.delete(MODEL.url);
  }

  setStatus("Downloading and verifying the 29.7 MB model…");
  const response = await fetch(MODEL.url);
  if (!response.ok) throw new Error(`Model download failed (HTTP ${response.status}).`);
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== MODEL.bytes) {
    throw new Error(`Model size mismatch: expected ${MODEL.bytes} bytes, received ${bytes.byteLength}.`);
  }
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const actualHash = [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, "0")).join("");
  if (actualHash !== MODEL.sha256) {
    throw new Error("Model checksum mismatch. The downloaded model was not cached or loaded.");
  }
  await cache.put(MODEL.url, new Response(bytes, {
    headers: { "Content-Type": "application/octet-stream", "Content-Length": String(bytes.byteLength) }
  }));
}

function clearOutputs() {
  for (const url of outputUrls) URL.revokeObjectURL(url);
  outputUrls = [];
  results.replaceChildren();
}

function renderOutput(label, url, sourceName) {
  const link = document.createElement("a");
  const strong = document.createElement("strong");
  const detail = document.createElement("span");
  strong.textContent = label;
  detail.textContent = "Download WAV";
  link.href = url;
  link.download = `${sourceName.replace(/\.[^.]+$/, "")}-${label.toLowerCase()}.wav`;
  link.append(strong, detail);
  results.append(link);
}

input.addEventListener("change", () => {
  const file = input.files?.[0];
  clearOutputs();
  if (!file) {
    filePanel.hidden = true;
    runButton.disabled = true;
    setStatus("Choose an audio file to start the qualification run.");
    return;
  }
  fileName.textContent = file.name;
  fileInfo.textContent = formatBytes(file.size);
  filePanel.hidden = false;
  runButton.disabled = false;
  setStatus("File selected. Ready to run.");
});

runButton.addEventListener("click", async () => {
  const file = input.files?.[0];
  if (!file) return;

  runButton.disabled = true;
  input.disabled = true;
  clearOutputs();
  const startedAt = performance.now();
  const before = memorySnapshot();
  const objectUrl = URL.createObjectURL(file);
  let modelLoadMs = null;
  let separationMs = null;
  let separator;

  const stageLabels = {
    [SeparationStage.LoadingModel]: "Loading model",
    [SeparationStage.Demixing]: "Separating audio",
    [SeparationStage.WritingOutput]: "Writing outputs"
  };

  try {
    await verifyAndCacheModel();

    separator = new MDXSeparator({
      outputDir: "audio-split-output",
      outputFormat: "wav",
      normalizationThreshold: 0.9,
      amplificationThreshold: 0,
      logLevel: "error",
      sampleRate: 44100,
      modelPath: MODEL.url,
      modelUrl: MODEL.url,
      modelName: MODEL.name,
      modelData: MODEL.modelData,
      primaryStemName: "vocals",
      secondaryStemName: "instrumental",
      onProgress: progress => {
        const percent = Math.round(progress.fraction * 100);
        setStatus(`${stageLabels[progress.stage] ?? "Processing"}… ${percent}%`);
      }
    }, {
      segmentSize: 256,
      overlap: 0.25,
      batchSize: 1,
      hopLength: 1024,
      enableDenoise: false,
      executionProviders: ["webgpu", "wasm"]
    });

    setStatus("Initialising the separation model…");
    const modelStarted = performance.now();
    await separator.loadModel();
    modelLoadMs = Math.round(performance.now() - modelStarted);

    setStatus("Separating audio…");
    const separationStarted = performance.now();
    const stemUrls = await separator.separate(objectUrl);
    separationMs = Math.round(performance.now() - separationStarted);

    if (!Array.isArray(stemUrls) || stemUrls.length !== 2) {
      throw new Error(`Expected exactly two output stems; received ${stemUrls?.length ?? 0}.`);
    }

    // The library writes the secondary stem first and the configured primary stem second.
    // For this model primary=Vocals, so stemUrls[0]=Instrumental and stemUrls[1]=Vocals.
    outputUrls = stemUrls;
    renderOutput("Vocals", stemUrls[1], file.name);
    renderOutput("Instrumental", stemUrls[0], file.name);
    setStatus("Separation completed. Both output files are ready.");

    const after = memorySnapshot();
    const report = {
      app: "Audio Split engine qualification spike",
      model: MODEL.name,
      modelBytes: MODEL.bytes,
      modelSha256: MODEL.sha256,
      inputName: file.name,
      inputBytes: file.size,
      modelLoadMs,
      separationMs,
      totalElapsedMs: Math.round(performance.now() - startedAt),
      before,
      after,
      outputCount: stemUrls.length,
      outputLabels: ["Vocals", "Instrumental"],
      notes: [
        "JS heap metrics are browser-specific and do not include all WebAssembly/GPU/native memory.",
        "This page does not upload the source audio. The model is downloaded separately and cached locally.",
        "A successful desktop run is not proof of Android compatibility."
      ]
    };
    diagnosticText = JSON.stringify(report, null, 2);
    diagnostics.textContent = diagnosticText;
    copyButton.disabled = false;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown processing error";
    setStatus(`Test failed: ${message}`);
    const report = {
      app: "Audio Split engine qualification spike",
      model: MODEL.name,
      inputName: file.name,
      inputBytes: file.size,
      elapsedMs: Math.round(performance.now() - startedAt),
      before,
      error: message
    };
    diagnosticText = JSON.stringify(report, null, 2);
    diagnostics.textContent = diagnosticText;
    copyButton.disabled = false;
  } finally {
    URL.revokeObjectURL(objectUrl);
    if (separator?.model) {
      try { await separator.model.release(); } catch {}
    }
    input.disabled = false;
    runButton.disabled = !input.files?.length;
  }
});

copyButton.addEventListener("click", async () => {
  if (!diagnosticText) return;
  await navigator.clipboard.writeText(diagnosticText);
  copyButton.textContent = "Copied";
});
