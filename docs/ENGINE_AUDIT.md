# Audio Split — engine and user-problem audit

Research snapshot: 2026-12-17

Status: preliminary. This is a candidate audit, not an engine selection or legal opinion. No third-party engine or model has been adopted.

## Product boundary

One local audio file in. Exactly two audio files out:
1. Vocals
2. Instrumental (accompaniment with vocals removed)

The app is not a general stem editor. No drums, bass, guitar, piano, trimming, media downloading, batch queue, format conversion, account system or tool marketplace.

## Existing project foundation

The existing repository `Francois-EF-WebOps/browser-audio-separator` is the product owner. It already had a static upload/preview shell. The new app foundation branch separates:
- brand/product configuration;
- reusable app shell;
- generic local file selection and cleanup;
- Audio Split feature orchestration;
- future replaceable inference adapter.

No second repository should be created for this product.

## Candidate implementations

### A. Murem — Android reference implementation

Repository: https://github.com/Ignema/youtube-music-remover
F-Droid: https://f-droid.org/en/packages/com.musicremover.app/

Observed:
- MIT-licensed application source.
- Native Android app with an internal on-device ONNX mode.
- Listed on-device models include MDX-NET HQ3, MDX-NET Voc FT, a 30 MB MDX-NET model for lower-end phones, UVR KARA 2, and optional Kim Vocal 2 with a licence notice.
- F-Droid listing says on-device work is slow on most phones, uses significant battery and may use about 1.5 GB RAM.
- The project supports many additional functions and modes that Audio Split must not copy into its product scope.

Decision: strongest Android behaviour and resource-use reference. Inspect its model assets and per-model terms separately. Do not copy the whole app or assume the MIT application licence covers model weights and bundled third-party components.

### B. StemSplit / demucs-onnx — browser inference candidate

Repository: https://github.com/HRSadeghi/demucs-onnx
Browser guide: https://github.com/StemSplit/demucs-onnx/blob/main/docs/browser.md
Model guide: https://github.com/StemSplit/demucs-onnx/blob/main/docs/models.md
Deployment guide: https://github.com/HRSadeghi/demucs-onnx/blob/main/space/DEPLOY.md

Observed:
- ONNX Runtime Web browser inference is documented.
- A single-file vocals-specialist fp16-weight model is documented at about 166 MB.
- The browser guide describes local processing and model download/caching.
- The model documentation describes the ONNX files as MIT-licensed, while the deployment guide says the original Demucs v3/v4 checkpoint weights are CC BY-NC 4.0.
- These licence statements conflict and must be reconciled with the model author and exact model card before any adoption or commercial use.

Decision: useful browser integration reference, but HOLD as a production model until the model-weight licence is resolved. Do not assume an MIT code repository makes its weights commercially usable.

### C. joverval/sdemux — small browser prototype

Repository: https://github.com/joverval/sdemux

Current repository README describes:
- fully client-side browser processing;
- ONNX Runtime Web with WASM;
- a 172 MB `htdemucs_embedded.onnx` model;
- model caching in IndexedDB;
- four outputs, not two;
- MIT source-code licence.

Important correction: the current upstream README says the application is client-side. An earlier note in this repository said its current app source used a remote API. That earlier statement is not verified against the current upstream state and must not be repeated as fact. Inspect the exact source commit and network calls before reuse.

Decision: inspect for browser-side audio decode, STFT/FFT, chunking, inference and caching patterns. Do not copy the four-stem UI or adopt its model until model provenance and licence are checked.

### D. Demixr — native mobile architecture reference

Repository: https://github.com/demixr/demixr-app

Observed:
- Flutter application, MIT source-code licence.
- Android APK distribution.
- Demucs v4 with ONNX Runtime CPU and ExecuTorch Vulkan/GPU paths.
- Produces four stems, which exceeds Audio Split's two-output contract.
- Its README says the project is still in development.

Decision: architecture reference for native mobile inference and platform-specific acceleration. Not the current web-shell implementation choice. Model-weight rights still require separate verification.

### E. Voela — exact functional match, restricted code

Repository: https://github.com/itsvaibhavmishra/Voela

Observed:
- Native Android app with vocals and instrumental as its split outputs.
- ONNX Runtime with a KissFFT STFT/iSTFT pipeline.
- Fast and quality-focused engine options.
- Repository states All Rights Reserved.

Decision: useful product and Android UX reference only. Do not copy, fork, redistribute or make derivative use of its code without permission.

## User and developer discussions

These are qualitative examples, not a statistically representative survey.

### Reddit / user discussions

- https://www.reddit.com/r/IsolatedTracks/comments/1rm72mk/any_ai_vocal_remover_that_actually_gives_clean/ — user asks for cleaner instrumentals because older techniques leave vocals audible; replies compare UVR, MVSEP, LALAL.AI and Moises.
- https://www.reddit.com/r/IsolatedTracks/comments/1ixg9ri/uvr5_and_mvsep/ — discussion describes model-to-model differences, instrumental degradation, and confusion around ensemble workflows.
- https://www.reddit.com/r/everythingeverything/comments/1737vcs/ — user reports browser removers leaving audible artefacts, while a desktop UVR workflow gave a cleaner result but took over an hour on that setup.
- https://www.reddit.com/r/BestGitHubRepos/comments/1ylm490/ — recent UVR discussion highlights a large model catalogue and extensive controls; useful contrast for a deliberately simpler product.

