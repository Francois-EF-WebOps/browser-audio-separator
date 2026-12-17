import { loadAppConfig, applyAppConfig } from "./core/app-config.js";
import { mountAudioSplit } from "./features/audio-split/feature.js";

async function startApplication() {
  const status = document.querySelector("#app-status");

  try {
    const config = await loadAppConfig();
    applyAppConfig(config);
    mountAudioSplit(config);
  } catch (error) {
    if (status) {
      status.textContent = `The application could not start: ${error.message}`;
    }
    document.querySelector("#separate-button")?.setAttribute("disabled", "");
  }
}

startApplication();
