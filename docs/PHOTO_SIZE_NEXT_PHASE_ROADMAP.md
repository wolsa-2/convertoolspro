# PhotoSize — Active Execution Roadmap

**Last reviewed:** 2026-12-09  
**Repository:** `wolsa-2/convertoolspro`  
**Production:** https://photosize.vercel.app/  
**Active work branch:** `photosize/lazy-tool-schema-dec09` (`4405e213` — documentation-only update; latest application code remains `13fa7ce`)  
**Production commit:** `9af764abebd2e3d4230965685e28e20fdf71cbd5` (`9af764a`)  
**Production deployment:** `dpl_DLwETZAvDMgTt8L1S9JNBSfB6Z7a` — READY; production alias confirmed.

## 1. Operating rules

- Preserve the approved PhotoSize design. Do not change layout, colours, cards, typography, spacing, navigation, logo or image assets without explicit instruction.
- Do not merge PR #34. Keep it open/draft/unmerged unless the owner explicitly says otherwise.
- No further production deployment without separate explicit approval.
- No paid APIs, subscriptions, credits or recurring costs without approval.
- Google Search Console and Bing Webmaster data have been reported as unreliable by the owner. Treat clicks, impressions, CTR, position, query/page rows, sitemap counts and provider timestamps as diagnostic signals only. Cross-check against direct production responses, repository state and reproducible tests.
- Clearly distinguish direct production checks, CI tests, manual live functional QA and visual QA. One is not proof of another.
- Work only on evidenced SEO/SXO problems. No generic score chasing, speculative schema, new tools/pages without evidence, or AI-visibility work.

## 2. Current production baseline

- Production commit: `8cc1056` (documentation-only; application code commit `13fa7ce`), source branch `photosize/lazy-tool-schema-dec09`.
- Vercel deployment: `dpl_93zDfzXZ4aYU8wCC5oLTTAqun96G`, state READY, target production, alias `photosize.vercel.app`.
- Preview was checked before the production release. The owner explicitly approved that release.
- PR #34 remains unmerged; do not merge it.
- Latest CI run checked in this workstream: #1087, run ID `48270765572` — passed. TypeScript, production build, dependency security audit, browser smoke tests and 44/44 browser tests passed.
- The current app's six image/PDF workflows are covered by CI. This does not constitute manual interaction testing on the live production runtime.
- Vercel runtime error query for the previous 24 hours returned no runtime errors; filtered production runtime logs returned no matching records. This is not a guarantee that no defects exist.

## 3. Completed production verification — 2026-12-09

### Crawlability and sitemap

- `/robots.txt`: HTTP 200, `User-agent: *`, `Allow: /`, and sitemap directive points to `https://photosize.vercel.app/sitemap.xml`.
- `/sitemap.xml`: HTTP 200 and valid XML response.
- Sitemap contains exactly 17 URLs: homepage, Blog index, six tools, four blog articles and five informational/legal pages.
- All 17 sitemap URLs were fetched from production and returned HTTP 200.
- The route registry contains an additional `/404` record, intentionally excluded from the sitemap; this explains why the registry count is 18 while the sitemap count is 17.
- Do not edit or resubmit the sitemap based on the older Bing report alone. Wait for Bing to fetch the current live sitemap again, then compare its reported coverage with the actual 17-URL file.

### Metadata and structured data

- All 17 production URLs have route-specific canonical URLs pointing to the matching `https://photosize.vercel.app` route.
- All 17 pages return `robots: index, follow`.
- Titles checked on all 17 routes are 50–58 characters; descriptions are 140–152 characters. These are within the project's current title/description targets.
- JSON-LD was successfully parsed as JSON on all 17 routes.
- Homepage schema includes WebSite, WebApplication and FAQPage; each tool includes WebPage, WebApplication, FAQPage and BreadcrumbList; Blog index uses Blog; article routes use Article; informational/legal routes use WebPage.
- All 17 pages expose Open Graph image dimensions of 1277 × 630. CI also checks generated social-card PNG dimensions against those values.
- The Blog index heading uses an intentional HTML line break between “your” and “digital”; the raw HTML text extraction concatenates the words, but the source contains a real `<br/>`. This is not a missing-space defect.

