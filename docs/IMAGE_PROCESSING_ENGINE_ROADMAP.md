# PhotoSize Image Processing Engine — Strengthening Roadmap

**Last updated:** 2026-12-09  
**Repository:** `wolsa-2/convertoolspro`  
**Production:** https://photosize.vercel.app/  
**Implementation branch:** `photosize/fix-target-size-crop-dec09`  
**Current scope:** strengthen the existing browser-side image engine; preserve the approved UI and all working tools.

## 1. Mission and non-negotiable constraints

Build a dependable, predictable, memory-conscious image-processing engine that produces technically valid outputs and gives users honest feedback about dimensions, format and file size.

- Extend the current engine; do not replace the application architecture without measured evidence.
- Preserve the approved design, navigation, copy hierarchy, SEO pages, assets and existing tool workflows. No visual redesign in this workstream.
- Keep processing client-side by default. Do not upload user images to a server or introduce paid APIs, subscriptions or credits.
- Do not silently change image format, crop composition, aspect ratio or quality settings.
- Do not claim exact target bytes when the encoder cannot produce them. Explain whether the requested size is a maximum, a close-match target or infeasible.
- Maintain original files; all transforms operate on derived output.
- No merge or production deployment without the owner's separate approval. Each implementation phase must build and pass tests on Preview first.

## 2. Engine scope and tool coverage

One shared processing core should serve the existing six tools, with tool-specific validation and output packaging:

| Tool | Engine responsibilities |
|---|---|
| Image Compressor | Encode quality search, target-byte solver, format/alpha handling, truthful output-size report |
| Image Resizer | Dimension calculation, aspect-ratio policy, resampling, pixel and memory limits, optional target-byte constraint |
| Image Cropper | Accurate pointer-to-source coordinate mapping, crop/width/height synchronization, aspect-ratio policy, target-byte constraint |
| Image Converter | Supported-format detection, alpha/background policy, color/orientation preservation, output validation |
| Bulk Image Resizer | Per-file processing with shared settings, per-file size results, failure isolation, ZIP integrity |
| Image to PDF | Image decode/orientation, ordering, page sizing, output validation and memory-safe multi-image processing |

Target size must apply consistently wherever the UI exposes it. Bulk mode applies the target independently to each image—not to the combined ZIP size. The UI must state that distinction.

## 3. Architecture principles

### 3.1 Separate the pipeline into explicit stages

1. **Input validation:** file count, MIME/signature sanity, file size, dimensions, pixel count and supported decode capability.
2. **Decode:** use browser-native decoding where supported; normalize EXIF orientation and retain source dimensions and metadata needed by the pipeline.
3. **Transform planning:** calculate crop rectangle, output dimensions, aspect-ratio behavior, output MIME, background/alpha policy and target-byte budget before allocating large canvases.
4. **Render:** draw the planned transform once at the required working resolution; avoid repeated full-resolution copies.
5. **Encode:** choose a format-aware strategy and produce candidate blobs.
6. **Validate output:** inspect blob type, byte size, decodability and actual output dimensions; reject empty or malformed results.
7. **Package and report:** download one file or a ZIP/PDF and report actual bytes, actual dimensions, format and target status.

Keep calculation helpers pure and testable. Keep browser APIs behind a small adapter layer where practical. UI components should collect settings and display results, not contain multiple competing copies of image algorithms.

### 3.2 Explicit image policies

- **Orientation:** apply EXIF orientation before dimension display, crop coordinates and processing. Test all rotated/mirrored orientation cases.
- **Transparency:** preserve alpha for PNG/WebP when requested. When converting to JPEG, use a clearly documented background (white by default) rather than silently producing black/transparent artifacts.
- **Aspect ratio:** expose a clear policy—preserve ratio, fit/contain, fill/crop or stretch. Never silently stretch when the user expects proportional resizing.
- **Color:** preserve browser-supported color rendering; document browser limitations for embedded ICC profiles and wide-gamut images.
- **DPI:** distinguish pixel dimensions from print-size calculations. Do not claim that a DPI input has been embedded in output metadata unless the generated file has been inspected and verified. Current browser Canvas export may not preserve requested DPI metadata.
- **Formats:** detect actual browser encoder support rather than assuming every browser supports every output MIME. Verify returned `Blob.type`; do not name a file with an extension that disagrees with its encoded type.

