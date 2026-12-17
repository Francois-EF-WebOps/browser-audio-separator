# Audio Split — Browser MDX Engine Qualification Spike

Status: isolated proof-of-integration harness; not production integration.

## Run

Serve the repository root over HTTPS (or localhost) and open `engine-spike.html`.

The harness:
- Uses `web-audio-separation@0.3.0` and `onnxruntime-web@1.29.0` through pinned ESM CDN URLs.
- Instantiates the library's exported `MDXSeparator` directly with the Murem-documented UVR MDX-Net 3_9662 parameters.
- Downloads the model separately, verifies exact byte length and SHA-256, then primes the same Cache Storage namespace/key used by the library.
- Processes one selected file locally in the browser.
- Expects exactly two outputs and labels the library's secondary-first return order as Vocals and Instrumental.
- Captures model load time, separation time, browser/device hints, and best-effort JavaScript heap metrics.
- Does not upload the selected audio file. The model download is a network request on first run; the verified model is cached locally.

## Fixed model

- Name: `UVR_MDXNET_3_9662`
- URL: `https://github.com/TRvlvr/model_repo/releases/download/all_public_uvr_models/UVR_MDXNET_3_9662.onnx`
- Size: 29,704,436 bytes
- SHA-256: `e02220e80d8253f4c2209f8924298b2b686bbdf2868b788ff5500fb9bd94aadc`
- Parameters: n_fft 6144; dim_f 2048; dim_t 256 (library parameter `mdx_dim_t_set: 8)); hop 1024; compensate 1.035; primary stem Vocals; segment size 256; overlap 0.25.

These values are taken from Murem's model catalogue. The browser library accepts an explicit MDX model definition through its exported `MDXSeparator` constructor, but this exact model/library pairing has not yet been executed. The spike exists to test that compatibility.

## Important limitations

1. This is an isolated spike page; the main app remains engine-disabled.
2. The library currently decodes and holds full-track audio buffers. It is not a bounded-memory streaming pipeline.
3. `performance.memory` is not universal and omits WebAssembly, GPU and some native allocations. Diagnostics are directional only.
4. The library loads ONNX Runtime WASM assets from jsDelivr at runtime. The model cache alone does not make the app fully offline.
5. The ESM CDN imports are pinned by package version but are not a production dependency strategy. A production build should vendor/pin the package and runtime assets or otherwise establish reproducible dependency integrity.
6. Model weights are not bundled in this repository. The checksum pins the tested file but does not establish commercial redistribution rights. Do not ship or redistribute the model until its exact model-level licence, provenance and attribution are reviewed.
7. Desktop browser success does not establish Android Chrome support. The 8 GB Android baseline remains a required manual test.

## Qualification checklist

- [ ] Harness loads on desktop Chromium.
- [ ] Model checksum and byte length pass.
- [ ] ONNX model initialises using WebGPU or WASM.
- [ ] A representative audio input completes without errors.
- [ ] Exactly two valid WAV outputs are produced.
- [ ] Vocals and Instrumental labels are confirmed by listening.
- [ ] Output duration and synchronization match the source.
- [ ] Repeat run succeeds from local model cache.
- [ ] Airplane-mode behaviour is documented (runtime assets may still require network).
- [ ] Android Chrome run on the 8 GB baseline completes without tab/process termination.
- [ ] Android memory, duration, thermal and battery observations are recorded.
- [ ] Exact model licence and provenance are cleared before commercial distribution.

## Decision rule

A successful desktop run qualifies only API compatibility. Do not integrate this engine into the release UI until Android Chrome resource stability and model rights are established. If full-track memory is unacceptable, reject this browser implementation and move to a bounded-memory engine adapter (Murem's native streaming MDX implementation is the reference, not an automatic choice).