### Production page delivery

- Homepage, Blog index, all six tools, all four articles and all five informational/legal pages returned HTTP 200.
- All six tool routes have their own H1 and their own prerendered SEO article; no shared/old tool article was observed on another tool route.
- No CSS, layout, design or asset changes were made during this verification.

## 4. Open work — priority order

### P0 — Manual live functional QA (open; blocked by browser access)

CI coverage passed, but live production interactions have not been manually exercised in a connected browser session.

When a usable browser session is available, test each tool with representative valid and invalid files:
1. Image Compressor — select, validate, compress, verify and download.
2. Image Resizer — select, set dimensions, resize, verify and download.
3. Image Cropper — mouse/touch selection, crop, verify and download.
4. Image Converter — convert between supported formats and verify output.
5. Bulk Image Resizer — multiple inputs, shared settings, ZIP contents and download.
6. Image to PDF — multiple JPGs, ordering, PDF validity and download.

Record exact inputs, observed output and any reproducible failure. Do not claim this work is complete from CI alone.

### P1 — Visual and responsive parity (open; partially evidenced)

- CI mobile coverage and Lighthouse audits exist for 17 routes, but those are CI-built preview results, not live-production measurements.
- Connected browser access previously returned no usable originating tab. Desktop comparison and direct comparison with the approved design reference remain unverified.
- When browser access is available, compare production homepage, six tools, Blog and one article on desktop and mobile, both before and after cookie consent.
- Check overflow, clipping, contrast, control reachability and whether the cookie panel blocks important content.
- Do not change the design unless a concrete regression is demonstrated and the owner approves the fix.

### P2 — Search/index monitoring (live sitemap check complete; provider recrawl pending)

- Direct production verification of robots.txt, sitemap.xml, all 17 sitemap URLs, canonicals, metadata and JSON-LD is complete as recorded above.
- The old Google/Bing provider snapshots are not ground truth. In particular, Bing's older 35-URL report predates this direct live check and must not trigger a sitemap edit by itself.
- Recheck Bing only after its sitemap download date advances. Compare provider output with the current 17-URL production sitemap; record discrepancies without changing code unless an independently verified defect exists.
- Avoid repeated URL Inspection requests; use them only for a specific important URL when quota allows.
- Semrush units were previously exhausted. Do not buy units or a subscription; use connected Semrush data only if it is available without additional cost.

### P3 — Evidence-led SEO/SXO improvements (deferred)

Only propose a change when there is a specific affected URL/tool, independently verified evidence, a user/search problem, an expected outcome and an objective acceptance test. Improve existing pages before considering new content. Validate factual claims against the actual implementation and trustworthy primary sources.

## 5. Next exact action

**Do not change production code or sitemap now.** The live crawlability, sitemap, route delivery, canonical, metadata and JSON-LD checks passed. The next meaningful task is manual live functional QA and desktop/mobile visual comparison when a usable browser session is available. Until then, keep the design locked, wait for Bing's sitemap recrawl, and do not spend on Firecrawl/Semrush credits.

## 6. Progress snapshot

| Area | Status |
|---|---|
| Production | READY — `9af764a` |
| Latest CI | #1087 — passed; 44/44 browser tests |
| robots.txt | Verified HTTP 200; crawl allowed; sitemap directive correct |
| Sitemap | Verified HTTP 200; 17 URLs; all 17 return HTTP 200 |
| Canonicals | 17/17 match their production routes |
| Titles/descriptions | 17/17 within current length targets |
| JSON-LD | 17/17 parse successfully |
| Tool SEO articles | Six distinct route-specific articles verified |
| Live runtime errors | No errors returned in previous 24-hour query |
| Manual live tool QA | Open — browser session unavailable |
| Visual parity | Open — desktop/reference comparison unavailable |
| GSC/Bing | Owner flags provider data as unreliable; wait for Bing recrawl |
| Semrush/Firecrawl | No paid credits or subscription authorized |
| PR #34 | Keep open/draft/unmerged; no merge |
| Next | Manual live QA + visual comparison when browser access is available |