## 4. Target file-size engine — highest priority

### Required behavior

- Define target size in bytes using one documented unit convention (KB = 1024 bytes and MB = 1024 × 1024 bytes unless product-wide copy explicitly chooses decimal units).
- Treat the entered value as one **desired output size**, not a maximum-only budget. The UI keeps one Target File Size input with a KB/MB selector; the engine may adjust dimensions up or down to approach that size.
- Use the same solver for Compressor, Resizer, Cropper, Converter and each Bulk item whenever target size is enabled.
- Return a structured result: actual bytes, target bytes, target-met boolean, achieved dimensions, chosen quality (for lossy formats), and reason when the target could not be met.
- Show actual output KB/MB after processing. Do not report “target reached” based only on input values.

### Format-aware strategy

- **JPEG/WebP and other verified lossy encoders:** search quality candidates, then adjust dimensions up or down toward the requested byte size. Verify browser encoder behavior; do not assume encoded size is perfectly monotonic with quality.
- **PNG/lossless formats:** do not pretend a quality slider changes lossless PNG output. Reduce dimensions progressively only when the user has enabled target-size resizing, and preserve alpha. Consider an optional palette/quantization path only after evaluating quality, accessibility of implementation and licensing.
- **Unsupported or passthrough formats:** disable target-size controls or explain the actual supported path; never show a control that has no effect.
- **Tiny targets:** define a minimum useful dimension and return a clear “target infeasible” result rather than degrading to an unusable 1×1 image.
- **Search algorithm:** use bounded candidate evaluation with caching of tested dimensions/qualities, explicit stopping conditions and a best-candidate comparator. Do not rely on a single binary search assumption where encoder output can be non-monotonic.
- **Bulk:** process each file independently; record each result and failures. ZIP compression overhead is separate from each image's target budget.

### Acceptance criteria

- Automated tests cover target smaller than minimum possible, exact candidate hit, just-over/just-under boundaries, KB/MB conversion, PNG with alpha, JPEG, WebP where supported, unsupported MIME and multi-file bulk behavior.
- For feasible targets, output falls within a narrow practical tolerance around the requested size. For infeasible targets, output remains valid and the UI clearly reports the closest feasible result.
- A regression suite checks actual blob byte count—not only displayed text.
- Avoid arbitrary fixed claims such as “always exact 100 KB.” Exact byte output is not generally guaranteed by browser encoders.

## 5. Crop geometry and dimension synchronization — highest priority

- Use one canonical crop rectangle in normalized source-image coordinates (0–1 or 0–100%), not a mixture of screen pixels and source pixels.
- Render the preview in a container whose aspect ratio matches the actual displayed image. Map pointer/touch coordinates through the image's rendered content rectangle, accounting for letterboxing/object-fit if present.
- Support pointer capture and pointer cancellation so touch drags do not lose the active gesture.
- Crop selection changes must update Width and Height immediately using the crop's source-pixel dimensions and selected unit/DPI conversion.
- Editing Width or Height must update the crop rectangle dimensions in the preview. When “keep ratio” is enabled, preserve the selected crop aspect ratio; when disabled, allow independent width/height changes without moving the crop outside image bounds.
- Define the anchor behavior when resizing the crop rectangle (center or top-left) and keep it consistent. Clamp all edges to the source image.
- Reset means full-image selection and updates Width/Height to full source dimensions.
- Keyboard controls must use the same geometry function as pointer controls; avoid nested state updates and stale state.
- Output crop coordinates must be calculated from the original oriented source image, not from the CSS preview size.

