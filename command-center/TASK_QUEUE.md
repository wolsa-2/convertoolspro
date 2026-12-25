# PhotoSize Task Queue

Only edit a task you own. Keep completed tasks as history; do not delete them.

| ID | Priority | Task | Owner | Status | Evidence | Next action | Blocker |
|---|---|---|---|---|---|---|---|
| PS-CC-001 | P1 | Verify current roadmap location and read the full roadmap | ChatGPT | READY | Referenced path `docs/PHOTO_SIZE_NEXT_PHASE_ROADMAP.md` returned 404 when checked on default branch | Inspect current repository tree/search for roadmap | Current path unknown |
| PS-CC-002 | P1 | Verify current production commit and code branch relationship | ChatGPT | READY | Default branch metadata reports `main` | Inspect recent commits and Vercel project linkage; do not deploy | Production linkage not yet checked |
| PS-CC-003 | P1 | Reproduce Target File Size accuracy across tools | Gemini + ChatGPT | READY | Historical mismatch report only; no current reproduction evidence | Use controlled test images and record requested vs actual output sizes | Interactive browser execution capability must be verified |
| PS-CC-004 | P1 | Verify crop manual selection and dimension synchronization | Gemini + ChatGPT | READY | Historical requirement/report only | Test long image, manual crop, drag, width/height synchronization | Interactive browser execution capability must be verified |
| PS-CC-005 | P2 | Measure Target File Size processing performance | Gemini + ChatGPT | READY | Historical timings only | Repeat tests with fixed source images/device/browser; report median and conditions | Need reproducible test environment |
| PS-CC-006 | P1 | CI + Preview QA for each confirmed fix | ChatGPT | BACKLOG | No run in this setup | Run project CI and actual preview interaction tests after fixes | Must identify current scripts and preview URL |
| PS-CC-007 | P0 | Merge or deploy application changes | User approval required | BLOCKED | No approval recorded | Do not proceed until user gives separate explicit approval | Approval gate |

## Priority definitions

- P0: release/security gate; never bypass.
- P1: core correctness or project-state verification.
- P2: performance/usability after correctness.
- P3: polish and lower-impact improvements.