## 7. Latest verification — lazy tool schema branch (2026-12-09)

- Active work branch: `photosize/lazy-tool-schema-dec09`.
- Latest commit: `13fa7ce19d81699bde04d3848f2dd60c82141522` — fixes FAQ exports after the schema split.
- Preview deployment: `dpl_Gb4CmkQeuCLEGfBhfo6dUiX2diH2` — READY, target Preview, built from the latest commit. Production remains on `9af764a`; no production deployment or PR merge was performed.
- GitHub Actions run #1100 (`48283263256`) completed successfully. Type check, production build, dependency security audit, browser smoke tests for image/PDF/QR and Lighthouse mobile audit all passed.
- Lighthouse artifact `lighthouse-results` contains 17 route reports. Scores: average Performance 98 (range 96–99), Accessibility 100, Best Practices 100 and SEO 100. Average LCP 2.26 s; CLS 0. These are CI-built local-preview lab results, not live-production field metrics.
- Bundle comparison against the prior Preview commit `1ffec2f`: main entry JS reduced from 238.56 KB to 231.95 KB raw (6.61 KB / 2.77% reduction), and from 72.39 KB to 70.55 KB gzip (1.84 KB / 2.54% reduction). This is a bundle-size improvement, not a measured real-user speed gain.
- The previous TypeScript import/export failure was corrected in `src/toolContent.ts` and is covered by the successful CI run.
- Manual interaction QA and visual parity review on the actual Preview remain unverified because a usable connected browser session is unavailable. CI smoke tests do not replace that QA.

### Updated next action

Keep production unchanged and keep PR #34 open/unmerged. Before considering merge or another production release, obtain a usable browser session and manually compare the Preview against the approved design on desktop/mobile, then exercise all six tools with representative files. Do not spend paid Semrush/Firecrawl credits, and do not infer SEO performance from GSC/Bing snapshots flagged as unreliable by the owner.

## 8. Latest verification — CI #1101 and Preview (2026-12-09)

- GitHub Actions run #1101 (run ID `48284592787`) completed successfully. All steps passed: dependency security audit, TypeScript check, production build, browser smoke-test tooling install, image/PDF/QR smoke tests, and Lighthouse mobile audit.
- Lighthouse artifact `lighthouse-results` is available (artifact ID `16274441286`, not expired). Its reports are CI-built Preview lab data, not production field metrics.
- Vercel Preview deployment `dpl_51WcNzouMM1JxuyhUrmuS3LgbhE9` is READY. Source branch: `photosize/lazy-tool-schema-dec09`; source commit: `7fa86f61ac94bf90c0006c4149374769efbb984a` (documentation-only update following code commit `13fa7ce`). Preview URL: https://photosize-qzapwtnxh-wolsa-2s-projects.vercel.app
- Production remains on `9af764a`; no production deployment or merge was performed.
- Manual browser interaction QA and desktop/mobile visual comparison remain open. The connected Browser tool currently has no originating browser context, so these checks must not be marked complete.
- PR #34 remains open/draft/unmerged. Design remains locked.

### Next action

Wait for a usable connected browser session, then perform the six-tool interaction checklist and desktop/mobile visual comparison on Preview. Until then, avoid speculative code changes; keep production unchanged and do not spend paid Semrush/Firecrawl credits.

## 9. Follow-up verification — CI #1102 and newest Preview (2026-12-09)

