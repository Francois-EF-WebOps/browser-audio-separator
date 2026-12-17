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
