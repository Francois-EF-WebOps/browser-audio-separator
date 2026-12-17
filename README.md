# Audio Split

A single-purpose, browser-first application that will separate one audio file into exactly two outputs: vocals and instrumental. The intended processing mode is on-device; source audio must not be uploaded to a third-party separation API.

## Current status

- [x] Existing repository retained; no replacement repository created
- [x] Reusable single-purpose app foundation documented
- [x] Audio Split product identity and brand tokens moved into `app.config.json`
- [x] Generic local audio-file picker isolated from the feature layer
- [x] Audio Split interface bootstrapped from product configuration
- [ ] Integrate and verify a client-side inference engine
- [ ] Verify exact model-weight, dataset and redistribution licences
- [ ] Test separation quality, duration/synchronization and output integrity
- [ ] Test Android Chrome (memory, processing time, model caching and downloads)
- [ ] Add installable/offline PWA support after runtime requirements are known
- [ ] Deploy and validate real user demand before monetisation

## Product boundary

1. One audio input.
2. Exactly two outputs: vocals and instrumental.
3. No additional stems, trimming, editing, format conversion, media downloading, account system or multi-tool launcher.
4. The interface must never claim separation succeeded until both output files have been generated and validated.

## Reusable app foundation

- [App foundation contract](docs/APP_FOUNDATION.md) — brand configuration, shared shell, file boundaries, execution adapter and replication rules.
- [Engine and user-problem audit](docs/ENGINE_AUDIT.md) — candidate implementations, model licensing blockers, Android/browser evidence and community complaints.
- [`app.config.json`](app.config.json) — Audio Split's current product identity, brand tokens, single function, input/output contract and platform target.

The foundation is intended to be replicated into independent single-purpose applications. It is not a plan to put multiple unrelated tools inside Audio Split. A separate foundation repository is deliberately deferred until this implementation proves reusable.

## Privacy and runtime constraints

- Static hosting; no paid backend assumed.
- Source audio remains on-device. The future model may be downloaded from a public model host, but audio itself must not be transmitted.
- Model download size and cache behaviour must be disclosed.
- Clear mobile memory and processing limits.
- No analytics, tracking scripts, external audio APIs, or server-side processing by default.
- Code licences and model-weight licences must be checked separately.
- No claim of commercial readiness until model and dataset rights are verified.

## Current implementation

The app can select, validate and preview a local audio file. The engine is not integrated; the separation action remains disabled. The current local file-picker and preview are not proof that the separation pipeline works.

## Upstream investigation

The current `joverval/sdemux` README describes fully client-side ONNX Runtime Web inference. An earlier remote-API warning in this project's notes is not verified against the current upstream source and is superseded by the source inspection task in the [engine audit](docs/ENGINE_AUDIT.md).

No candidate engine has been adopted. Model weights, dataset rights and redistribution terms remain separate from application-code licences.
