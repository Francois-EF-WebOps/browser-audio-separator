import { bindAudioFilePicker } from "../../core/file-picker.js";

export function mountAudioSplit(config) {
  const status = document.querySelector("#app-status");
  const engineNotice = document.querySelector("#engine-notice");
  const separateButton = document.querySelector("#separate-button");

  if (!status || !engineNotice || !separateButton) {
    throw new Error("Audio Split interface is missing required status or action elements.");
  }

  const outputLabels = config.product.function.outputs.map(output => output.label);
  engineNotice.textContent = `The separation engine is not integrated yet. The finished app will produce only: ${outputLabels.join(" and ")}.`;
  separateButton.disabled = true;
  separateButton.textContent = "Separation engine not available";

  bindAudioFilePicker({
    input: document.querySelector("#audio-file"),
    dropZone: document.querySelector("#dropzone"),
    preview: document.querySelector("#preview"),
    filePanel: document.querySelector("#file-panel"),
    fileName: document.querySelector("#file-name"),
    fileSize: document.querySelector("#file-size"),
    clearButton: document.querySelector("#clear-file"),
    acceptedExtensions: config.input.formats,
    maxBytes: config.input.maxBytes,
    onFile: file => {
      status.textContent = `${file.name} selected. Separation is not available in this preview build.`;
    },
    onError: message => {
      status.textContent = message;
    },
    onClear: () => {
      status.textContent = "Choose one audio file to begin.";
    }
  });
}