- GitHub Actions run #1102 (run ID `48286190884`) for documentation commit `4405e213970637cf631f549fbdc8dfe172b85b33` completed successfully.
- The single quality-check job passed all steps: dependency security audit, TypeScript check, production build, browser smoke-test tooling installation, image/PDF/QR browser smoke tests, and Lighthouse mobile audit.
- Vercel Preview deployment `dpl_2y2tguFoupZKZNkrx3uCnXNCFtrc` is READY, built from branch `photosize/lazy-tool-schema-dec09` at commit `4405e213`. Preview URL: https://photosize-ild8v7o1j-wolsa-2s-projects.vercel.app
- This commit changes the roadmap document only; application source remains at `13fa7ce`. No design, tool workflow, CSS, or asset change was made.
- Production remains on `9af764a`; no merge or production deployment was performed.
- PR #34 remains open/draft/unmerged.
- Manual interaction QA and desktop/mobile visual parity remain open. Automated CI smoke tests and Lighthouse do not establish full manual QA.

### Next action

Use the newest READY Preview for the six-tool functional checklist and responsive visual review when a browser context is available. Until then, do not introduce speculative application changes or deploy production.


## 10. Production release and CI #1103 — 2026-12-09

- Owner explicitly requested the current work be deployed to the final production website. Vercel production deployment `dpl_93zDfzXZ4aYU8wCC5oLTTAqun96G` completed with state READY and production alias `photosize.vercel.app`.
- Deployment source commit: `8cc105607d22a9cd7cb43a2e0394a2a9d2d25e2f` (`8cc1056`), a documentation-only commit on the active branch. The application code in that release is from `13fa7ce19d81699bde04d3848f2dd60c82141522` (`13fa7ce`); no additional app/UI/tool code changes were introduced by the deployment commit.
- Post-deployment Vercel runtime error query for the previous 30 minutes returned no runtime errors. This is a limited log check, not a substitute for functional QA.
- GitHub Actions CI #1103 (run ID `48287202741`) completed with conclusion `success`. The TypeScript/production-build job passed dependency security audit, type check, production build, image/PDF/QR browser smoke tests and Lighthouse mobile audit.
- Lighthouse artifact `lighthouse-results` is available (artifact ID `16275497044`). Scores/metrics have not been extracted in this update; do not infer or quote them.
- PR #34 remains open/draft/unmerged. No PR was merged as part of this deployment.
- Manual live functional QA and live desktop/mobile visual parity remain open. CI smoke tests and preview Lighthouse do not establish that the six tools were manually tested on production.
- No production code/design change is currently justified by the evidence. Keep the approved design locked.

### Updated next action

1. Perform manual live functional QA for all six tools using representative valid/invalid files and verify downloads/output integrity.
2. Perform desktop/mobile visual parity review on the production site (or the approved design reference) when a usable connected browser session is available.
3. Record exact test inputs, observed outputs and reproducible failures. Fix only demonstrated defects on a Preview branch, run CI and review Preview before requesting production approval.
4. Keep PR #34 open/unmerged; do not spend paid Semrush/Firecrawl credits; do not deploy production again without separate approval.


## 11. Roadmap documentation CI #1104 — 2026-12-09

- Roadmap documentation commit `508c3062a6c088eecf76473026172f36695a036b` triggered GitHub Actions CI #1104 (run ID `48291023204`).
- The workflow completed successfully. Dependency security audit, TypeScript check, production build, browser smoke-test tooling installation, image/PDF/QR smoke tests and Lighthouse mobile audit all passed.
- Lighthouse artifact `lighthouse-results` is available (artifact ID `16279805456`, not expired). Its report metrics have not been extracted here; do not infer scores or field performance.
- This is a documentation-only commit; no application source, UI, styling, image-processing logic or production deployment was changed.
- Manual live production testing and visual parity review remain open because a usable connected browser session is not available.

### Next action

Continue with manual functional QA of the six live tools when a browser session can be established. Until then, keep production unchanged and avoid speculative code changes.


## 12. Image-processing engine hardening roadmap — 2026-12-09

