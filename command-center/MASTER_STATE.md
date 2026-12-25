# PhotoSize — Master State

Last verified ledger update: 2026-12-26 (Asia/Kolkata)  
Ledger status: Initial baseline; verify live repository and app state before acting.

## Project identity

| Field | Value |
|---|---|
| Product | PhotoSize |
| Live URL | https://photosize.vercel.app |
| Repository | https://github.com/wolsa-2/convertoolspro |
| Production branch | main (user's previously stated understanding; verify before release) |
| Current command-center branch | command-center/photosize-handoff-2026-12-26 |
| Custom domain | None confirmed; site currently uses Vercel subdomain |
| AdSense | Not confirmed as applied/approved |

## Confirmed project constraints

1. Preserve the current approved design; do not redesign or regress to a mostly black/dark layout.
2. Target File Size is a core feature and must meet the exact target-size specification across applicable tools, including crop where specified.
3. Do not turn Target File Size into a quality-only mode.
4. Do not add artificial min/max limits to target-size inputs.
5. Continue confirmed defect fixes in isolated branches.
6. Run CI and Preview QA for code changes. Record exactly what was executed.
7. Do not merge or deploy to production without separate explicit user approval.
8. User primarily works from an Android phone and does not have a desktop workflow available.

## Known defect history — revalidate before treating as open

- Reported mismatch: a very small source image targeting a much larger output produced a result far below the requested target.
- Reported performance examples: around 100 KB target took ~8 seconds; 1 MB around 1.5 minutes; 2 MB around 2.5 minutes.
- Crop tool requirements included target size, manual crop selection for long images, and synchronized drag/width/height behavior.
- Processing UI should overlay the existing image, disable conflicting actions, and retain the established visual design.

These are historical reports, not proof that the current production build still has these defects. Reproduce against the current commit before changing code.

## QA evidence policy

Classify every claim as one of:
- **Executed:** the test was actually run; include environment, steps, result, and evidence.
- **Static inspection:** code or page source was inspected without exercising interaction.
- **Blocked:** execution could not be performed; state the exact limitation.
- **Not tested:** no attempt was made.

The prior Gemini report stated: **Audit BLOCKED (Interactive Browser & Network Execution Restricted)**. Its interactive suites were blocked; do not represent it as successful interactive QA.

## Current verified command-center work

- A dedicated branch was created for this ledger: `command-center/photosize-handoff-2026-12-26`.
- This branch is isolated from `main`.
- No application source code was changed by this command-center setup.
- No production deployment or merge was performed.
- The repository's default branch was confirmed as `main` by GitHub metadata.
- Roadmap file path previously referenced in chat was not found at the checked path; locate the current roadmap before using it as an authority.

## Current next actions

1. Locate and read the current roadmap and relevant implementation files from the current repository tree.
2. Verify the production commit and compare it with the current code branch.
3. Reproduce the Target File Size and crop issues on a preview build with actual files and record measured results.
4. Convert only reproduced defects into scoped tasks.
5. Run CI and interactive Preview QA where tools permit; mark blocked tests honestly.
6. Request explicit approval before any merge or production deployment.

## Decision / approval register

- No approval to merge this command-center branch has been given.
- No approval to deploy application changes has been given.
