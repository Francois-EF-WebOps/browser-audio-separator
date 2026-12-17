# Reusable Single-Purpose App Foundation

Status: proposed foundation contract. This document does not claim that the foundation has been implemented or tested.

## Product rule

One application performs one user-facing function. Shared foundations are copied or versioned as reusable engineering assets; they do not turn separate products into a multi-tool application.

Audio Split has one function: accept one audio file and produce exactly two outputs:
- Vocals
- Instrumental (the accompaniment with vocals removed)

No extra stems, editing tools, format-conversion features, clip trimming, media downloading, accounts, or cross-product launcher belong in this app.

## Separation of concerns

1. **Brand configuration** — product name, tagline, icon, logo, colour tokens, typography and metadata. Product identity is data/configuration, not hard-coded throughout the interface.
2. **Application shell** — responsive layout, accessible controls, status messaging, error presentation and consistent visual components.
3. **Input/output boundary** — file selection, validation, object URL lifecycle, download naming and cleanup. It must not contain model-specific logic.
4. **Execution boundary** — a narrow adapter that accepts a validated audio input and reports progress, success or failure. The adapter must not own the UI or branding.
5. **Single-purpose feature** — Audio Split orchestration and its two named outputs. No feature registry or in-app tool marketplace.

## Replication model

For a future product:
- Start from a verified snapshot/version of the foundation.
- Create a separate repository and deployment for that product only after an inventory confirms one does not already exist.
- Replace its product configuration and its single feature adapter.
- Keep the same accessibility, privacy, error, progress, input/output and release conventions.
- Do not carry Audio Split's feature code into unrelated products.
- Do not create a central multi-tool application.

A shared source template may eventually be extracted after this first app proves the foundation. Do not create a separate foundation repository yet.

## Configuration contract

Each app has one configuration object with:
- stable app identifier;
- product name and short description;
- brand tokens (logo/icon references, colour palette, typography);
- exactly one function identifier and description;
- declared input types and output labels;
- privacy and processing claims that are true for the selected implementation;
- supported platforms and release metadata.

Configuration may change presentation and copy. It must not dynamically add unrelated capabilities.

## Audio Split boundaries

Input:
- One user-selected audio file.
- Supported extensions and maximum size must be documented and enforced consistently.
- Invalid, unsupported, oversized, or unreadable files must fail before inference.

Execution:
- A replaceable separation-engine adapter.
- Model download and model cache status are explicit.
- Processing remains local unless a future, separately approved architecture changes that promise.
- Never send source audio to a third-party API.
- Never report success until both output files are actually produced and validated.

Outputs:
- Exactly two audio files: vocals and instrumental.
- Both retain the source duration and synchronization.
- Output encoding and naming are documented.
- Temporary buffers and object URLs are released after use.

## Foundation non-functional requirements

- Mobile-first and usable on Android Chrome.
- Keyboard and screen-reader accessible controls.
- Clear loading, download, processing, success and failure states.
- No analytics, advertising SDKs, login, or tracking by default.
- No paid runtime dependency or paid API assumed.
- Pin third-party runtime versions; record upstream code and model licences separately.
- Do not equate an open-source code licence with permission to use or redistribute model weights.
- Keep the app functional as a static deployment where the chosen inference runtime allows it.
- Keep model download separate from app-shell download and disclose its size before downloading.

## Suggested source layout (target, not yet implemented)

```text
/
  app.config.json
  index.html
  manifest.webmanifest
  styles/
    tokens.css
    app.css
  src/
    core/
      config.js
      file-input.js
      download.js
      status.js
    features/
      audio-split/
        feature.js
        engine-adapter.js
    main.js
  docs/
    APP_FOUNDATION.md
    ENGINE_AUDIT.md
    LICENCES.md
```

The current repository does not yet implement this layout. Refactoring must be incremental and preserve the working file-selection/preview shell.

## Definition of foundation complete

- [ ] Product configuration drives product name, metadata and brand tokens.
- [ ] Shell and feature code have separate boundaries.
- [ ] A second sample product can be generated from the same foundation without importing Audio Split logic.
- [ ] The second sample is a test fixture only, not a second feature in Audio Split.
- [ ] Android Chrome smoke tests pass.
- [ ] Privacy and licence claims are backed by implementation evidence.