### Acceptance criteria

Test landscape, portrait, square, very tall and very wide images; device pixel ratios; mouse, touch and keyboard; dragging each edge/corner; moving the crop; full-image reset; manual Width/Height edits; unit changes; keep-ratio on/off; and final output dimensions against the crop preview. Include tests that compare selected source rectangle to exported pixel rectangle within one-pixel rounding tolerance.

## 6. Quality, performance and memory

- Establish explicit limits for maximum decoded pixels, dimensions, input file count and aggregate bulk workload. Derive limits from supported browsers and realistic device memory; document them centrally.
- Estimate memory before decode/render. A canvas can consume several times the compressed file size; avoid multiple full-resolution canvases and unnecessary `ImageData` copies.
- Release temporary object URLs, canvases, image references and worker resources after success, failure or cancellation.
- Add cancellation and progress reporting for long operations; never leave the UI permanently busy after an exception.
- Process bulk files sequentially or with a small bounded concurrency limit. Avoid loading every full-resolution image into memory at once.
- Use `createImageBitmap` / OffscreenCanvas / Web Workers only after capability detection and measurable benefit. Keep a robust fallback path for mobile Safari and lower-memory Android devices.
- Benchmark representative small, medium and large images on desktop and mid-range Android. Record processing time, peak-memory proxy, output bytes and failures.
- Do not add parallelism simply to claim speed; memory pressure and thermal throttling can make it slower on phones.

## 7. Reliability, validation and error handling

- Validate both MIME declaration and file signature where feasible; reject corrupt, truncated or unsupported inputs with actionable errors.
- Guard against decompression bombs and extreme dimensions using pixel-count and decoded-dimension limits.
- Validate output Blob type, non-zero byte size, expected dimensions and successful re-decode before download where practical.
- Isolate bulk-file failures so one invalid image does not silently corrupt the whole ZIP. Report successful and failed file names.
- Make downloads deterministic and revoke object URLs after the browser has consumed them.
- Add cancellation, retry-safe state transitions and cleanup in every failure path.
- Never overwrite the source file or imply that processing changed the original.

## 8. Test strategy and release gates

### Automated test layers

1. **Unit tests:** dimension/unit conversions, crop geometry, aspect-ratio math, target-byte comparator, MIME/extension mapping and validation.
2. **Browser integration tests:** decode → transform → encode → output validation for representative formats and orientation cases.
3. **Regression fixtures:** portrait/landscape, transparency, EXIF rotations, large dimensions, tiny images, corrupt files, animated inputs and unsupported formats.
4. **Bulk/PDF tests:** multiple files, duplicate names, ordering, ZIP contents, PDF page count and file integrity.
5. **Cross-browser matrix:** Chromium desktop, Firefox desktop, Safari/iOS where available, and Android Chrome. Record unsupported features rather than masking them.
6. **Performance checks:** defined fixture sizes and device classes; track regressions against a recorded baseline.

### Release gate for every phase

- TypeScript and lint checks pass.
- Production build passes.
- Existing six-tool smoke tests pass.
- New targeted tests pass and reproduce the original bug before the fix / pass after it.
- No unrelated UI, SEO, metadata, schema, routing or asset changes.
- Preview deployment reaches READY.
- Manual Preview testing on representative desktop and Android/mobile files is recorded.
- Owner reviews Preview and separately approves any merge or production deployment.

## 9. Phased implementation plan

