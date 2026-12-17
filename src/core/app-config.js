const CONFIG_URL = new URL("../../app.config.json", import.meta.url);

export async function loadAppConfig() {
  const response = await fetch(CONFIG_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Unable to load app configuration (${response.status}).`);
  }

  const config = await response.json();
  if (!config.appId || !config.product?.name || !config.product?.function?.id) {
    throw new Error("The app configuration is missing required product identity or function fields.");
  }
  if (config.product.function.inputCount !== 1 || config.product.function.outputCount !== 2) {
    throw new Error("Audio Split must have exactly one input and two outputs.");
  }
  if (config.product.function.outputs?.length !== 2) {
    throw new Error("Audio Split must define exactly two output labels.");
  }
  return config;
}

export function applyAppConfig(config) {
  const root = document.documentElement;
  const colors = config.brand?.colors ?? {};
  const variables = {
    "--bg": colors.background,
    "--panel": colors.surface,
    "--line": colors.border,
    "--muted": colors.muted,
    "--text": colors.text,
    "--accent": colors.accent
  };

  for (const [name, value] of Object.entries(variables)) {
    if (value) root.style.setProperty(name, value);
  }

  document.title = config.product.name;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = config.product.description ?? config.product.tagline ?? "";

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor && colors.background) themeColor.content = colors.background;

  const name = document.querySelector("[data-app-name]");
  if (name) name.textContent = config.brand?.wordmark ?? config.product.name;

  const tagline = document.querySelector("[data-app-tagline]");
  if (tagline) tagline.textContent = config.product.tagline ?? config.product.name;

  const intro = document.querySelector("[data-app-description]");
  if (intro) intro.textContent = config.product.description ?? "";

  const format = document.querySelector("[data-input-formats]");
  if (format) format.textContent = config.input.formats.map(value => value.toUpperCase()).join(" · ");

  const accept = document.querySelector("#audio-file");
  if (accept) accept.accept = config.input.formats.map(value => `.${value}`).join(",");

  const outputs = document.querySelector("[data-output-labels]");
  if (outputs) outputs.textContent = config.product.function.outputs.map(output => output.label).join(" + ");

  document.querySelectorAll("[data-product-name]").forEach(element => {
    element.textContent = config.product.name;
  });
}