Recurring user needs:
1. Vocals should be isolated without obvious instrumental bleed.
2. Instrumental should not sound hollow, watery or heavily degraded.
3. Results should preserve timing and duration.
4. The workflow should not require users to understand model names, ensemble settings or specialist audio software.
5. Processing time and device resource use matter.

Interpretation: simplicity is a plausible product differentiator, but quality cannot be assumed. The app must benchmark both outputs and disclose realistic processing requirements.

### Public issue reports from Murem

- https://github.com/Ignema/youtube-music-remover/issues/13 — interrupted processing reported in internal on-device mode on Android 16.
- https://github.com/Ignema/youtube-music-remover/issues/12 — file-read failure reported in internal on-device mode on Android 16.
- https://github.com/Ignema/youtube-music-remover/issues/11 — model download connection failure reported in internal on-device mode on Android 13.
- https://github.com/Ignema/youtube-music-remover/issues/8 — localhost connection failure in server mode; not evidence of an on-device engine defect.

Interpretation: robust file access, model download recovery, cancellation/resume behaviour and transparent failure messages are important. Do not treat individual issue reports as failure rates for the whole app.

## Preliminary decision

No engine selected yet.

Priority order for further work:
1. Inspect Murem's on-device MDX model files, exact model cards and licences; note its measured resource warnings.
2. Inspect the current sdemux source at a pinned commit to confirm browser-only inference and model rights.
3. Resolve the StemSplit ONNX model licence contradiction with primary model metadata.
4. Compare candidate outputs using the same legally usable audio samples.
5. Benchmark on the actual target Android browser/device before selecting PWA/browser or native Android runtime.

## Benchmark acceptance

For each candidate, record:
- exact source/model URL, version, SHA-256 and licence evidence;
- input format, duration, sample rate and file size;
- model download size and cold/warm cache state;
- peak memory, processing time, battery/thermal behaviour and failure state;
- vocal leakage and instrumental artefacts using listening notes and objective metrics where appropriate;
- output file validity, duration, sample rate and synchronization.

A candidate is not selected solely because its code is open source, it has high GitHub stars, or its README claims high quality.

## Current status

- App foundation: draft PR #1.
- Upload and preview: implemented.
- Config-driven identity and brand tokens: implemented on the draft branch.
- Separation engine: not integrated.
- Model rights: unresolved.
- Android runtime testing: not performed.

## Audit addendum — browser library and Android execution path (2026-12-17)

### F. incidentist/web-audio-separation — direct browser integration candidate

Repository: https://github.com/incidentist/web-audio-separation
Package: `web-audio-separation` 0.3.0
Source licence: MIT (repository LICENSE and package metadata).

Observed from source:
- TypeScript library; ONNX Runtime Web is a peer dependency (>=1.29.0).
- MDX inference with WebGPU preferred and WASM fallback.
- STFT/ISTFT implemented using a PFFFT WebAssembly build.
- Two complementary stems are generated: configured primary stem plus residual/secondary stem.
- Model downloads are cached in Cache Storage; cache failure falls back to network.
- ONNX Runtime WASM assets are loaded from jsDelivr at runtime; the default model URLs are hosted on Hugging Face.
- Threaded WASM requires COOP/COEP cross-origin isolation headers; without them it falls back to single-threaded WASM.
- The README describes a no-server browser workflow and a plain TypeScript demo.

Important mobile-memory finding:
- AudioUtils decodes the entire input through OfflineAudioContext into Float32Array channel buffers.
- MDXSeparator then creates normalized full-track arrays, a padded full-track mixture and full-track overlap-add result buffers before writing output blobs.
- This is not a bounded-memory streaming pipeline. Memory use increases with track duration and includes multiple simultaneous representations of the audio.
- The repository's Playwright integration tests target Desktop Chromium. The test suite uses a real audio fixture, creates two WAV outputs, and can compare spectrograms and reference stems, but it does not establish Android Chrome performance or low-memory stability.
- No test was executed by this audit; these are source-level findings.

Current built-in model registry:
- `UVR_MDXNET_KARA_2`: approximately 52.8 MB; instrumental primary stem but karaoke mode keeps backing vocals, so not the best default for removing all vocals.
- `UVR-MDX-NET-Voc_FT`: approximately 66.8 MB; all-vocals removal.
- `Kim_Vocal_2`: approximately 66.8 MB; all-vocals removal.
- `UVR_MDXNET_Main`: approximately 66.8 MB; all-vocals removal.
- `UVR-MDX-NET-Inst_HQ_3`: approximately 66.8 MB; instrumental primary stem.