| Phase | Focus | Deliverables | Exit condition |
|---|---|---|---|
| 0 | Baseline and audit | Map all six tools to shared processing functions; inventory MIME support, limits, target-size controls and duplicated logic; add reproducible fixtures | Current behavior and gaps documented without code changes |
| 1 | Shared target-size solver | Central byte-budget solver, format-aware candidates, output validation, actual-size result model; consistent integration wherever target is exposed | Unit and browser tests pass for JPEG/WebP/PNG and bulk per-file targets |
| 2 | Cropper geometry | Canonical normalized crop model, touch/pointer mapping, Width/Height bidirectional sync, ratio and anchor rules | Preview selection and exported crop match across portrait/landscape fixtures |
| 3 | Decode/format correctness | EXIF orientation, alpha/background policy, encoder capability detection, truthful extension/type handling, color/DPI behavior documentation | Format and orientation regression suite passes |
| 4 | Memory and responsiveness | bounded bulk queue, cleanup, cancellation, progress, capability-gated worker/bitmap path | No leaks/stuck state in repeat-run tests; mobile benchmark improves or remains within agreed budget |
| 5 | Validation and fault tolerance | corrupt-file handling, output re-decode, bulk failure isolation, ZIP/PDF integrity tests | Invalid inputs fail safely; valid outputs verify |
| 6 | Cross-device hardening | Android/iOS/desktop matrix, large-image stress, performance baselines and regression tests | All supported environments meet documented limits |
| 7 | Consolidation and documentation | Remove redundant logic only after parity tests; update developer docs and user-facing limitations | Stable shared engine, no regression, owner accepts Preview |

Phases 1 and 2 are the immediate priorities because the owner has reported target-size inaccuracies and Cropper dimension/gesture synchronization defects. Do not skip Phase 0: inspect the actual current implementation and establish tests before expanding the engine.

## 10. Explicitly out of scope unless separately approved

- Production deployment, PR merge or changes to the approved design.
- Paid image-processing APIs, cloud storage, paid credits or subscriptions.
- Uploading user images to a remote processing service.
- Promising exact byte size for every image/format.
- Silent quality loss, silent crop changes or silent conversion to another format.
- New public SEO pages/presets as part of engine hardening. Existing preset-page planning remains a separate SEO/content workstream.
- PDF-to-Office, OCR or other unrelated document engines.

## 11. Current execution status — 2026-12-09

- The owner reports the previous target-size and cropper issues are still present and asks for deeper engine hardening.
- Work is isolated to branch `photosize/fix-target-size-crop-dec09`; production remains unchanged.
- Changes already attempted on this branch include a format-aware target-size search/dimension fallback, crop preview/coordinate changes and bidirectional crop dimension updates. These are **not yet considered verified**.
- The original crop/target-size fix Preview for commit `da9245419083c42bf1c9b8d55454b838ec5d2919` was confirmed READY. New Phase 1 commits are now being built in Preview; check the current deployment card before treating them as verified.
- Manual browser QA is still outstanding. Previous Browser connection could not access the originating browser context; do not claim the fixes passed manual testing.
- PR #35 is a draft and remains unmerged. Do not merge or deploy without separate owner approval.
- Existing production site and approved design must remain untouched.

### Immediate next actions

1. Recheck the latest Preview deployment and build logs; fix any build failure before further work.
2. Inspect the entire current image-processing pipeline and identify every tool path that exposes target size. Confirm whether one shared solver is actually used by all those paths.
3. Add unit tests for target-size byte math and crop geometry before changing more algorithms.
4. Validate the current crop mapping against CSS rendered bounds and source-image dimensions, including contain/letterbox behavior and pointer capture.
5. Implement Phases 1 and 2 with measurable tests, then continue the remaining phases in order.
6. Run CI and deploy a fresh Preview; record manual desktop/mobile tests before asking for merge or production approval.


## 12. Phase 0 baseline audit — 2026-12-09

**Audit scope:** the complete current `src/components/tools/ImageTools.tsx` implementation on the working branch, tool-ID routing, target-size UI entry points, processing flow, package scripts and latest CI/Preview status.

### Tool coverage found

