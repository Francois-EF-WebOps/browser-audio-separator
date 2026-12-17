export function bindAudioFilePicker({
  input,
  dropZone,
  preview,
  filePanel,
  fileName,
  fileSize,
  clearButton,
  acceptedExtensions,
  maxBytes,
  onFile,
  onError,
  onClear
}) {
  let objectUrl = null;

  function clear() {
    preview.pause();
    preview.removeAttribute("src");
    preview.load();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    filePanel.hidden = true;
    input.value = "";
    onClear?.();
  }

  function selectFile(file) {
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    const supported = acceptedExtensions.includes(extension);
    if (!supported) {
      onError?.(`Unsupported file type. Choose: ${acceptedExtensions.join(", ")}.`);
      input.value = "";
      return;
    }

    if (file.size > maxBytes) {
      onError?.(`File is too large. Maximum size: ${Math.round(maxBytes / 1048576)} MB.`);
      input.value = "";
      return;
    }

    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    preview.src = objectUrl;
    fileName.textContent = file.name;
    fileSize.textContent = `${(file.size / 1048576).toFixed(1)} MB`;
    filePanel.hidden = false;
    onFile?.(file);
  }

  input.addEventListener("change", () => selectFile(input.files?.[0]));

  for (const eventName of ["dragenter", "dragover"]) {
    dropZone.addEventListener(eventName, event => {
      event.preventDefault();
      dropZone.classList.add("over");
    });
  }

  for (const eventName of ["dragleave", "drop"]) {
    dropZone.addEventListener(eventName, event => {
      event.preventDefault();
      dropZone.classList.remove("over");
    });
  }

  dropZone.addEventListener("drop", event => selectFile(event.dataTransfer?.files?.[0]));
  clearButton.addEventListener("click", clear);

  return { clear };
}