- Added the dedicated comprehensive engine plan at [`docs/IMAGE_PROCESSING_ENGINE_ROADMAP.md`](./IMAGE_PROCESSING_ENGINE_ROADMAP.md).
- Covers all six tools, shared target-byte solver, Cropper geometry and Width/Height synchronization, EXIF orientation, transparency, format capability detection, DPI limitations, memory/performance, cancellation, bulk processing, output validation, cross-browser testing and staged release gates.
- Immediate priorities: Phase 0 audit and reproducible tests, then Phase 1 target-size engine and Phase 2 Cropper geometry. The current fixes on this branch are provisional until verified by automated and manual Preview tests.
- Production remains unchanged. PR #35 remains draft/unmerged; no merge or production deployment is authorized by this roadmap update.


## 12. Continuation checkpoint — 2026-12-11

**Branch:** `photosize/fix-target-size-crop-dec09`  
**Application commit under verification:** `5f6519f29dafa9dfc8c42c383b3de3bd9ad6b41a` (removes the unwanted mitgo verification tag; no application UI redesign).  
**CI:** GitHub Actions run #1153 (`48742637333`) — completed successfully. Dependency audit, TypeScript, production build (including image-engine, SEO registry and schema tests), image/PDF/QR browser smoke tests and mobile Lighthouse job all passed.  
**Production deployment:** `dpl_J1Kf1At7zRKARZFMbUDZMhc4FN5V` — READY, target production; `photosize.vercel.app` alias confirmed.

### Direct production checks performed

- Homepage returns HTTP 200; the `mitgo-verification` tag is absent from the returned HTML.
- `/robots.txt` and `/sitemap.xml` return HTTP 200.
- All six tool routes return HTTP 200, each with a route-specific title, canonical URL, prerendered content and exactly one H1 in the returned HTML.
- No `mitgo-verification` tag was found on the six tool routes.
- These checks establish route delivery and static SEO output only; they do not prove upload, processing, crop gestures or downloads work in a real browser.

### Phase 4 status

- Automated CI smoke tests and the mobile Lighthouse workflow passed on the application commit above.
- Manual live functional QA and visual desktop/mobile parity remain **open**. The connected Browser session could not be accessed because no originating browser context was available.
- No UI, styling or asset changes were made during this checkpoint. Do not infer that a visual mismatch is confirmed from HTML inspection alone.
- Next: establish a connected browser session, then test all six tools with representative valid/invalid files and compare mobile/desktop layouts before proposing any UI fix.

**Production remains on the explicitly approved release. No additional production deployment is authorized by this documentation checkpoint.**


## 13. Current release and Gemini audit reconciliation — 2026-12-15

**Canonical production URL:** https://photosize.vercel.app/  
**Production branch:** `photosize/fix-target-size-crop-dec09`  
**Production merge commit:** `59f0ce2b4582528801999a64d5ff0ba919fdfc34`  
**Vercel production deployment:** `dpl_8pYg9sztHciSpGp4MLoxVyCAaP9c` — READY; `photosize.vercel.app` alias confirmed.  
**Merged PR:** #37 — https://github.com/wolsa-2/convertoolspro/pull/37  
**CI:** GitHub Actions run #1164 — reported successful; all 10 checks passed.

This release supersedes the December 9/11 production baseline above. Earlier checkpoints remain historical records, not the current deployment state.

### Changes included in the December 15 release

- Target-size solver dimension passes reduced to five; per-pass dimension growth capped at 1.25×. Existing ±1% target tolerance retained.
- Bulk upload validation warnings added for unsupported, empty/oversized files, batches above 100 MB and file-count limits.
- Width/Height labels show the selected unit; measurement dropdown width adjusted.
- PNG lossless guidance added: quality settings do not reduce PNG bytes; dimensions may change when approaching a target.
- Prerender handoff on tool routes and mobile cookie-panel scroll-space handling adjusted; homepage tool icons load eagerly.
- No intentional redesign, palette, layout structure, navigation, logo or asset changes.

CI success and a READY deployment do **not** establish manual browser QA or real-device target-size accuracy. Direct public-site browser verification has not been completed in this checkpoint; a tool-side fetch limitation prevented a reliable end-to-end page session.

### Gemini audit evidence register

