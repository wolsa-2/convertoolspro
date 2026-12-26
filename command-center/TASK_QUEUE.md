# PhotoSize Task Queue

Only edit a task you own. Keep completed tasks as history; do not delete them.

| ID | Priority | Task | Owner | Status | Evidence | Next action | Blocker |
|---|---|---|---|---|---|---|---|
| PS-CC-001 | P1 | Verify current roadmap location and read the full roadmap | Gemini (execution) + ChatGPT (review) | READY | Referenced path `docs/PHOTO_SIZE_NEXT_PHASE_ROADMAP.md` returned 404 when checked on default branch | Inspect current repository tree/search for roadmap | Current path unknown |
| PS-CC-002 | P1 | Verify current production commit and code branch relationship | Gemini (execution) + ChatGPT (review) | READY | Default branch metadata reports `main` | Inspect recent commits and Vercel project linkage; do not deploy | Production linkage not yet checked |
| PS-CC-003 | P1 | Reproduce Target File Size accuracy across tools | Gemini (execution) + ChatGPT (review) | READY | Historical mismatch report only; no current reproduction evidence | Use controlled test images and record requested vs actual output sizes | Interactive browser execution capability must be verified |
| PS-CC-004 | P1 | Verify crop manual selection and dimension synchronization | Gemini (execution) + ChatGPT (review) | READY | Historical requirement/report only | Test long image, manual crop, drag, width/height synchronization | Interactive browser execution capability must be verified |
| PS-CC-005 | P2 | Measure Target File Size processing performance | Gemini (execution) + ChatGPT (review) | READY | Historical timings only | Repeat tests with fixed source images/device/browser; report median and conditions | Need reproducible test environment |
| PS-CC-006 | P1 | CI + Preview QA for each confirmed fix | Gemini (execution) + ChatGPT (review) | BACKLOG | No run in this setup | Run project CI and actual preview interaction tests after fixes | Must identify current scripts and preview URL |
| PS-CC-007 | P0 | Merge or deploy application changes | User approval required | BLOCKED | No approval recorded | Do not proceed until user gives separate explicit approval | Approval gate |

## Priority definitions

- P0: release/security gate; never bypass.
- P1: core correctness or project-state verification.
- P2: performance/usability after correctness.
- P3: polish and lower-impact improvements.

| PS-GEM-001 | P1 | Map the current application architecture and identify the real entry points for each image tool | Gemini | READY | Pending | Produce a file-path map with evidence; do not edit files | None |
| PS-GEM-002 | P1 | Inventory every tool and document its current input/output formats and supported options | Gemini | READY | Pending | Inspect source and report a concise tool capability matrix | None |
| PS-GEM-003 | P1 | Audit Target File Size implementation statically and trace the full processing pipeline | Gemini | READY | Pending | Identify algorithm, format-specific limits, fallback paths and likely failure points; no code changes | Browser reproduction remains separately tracked in PS-CC-003 |
| PS-GEM-004 | P1 | Build a reproducible Target File Size edge-case test matrix | Gemini | READY | Pending | Include tiny source to larger target, very small targets, transparency, JPEG/PNG/WebP and unsupported formats; specify expected outcomes | Do not claim tests passed without running them |
| PS-GEM-005 | P1 | Review crop tool geometry, manual selection and dimension synchronization implementation | Gemini | READY | Pending | Trace crop state and coordinate conversions; list suspected defects with file/line evidence | Interactive verification remains separately tracked in PS-CC-004 |
| PS-GEM-006 | P2 | Audit image validation and error handling across all tools | Gemini | READY | Pending | Check corrupt files, oversized inputs, unsupported MIME types, empty selection and cancellation; report user-visible failure paths | No design changes |
| PS-GEM-007 | P2 | Identify performance bottlenecks in image processing | Gemini | READY | Pending | Trace memory use, canvas/blob operations, repeated encoding and main-thread work; rank findings by evidence and impact | Do not invent benchmark numbers |
| PS-GEM-008 | P2 | Audit mobile usability on narrow Android viewport | Gemini | READY | Pending | Check upload, controls, progress state, result download and overflow; attach screenshots or exact viewport/evidence if browser access works | Preserve current approved design |
| PS-GEM-009 | P2 | Audit accessibility of image-tool controls and status feedback | Gemini | READY | Pending | Check labels, keyboard focus, contrast, disabled states and screen-reader status announcements; report concrete locations | Do not redesign |
| PS-GEM-010 | P1 | Produce a consolidated findings report and propose the smallest safe fix sequence | Gemini | READY | Pending | Deduplicate findings from PS-GEM-001–009; classify confirmed vs suspected; recommend isolated fixes and required regression tests | Do not implement, merge, or deploy without separate approval |