The smaller `UVR_MDXNET_3_9662` model is not in this library's built-in registry. Murem's model catalogue documents it at 29,704,436 bytes, with SHA-256 `e02220e80d8253f4c2209f8924298b2b686bbdf2868b788ff5500fb9bd94aadc`, n_fft 6144, dim_f 2048, dim_t 256, hop 1024, compensate 1.035, primary stem Vocals, segment size 256 and overlap 0.25. The browser library exports MDXSeparator and accepts model parameters, so adding a model definition appears technically plausible, but compatibility with this specific model has not been tested.

Model licensing evidence:
- Hugging Face repository `notabilia/uvr5-models` identifies itself as a backup/redistribution mirror of selected UVR and Demucs ONNX models, states MIT redistribution terms, and says each model has an accompanying per-model `.LICENSE` file. Its listing includes `UVR_MDXNET_3_9662.LICENSE` and the 29.7 MB model.
- Hugging Face repository `Blane187/all_public_uvr_models` labels Voc_FT and Kim_Vocal_2 model files MIT. A separate mirror, `aaatmy/uvr-mdx-net-onnx`, documents provenance for Voc_FT and Kim_Vocal_2 and distinguishes author permission for Kim_Vocal_2.
- These are useful licence leads, not yet a complete chain-of-title review. Before commercial redistribution, preserve and inspect the exact per-model licence/NOTICE, verify the original model provenance and attribution, and pin the exact model file by SHA-256. Do not infer model rights from the library's MIT licence.

### G. Murem — native Android streaming reference

Repository: https://github.com/Ignema/youtube-music-remover

Further source inspection found:
- Murem's `models.json` pins model URLs, byte sizes, SHA-256 hashes and MDX parameters.
- Its `UVR_MDXNET_3_9662.onnx` entry is 29.7 MB and is marked as a vocal-primary model.
- Its native Kotlin MDX implementation streams audio in chunks and emits completed output ranges, keeping working buffers bounded by chunk size rather than full track duration.
- Murem's Android capability guard requires a 64-bit device and checks total and available memory; the source documents approximately 1.0–1.2 GB native memory per segment and a 1.5 GB available-memory guard. These are Murem's implementation safeguards, not universal model requirements.
- Murem application source is MIT. Model rights remain separate; its catalogue's explicit `license_notice` flag is set for Kim Vocal 2, not for 3_9662. That flag is app behaviour, not independent proof of legal rights.

### Comparative assessment

| Criterion | web-audio-separation | Murem native MDX |
| --- | --- | --- |
| Fits current browser shell | Strong | Weak; Kotlin/native integration |
| On-device inference | Yes, browser ONNX | Yes, Android ONNX |
| Model download/cache | Cache Storage | Native model manager |
| Bounded memory by track duration | No, current source uses full-track buffers | Yes, chunked streaming |
| Browser/Android test evidence | Desktop Chromium tests; no Android evidence found | Android implementation and tests; still requires target-device validation |
| Smaller 3_9662 model | Not in built-in registry; custom MDX config appears possible but untested | Built in and catalogued |
| Model redistribution rights | MIT declarations found in mirrors; provenance and exact per-model notice still require review | Same model lead; still requires exact per-model notice/provenance review |

### Audit decision

1. Keep `web-audio-separation` as the **first browser integration spike**, not as a production engine selection.
2. For that spike, test whether its MDX implementation can run `UVR_MDXNET_3_9662` from an explicit pinned model definition. This is a candidate route to a smaller download; compatibility is unproven.
3. Treat full-track memory allocation as a release blocker until measured on Android Chrome with representative audio durations. If it fails the 8 GB baseline target, do not paper over it with UI restrictions; move to a bounded-memory implementation strategy.
4. Keep Murem's streaming MDX code as the fallback architecture reference if browser memory is unacceptable. Do not copy the Murem app wholesale or start a native rewrite without a measured reason.
5. Before redistribution, verify and retain the exact model-level licence and attribution text, provenance, SHA-256 and third-party notices.
6. No engine is adopted, no application code is changed, and PR #1 remains a draft. The next engineering task is a minimal, isolated browser integration spike with the 3_9662 model, followed by Android Chrome memory and output tests. This is not a production release decision.

## Spike execution handoff — 2026-12-17

An isolated harness has now been committed on `spike/browser-mdx-9662` and proposed in draft PR #2:
https://github.com/Francois-EF-WebOps/browser-audio-separator/pull/2

Files:
- `engine-spike.html`
- `src/engine-spike/main.js`
- `docs/ENGINE_SPIKE.md`

The harness pins the model URL, exact byte size and SHA-256, checks the model before priming the browser cache, constructs the library's exported MDXSeparator with the documented 3_9662 parameters, and expects two outputs. It is isolated from the release UI.

Current state: source files read back successfully through GitHub. No browser execution has been performed. Desktop and Android qualification remain open. PR #2 is draft and targets the existing foundation branch; it is not merged. PR #1 remains the foundation-to-main proposal. No application engine has been enabled.