The owner previously supplied Gemini audit material, including two functional QA PDFs named `Continue.pdf` and `Allow.pdf`, plus a 31-page SEO audit report (reported date: 2026-12-10). The exact source PDFs were not available for a fresh page-by-page re-read during this documentation update. Therefore the findings below are recorded as prior audit-reported evidence, not independently revalidated current-production failures.

**Functional QA report — `Continue.pdf` (reported 2026-12-13):**
- 67 tests reported: 50 PASS, 17 FAIL, 0 BLOCKED.
- Reported problem areas include target-size accuracy and processing time for JPEG/WebP, Bulk Resize output-dimension anomalies (600 px request reportedly yielding dimensions 7–9× larger), and Cropper / tool interaction checks.
- Treat each original FAIL as a regression-test candidate. Do not carry its FAIL status forward as a confirmed current-production defect without rerunning it on the current production release.

**UI/cookie report — `Allow.pdf` (reported 2026-12-13):**
- Cookie Policy / consent panel reportedly obstructed the mobile Select Image control and caused layout shift/FOUC symptoms.
- Related checks include cookie-panel scroll/reachability and visual stability on mobile.
- December 15 release includes a mobile cookie-panel scroll-space adjustment. This is implemented, awaiting the same viewport/browser reproduction test; do not mark the Gemini finding PASS yet.

**SEO audit — 31-page report (reported 2026-12-10):**
- Keep the report as a separate SEO evidence source. Its individual issue list, URLs, severity and recommendations must be transcribed from the original PDF before any SEO action is selected.
- Do not infer or fabricate its findings from older Semrush/GSC/Bing snapshots. Owner has stated GSC and Bing provider data can be unreliable; independently verify every proposed issue against live pages, source, or a reproducible test.

### Reconciled priority order

1. **P0 — Re-run Gemini functional FAIL cases on current production.** Capture exact file, source dimensions/bytes, settings, output dimensions/bytes, duration, browser/device and screenshot/video evidence. Status starts as NOT RETESTED.
2. **P0 — Re-run mobile cookie/Select Image reproduction** after consent panel open/closed, including scroll reachability and CLS/FOUC observation. Status starts as NOT RETESTED.
3. **P0 — Complete all-six-tool production smoke test:** Compressor, Resizer, Cropper, Converter, Bulk Image Resizer and Image to PDF; verify actual downloads and output integrity.
4. **P1 — Desktop/mobile visual parity** against the approved design. Design remains locked; fix only demonstrated regressions.
5. **P2 — Transcribe and evidence-check the 31-page SEO audit** before choosing SEO work. No broad SEO edits or paid credits.
6. **P3 — Search/index monitoring** after provider recrawl; treat GSC/Bing as diagnostic only.
7. **P4 — AdSense readiness** remains later, not a current implementation task.

### Current status snapshot — 2026-12-15

| Area | Status |
|---|---|
| Production deployment | READY — `59f0ce2`, alias `photosize.vercel.app` |
| CI #1164 | Passed — 10 checks reported |
| December 15 target-size solver changes | Deployed; real-device accuracy/time NOT RETESTED |
| Bulk warnings / units / PNG guidance | Deployed; manual behavior NOT RETESTED |
| Cookie panel mobile adjustment | Deployed; Gemini reproduction NOT RETESTED |
| Gemini functional audit | 50/67 historical PASS; 17 historical FAIL; current release NOT RETESTED |
| Gemini SEO audit | 31-page source report; detailed issue transcription pending |
| Six-tool manual production QA | OPEN |
| Desktop/mobile visual parity | OPEN |
| GSC/Bing recrawl | Pending; provider data diagnostic only |
| Design / production code | Locked; no further change authorized by this documentation update |

### Next exact action

Use Gemini's connected browser session to rerun the 17 historical FAIL cases and cookie-panel reproduction on `https://photosize.vercel.app`. Do not modify application code, merge, or deploy as part of this audit pass. Log each result as PASS, FAIL, BLOCKED or NOT TESTED with evidence; only confirmed current-release failures become engineering tasks.