| Tool | Target-size UI | Processing path | Audit note |
|---|---|---|---|
| Image Compressor | Yes | `processImage` | Uses the component-local encoder loop |
| Image Resizer | Yes | `processImage` | Target applied after dimension transform |
| Image Cropper | Yes | `processImage` | Target applied after crop transform |
| Image Converter | Yes | `processImage` | Target applied after format conversion |
| Bulk Image Resizer | Yes, per image | `processImage` per file | Solver runs per file, but current result UI reports only ZIP total, not each file's actual size/target status |
| Image to PDF | No | Separate PDF workflow | No target-size control was found in this image component; PDF compression is outside the current target-size UI scope |

### Confirmed implementation facts

- All five target-size-enabled paths currently converge on one `processImage` function, but the byte-budget algorithm is embedded inside the React component. It is not a separately reusable or independently unit-testable engine module.
- Target KB/MB conversion is repeated in the encode path and the final status-message path rather than being represented by one typed target-budget/result model.
- JPEG/WebP currently use a fixed 20-iteration binary quality search, and dimension fallback can run up to 24 passes at 90% dimensions. There is no candidate cache or general non-monotonic candidate evaluation strategy.
- The current result model is only a Blob. The UI derives target-met status afterward; it does not return a structured result containing actual bytes, target bytes, dimensions, selected quality, and infeasibility reason.
- Bulk processing applies the target to each image individually, but it does not show per-file actual byte size or per-file target-met status before ZIP packaging.
- The async `image.onload` callback is declared async. Errors thrown/rejected by awaited encoding work inside that callback are not explicitly caught and forwarded to the outer `processImage` Promise; this can leave the caller without a settled rejection path.
- Crop coordinates use a percentage rectangle relative to the preview wrapper, and pointer down/move use the wrapper bounds. The preview wrapper uses the source aspect ratio and the image fills it. Pointer capture is requested, but no dedicated automated geometry test currently proves preview-to-source output equivalence.
- Crop Width/Height and selection are connected through `applyCropRect` and `updateDimension`. This is a useful starting point, but edge cases (bounds, aspect-ratio toggling, unit/DPI changes and export rounding) are not covered by focused tests.
- The package currently defines TypeScript/lint and SEO validation scripts, but no dedicated unit-test runner or image-engine test script. The CI browser smoke suite passing does not establish byte-budget accuracy or pixel-perfect crop geometry.

### Phase 0 conclusion

Phase 0 audit is complete. The main architectural gap is not that each tool has a separate encoder; it is that one component-local processing function contains an untyped, untested algorithm and does not expose enough per-file diagnostics. The next implementation should extract pure target-budget math and a structured result contract first, then add focused tests before replacing the browser encoder search. Crop geometry tests should be introduced alongside the shared geometry helpers.

### Release state at audit completion

- Latest CI run **#1114** for commit `da9245419083c42bf1c9b8d55454b838ec5d2919`: all steps passed, including TypeScript, production build, browser smoke tests and Lighthouse mobile audit.
- Latest Preview deployment `dpl_EPoeNAyi5aHW1MFEEVujx8hYV8MD`: **READY**, built from the same commit.
- Manual mobile/desktop testing of target-size accuracy and crop selection remains outstanding; automated smoke tests do not cover those specific acceptance criteria.
- PR #35 remains **OPEN, DRAFT, UNMERGED**. Production remains unchanged.


## 13. Phase 1 implementation — first extraction and regression tests

**Commits:** `72efd77`, `446a472`, `cffd671`, `50cb5b6` on `photosize/fix-target-size-crop-dec09`.

Implemented in this slice:

- Added `src/lib/image-processing/target-size.ts` with pure helpers for binary KB/MB conversion, descending lossy-quality samples, best-under-budget candidate selection, smallest-candidate fallback, bounded proportional downsampling and explicit target-result status.
- Added `tests/image-processing/target-size.test.ts` using Node's built-in test runner; no new package dependency was added.
- Added `npm run test:image-engine` and included it in the production build gate.
- Refactored `processImage` to an async/await decode-and-encode flow so asynchronous encoding failures propagate to the caller instead of escaping an async image event callback.
- Integrated the extracted helpers across all five existing target-size-enabled image workflows. JPEG/WebP candidate sampling no longer assumes encoded byte size is monotonic with quality; PNG retains lossless encoding and only downsamples dimensions.
- Added a 64 px minimum short-edge boundary for target-size dimension fallback to avoid silently reducing an image to unusable dimensions.
- Bulk ZIP processing now reports per-image actual size and target-met status for the first five files, plus the count of remaining files.
- Corrected the initial Cropper selection/Width/Height mismatch: the initial 80% crop selection now initializes dimensions to 80% of the source dimensions. This keeps the preview selection and dimension fields synchronized immediately after loading.

**Not yet verified:** these new tests and the updated engine integration have not yet completed CI/Preview validation. The existing CI #1114 pass applies to the earlier commit `da924541...`, not these Phase 1 changes. Do not treat the new engine as passing until the latest Preview build and CI report success.

**Next:** verify the latest Preview build executes `test:image-engine`; fix any test/type/build failures; then add crop-geometry unit tests and browser-level blob-size/output-dimension assertions. Manual mobile Preview QA remains required.


## Single target-size matching (implementation in progress)

- Replaced the single maximum-size field with optional user-entered Minimum and Maximum fields across the existing target-size-enabled image workflows.
- Either bound can be used independently; both can be set together. Minimum greater than Maximum is rejected with a clear validation message.
- The browser encoder searches quality candidates and scales canvas dimensions up when the minimum cannot be reached, or down when the maximum cannot be met. If no candidate can satisfy the requested range, it returns the closest candidate and reports that the range was not met.
- Added pure range-selection helpers and unit coverage for minimum-only, maximum-only, inclusive ranges, invalid ranges and nearest feasible fallback.
- No fixed product preset such as 100 KB or 2 MB is imposed. Actual browser safety ceilings still apply (currently 12,000 px per dimension and 40 megapixels per output); a requested target outside what the browser can produce is reported as infeasible rather than silently promised.
- Pending: TypeScript/build, unit suite, Preview deployment, and real-image checks including a 15 KB source with a 2 MB minimum request.


## 14. Verification checkpoint — 2026-12-11

- The target-size engine and its Node test suite are included in the production build command. CI run #1153 (`48742637333`) passed the TypeScript check, production build (which runs `test:image-engine`), image/PDF/QR browser smoke tests and mobile Lighthouse job for commit `5f6519f29dafa9dfc8c42c383b3de3bd9ad6b41a`.
- The latest target-size implementation uses one requested target with a ±1% acceptance window, quality candidate sampling, dimension adjustment and a closest-feasible fallback. Browser encoders do not guarantee exact bytes.
- The adaptive dimension helpers and canvas reuse are present in the current branch. CI success confirms build/test execution, not the user's reported real-device timings (100 KB: 8 seconds; 1 MB: 1.5 minutes; 2 MB: 2.5 minutes).
- Crop selection is represented as percentages of the source image; pointer coordinates are normalized against the crop preview wrapper, and output crop coordinates are mapped to source pixels. The preview wrapper declares the source aspect ratio. This is a source review, not an end-to-end pointer/touch verification.
- Manual real-image benchmarks on Android/mobile and manual crop gesture/output-pixel comparisons remain open because a connected browser session is unavailable.
- No production change to the processing engine was made in this checkpoint.

### Next exact actions

1. Run real-image benchmarks on a representative Android device for 100 KB, 1 MB and 2 MB targets; record input bytes/dimensions, output bytes/dimensions and elapsed time.
2. Test JPEG, WebP and transparent PNG separately; verify target-met/closest-feasible messaging against actual Blob sizes.
3. Exercise Cropper draw, move, all eight handles, keyboard arrows, reset, unit/DPI changes and manual width/height edits; compare exported pixels to the selected source rectangle.
4. Only then change algorithms; run CI and Preview regression, preserving the approved UI. No production deployment without separate explicit approval.


