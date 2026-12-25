# PhotoSize Command Center

This folder is the shared handoff ledger for work on **PhotoSize** only.

- Live site: https://photosize.vercel.app
- Repository: https://github.com/wolsa-2/convertoolspro
- Default branch: main
- Command-center branch: command-center/photosize-handoff-2026-12-26
- Status: isolated draft; not merged and not deployed.

## Start every work session here

1. Read `MASTER_STATE.md`.
2. Read `TASK_QUEUE.md` and check for an existing owner or blocker.
3. Read the latest entries in `AGENT_LOG.md`.
4. Do only the task assigned to your agent. Do not duplicate work already marked done.
5. Add evidence: commit, changed file paths, test output, preview URL, or clearly state that evidence is unavailable.
6. Update the handoff log and task status before stopping.

## Agent roles

- **Gemini:** research, competitor/keyword monitoring, and browser-based tests when its connected tools genuinely permit them. Record exact evidence and limitations.
- **ChatGPT:** scope clarification, technical planning, code/repo review, QA interpretation, and handoff consolidation.
- **User:** final authority for product decisions and any merge or production deployment.

These roles are defaults, not proof that an agent has access to a tool or account.

## Write protocol (avoid conflicts)

- One agent edits the ledger at a time.
- Never silently overwrite another agent's entry. Append a dated entry to `AGENT_LOG.md`.
- Update only the task row you own in `TASK_QUEUE.md`.
- If the latest commit changed since you started, re-read the ledger before writing.
- Use ISO-8601 timestamps with timezone (India: +05:30).
- Every task must have an ID, owner, status, evidence, next action, and blocker (or `None`).
- Status values: `BACKLOG`, `READY`, `IN_PROGRESS`, `BLOCKED`, `REVIEW`, `DONE`.

## Safety / release gates

- Preserve the existing site design. Do not make visual redesigns or dark-theme regressions.
- Target File Size behavior is a critical specification; do not replace it with a quality-only mode or introduce artificial min/max UI limits.
- Work on an isolated feature branch.
- Run relevant checks and Preview QA; distinguish executed tests from static inspection.
- A Gemini audit marked **BLOCKED** is not a passed interactive QA run.
- No merge to `main`, no production deployment, and no destructive changes without the user's separate explicit approval.
- Never store API keys, passwords, tokens, personal data, or other secrets in this folder.

## Gemini access note

This is a public GitHub repository, so Gemini may be able to read these Markdown files by URL. Actual write access depends on Gemini's connected GitHub capability. If it cannot commit or open a PR, it must return a proposed ledger update for an authorized agent to apply. Do not claim automatic cross-agent sync unless a successful read/write has been verified.

## Required handoff format

```text
Task ID:
Agent:
Started:
Finished:
Status:
Work performed:
Files / commit / preview:
Tests actually executed:
Tests not executed and why:
Evidence:
Next owner:
Next action:
Blocker:
Approval required:
```