## 15. December 15 production release and Gemini QA reconciliation

**Production baseline:** `https://photosize.vercel.app/`  
**Production merge commit:** `59f0ce2b4582528801999a64d5ff0ba919fdfc34`  
**Vercel deployment:** `dpl_8pYg9sztHciSpGp4MLoxVyCAaP9c` — READY  
**Merged PR:** #37  
**CI:** run #1164 — reported successful, all 10 checks passed.

### Implemented in this release (not equivalent to manual verification)

- Target-size solver now uses at most five dimension passes and caps dimension growth at 1.25× per pass; ±1% target tolerance remains.
- Bulk upload warnings cover unsupported, empty/oversized files, batch size above 100 MB and file-count limits.
- Measurement dropdown width and Width/Height unit labels adjusted.
- PNG guidance clarifies that quality does not reduce lossless PNG bytes; dimensions may change to approach the target.
- Tool-route prerender handoff, mobile cookie-panel scroll-space behavior and eager homepage tool icons updated.
- Approved design intentionally preserved.

### Gemini functional audit — regression baseline

The previously supplied `Continue.pdf` audit was reported as 67 tests: 50 PASS, 17 FAIL, 0 BLOCKED. Reported failure areas include:
- JPEG/WebP target-size accuracy and processing time.
- Bulk Resize 600 px output reportedly expanding to 7–9× the requested dimensions.
- Cropper and other interaction/output checks.

The separately supplied `Allow.pdf` was reported to flag mobile cookie-panel obstruction of the Select Image control and layout-shift/FOUC behavior.

The original PDFs were not available for fresh page-by-page inspection during this update. These are therefore **historical Gemini-reported findings**. Their test IDs, exact inputs and screenshots must be copied from the source reports when available. Do not assume the December 15 changes resolved them.

### Current verification state

| Requirement | Status |
|---|---|
| Shared target-size helper and Node tests in CI | CI/build passed; this does not prove actual output accuracy |
| Five-pass / 1.25× solver adjustment | Deployed; Android real-image benchmark pending |
| JPEG/WebP 100 KB, 1 MB, 2 MB targets | NOT RETESTED on current production |
| PNG transparency and target behavior | NOT RETESTED on current production |
| 15 KB input requesting 2 MB output | NOT RETESTED; retain as a high-priority edge case |
| Bulk 600 px output dimensions | NOT RETESTED; reproduce with exact source fixture |
| Bulk warnings and ZIP integrity | NOT RETESTED manually |
| Cropper touch/mouse mapping and exported pixels | NOT RETESTED manually |
| Cookie panel / Select Image reachability / CLS | Fix deployed; original reproduction NOT RETESTED |
| All six tools end-to-end | OPEN |

### Next test sequence

1. Re-run the exact 17 Gemini FAIL cases on current production. For each case record input bytes/dimensions, format, settings, output bytes/dimensions, elapsed time, browser/device and evidence.
2. Benchmark 100 KB, 1 MB and 2 MB targets on a representative Android device for JPEG, WebP and transparent PNG. Compare actual Blob bytes with the ±1% target window; record closest-feasible outcomes honestly.
3. Reproduce the 15 KB source → 2 MB target case.
4. Reproduce Bulk Resize 600 px dimension behavior and verify ZIP file dimensions and integrity.
5. Test Cropper touch draw/move/resize, Width/Height synchronization, aspect ratio and exported pixel rectangle.
6. Re-test cookie consent open/closed at mobile viewport; verify Select Image remains reachable and measure CLS/FOUC.
7. Only confirmed failures become isolated engineering tasks. Preserve the approved UI; run CI and Preview QA before asking for approval to merge/deploy.

**No claim of completion is permitted from CI alone.** The December 15 release is the new baseline; Gemini's older FAIL results remain NOT RETESTED until reproduced against it.
