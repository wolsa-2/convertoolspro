# PhotoSize — Current Execution Roadmap

**Last reviewed:** 2026-12-08 (CI #1076 + current PR/branch refresh)  
**Repository:** `wolsa-2/convertoolspro`  
**Live website:** https://photosize.vercel.app/  
**Working branch:** `photosize/perf-blog-metadata-split-dec08`  
**Roadmap status:** Current; supersedes the previous long-form roadmap and its stale checkpoints.

## 1. Current source of truth

- **Production app commit:** `f067be21776127fc12cdd91e4b9f96d423752728` (`f067be2`).
- **Production deployment:** `dpl_Fj4pJ5K1Dk3A6vGeAYLTMUCCDYae` — Vercel state `READY`; alias `photosize.vercel.app`.
- **Application-code baseline before this roadmap cleanup:** `c18c84a538cd41d71924140f5278a94a62061eab` (`c18c84a`). This cleanup changes documentation only.
- **PR #34:** OPEN, DRAFT, UNMERGED; latest head `c5a753aded75a8c6dc2f0df2021f7731a00beb20` (`c5a753a`). Preview deployment for this head is READY (`dpl_DxEiQjKrSQM6fSaWCFyiwdLu4ffh`). No merge or production release is authorized.
- **CI on deployed app commit:** run `48109502368` — passed.
- **Latest completed CI:** run `48118887081` (#1072) on `7be5c29` — passed, including dependency audit, TypeScript, production build, browser smoke tests and mobile Lighthouse. This is a PR-branch CI result, not a production deployment.
- **Sitemap:** production build reported 17 URLs. Homepage and all six tool routes were confirmed to respond; this is route-delivery evidence, not proof that each tool's interactive workflow works.
- **Production design:** approved visual baseline is locked. Do not change layout, colours, cards, typography, spacing, navigation, logo or image assets unless the owner explicitly asks.

This document is the active execution plan. Older roadmap checkpoints and `docs/SEO_UNIFIED_ARCHITECTURE.md` are historical records, not additional work queues. Do not resume old branches, phases, preview URLs or tasks merely because they appear in historical documentation.

## 2. Scope

Work only on:
1. **SEO:** crawlability, indexability, Search Console/Bing evidence, metadata, canonicals, sitemap, internal links and useful search-intent content.
2. **SXO:** reliable image/PDF workflows, mobile usability, accessibility and performance.

Out of scope: GEO, AEO, AIO, AI-visibility tracking, speculative schema, redesigns, new tools/pages without evidence, paid APIs/subscriptions without approval, and generic score-chasing.

**Data reliability rule (owner instruction, 2026-12-08):** The owner has explicitly reported that Google Search Console and Bing Webmaster are not returning dependable data for this site. Treat their clicks, impressions, CTR, average position, query/page rows, sitemap URL counts and download timestamps as unverified diagnostic signals only—not as ground truth or a basis for SEO decisions. Cross-check any material claim against direct site responses, repository state, deployment evidence and reproducible tests. If the provider data conflicts with those sources or coverage is partial, record the discrepancy and do not make changes based on it alone.

## 3. Completed and verified — do not repeat without a regression

- Typed page registry and route/metadata validation architecture are implemented on the current code line.
- Prerendered SEO metadata/content architecture and route handling have been implemented and previously checked.
- The recent performance split defers long tool SEO content instead of placing it in the initial app entry.
- Main JS bundle changed from **260.16 KB raw / 78.34 KB gzip** to **245.55 KB raw / 73.87 KB gzip**. Deferred tool-content chunk: **16.81 KB raw / 5.96 KB gzip**.
- Production deployment `f067be2` is READY and the canonical production alias is active.
- Homepage and all six production tool routes return successfully.
- CI run `48109502368` passed on the deployed app commit.
- CI run `48118887081` (#1072) passed on PR branch commit `7be5c29`.
- No CSS/SCSS or image assets were changed in the performance-split release.

Do not rerun these checks without a code change, failure, regression signal or specific reason.

## 4. Open work — current priorities

### P0 — Functional QA: automated acceptance passed; live-runtime confirmation open

**Why:** live routes and CI smoke tests do not establish that every user workflow completes correctly.

**New evidence (2026-12-08):** GitHub Actions run `48112175759` on documentation-only commit `c18c84a` completed successfully. Its Playwright command ran the full configured suite: **42 tests passed (18.3s)**. The application code under test is the same deployed app baseline `f067be2`; this documentation commit did not change application code. The suite includes browser tests for all six tools: compressor PNG→WebP download, resizer output download, cropper output download, converter WebP download, bulk resizer ZIP download, and JPG→PDF output validation. It also tests mobile cropper touch-drag plus download and 360px overflow on homepage and all six tool routes.

**Interpretation:** automated browser workflow coverage passed against the CI-built application. This is strong functional evidence for the deployed code, but it is not a manual test against the live production runtime. Keep that distinction explicit.

Test each existing tool on the live site or a matching Preview when browser access is available:

1. Image Compressor
2. Image Resizer
3. Image Cropper
4. Image Converter
5. Bulk Image Resizer
6. Image to PDF

For each tool, verify: file selection, input validation, processing, success/error handling, output correctness and download. Include representative valid and invalid inputs. For Cropper and Bulk Resizer, specifically verify drag/touch interaction and multi-file behaviour.

**Acceptance:** automated suite passes (confirmed above); additionally record live-runtime confirmation when a browser session is available. Any failure needs a reproducible test case. Do not claim live production testing based only on CI.

### P1 — Confirm visual and responsive parity

Compare the current production experience against the owner's approved design on desktop and mobile. Check homepage, all six tools, Blog and a representative article.

**Partial mobile evidence (2026-12-08):** downloaded the Lighthouse artifact from CI run `48112175759` and inspected its 17 mobile reports and captured screenshots. The reports cover the homepage, Blog, all six tools, four articles and four legal/information pages. Mobile Lighthouse category scores were **96–99 Performance** and **100 Accessibility, Best Practices and SEO** across all 17 routes; the viewport audit passed on each. Emulation was 412 × 823 using an Android 11 / Moto G Power profile. This is CI-built preview evidence, not a live-production or desktop review, and Lighthouse scores do not establish visual parity with the owner's approved reference.

**Screenshot observation:** the first-visit cookie consent panel is visible over the lower portion of the homepage and tool screenshots, obscuring some content beneath it until a consent choice is made. This is recorded for review only; no change is authorized or justified until the post-consent state is checked and the panel is compared with the approved design.

**Latest CI evidence (2026-12-08):** run `48118887081` (#1072) completed successfully. Its Lighthouse artifact `16194971970` contains 17 mobile reports. Performance scores: homepage 99; Blog 96; six tool routes 97–98; four articles 96–97; About/Contact/Privacy/Terms/Disclaimer 98. Accessibility, Best Practices and SEO each scored 100 on all 17 reports; viewport audit passed all 17. These are Lighthouse scores from CI's locally built preview, not live-production measurements or proof of visual parity.\n\n**Still blocked:** connected browser access has no originating browser context, so live desktop screenshots and a direct comparison with the approved design reference are not currently available. Do not claim P1 complete.

**Acceptance:** no unintended visual regression, clipped controls, horizontal overflow or blocked tool actions. If screenshot/browser access is unavailable, record the limitation; do not infer a pass. No redesign is part of this task.

### P2 — Search/indexing monitoring using real data

- Monitor Google Search Console sitemap processing, Page Indexing, query/page clicks, impressions, CTR and position.
- Monitor Bing Webmaster data when the reporting period is complete.
- Avoid repeated URL Inspection requests; use them only to diagnose a specific important URL when quota permits.
- **Provider-reported snapshot only (not trusted as verified performance; owner flags both providers as unreliable):** Google Search Console returned **4 clicks, 9 impressions, CTR 44.44%, average position 17.56** for 2026-11-09 to 2026-12-07. All 9 recorded impressions and all 4 clicks are attributed to the homepage in the returned top-page data; 2 clicks were desktop and 2 mobile. Country records include 4 impressions from India and 4 from the USA, with 4 clicks attributed to India. Query-level volume remains extremely sparse (one returned query record), so CTR and position are not stable decision signals.
- **Bing provider response only (not trusted as verified performance):** **0 clicks, 9 impressions**, but only **7 of 29 days** are available (2026-11-30 to 2026-12-06; latest available date 2026-12-06). Coverage is partial, so no period-over-period conclusion is valid. Bing's top page records include three blog URLs with 1–2 impressions each and no clicks; query/page rows are non-exhaustive and updated weekly.
- **Provider sitemap status (2026-12-08; unverified):** Google still lists `https://photosize.vercel.app/sitemap.xml`, last submitted 2026-12-03 and last downloaded 2026-12-07, with 0 errors and 0 warnings; Google reports 17 submitted URLs. Bing lists the same sitemap with status `success`, last submitted 2026-12-07 but last downloaded 2026-11-29; Bing reports 35 URLs found. Treat the 17-vs-35 difference as an unresolved freshness/scope discrepancy, not proof of a sitemap defect: the engines' download dates differ, and the Bing response does not provide error/warning counts. Verify the currently served sitemap and allow Bing to recrawl before changing sitemap code or resubmitting.
- **Repository-source cross-check (2026-12-08):** fetched `public/sitemap.xml` and `public/robots.txt` from the exact production app commit `f067be21776127fc12cdd91e4b9f96d423752728`. The committed sitemap contains exactly **17 canonical `https://photosize.vercel.app/` URLs** (homepage, Blog, four articles, six tools and five informational/legal pages), all with `lastmod` set to `2026-12-02`. The committed robots file allows crawling and points to `https://photosize.vercel.app/sitemap.xml`. The sitemap and robots file blob SHAs match the current working branch, so these files have not changed since the deployed app baseline. **Limitation:** this verifies repository content at the production commit, not the bytes currently served by Vercel. Direct production fetch was inaccessible, and Firecrawl could not run because the connected account had insufficient credits. Therefore the live 17-URL response remains unverified; do not claim this resolves Bing's 35-URL report or alter/resubmit the sitemap on this evidence alone.
- Semrush API units were exhausted at the last check. Do not buy units or a subscription. Use Semrush again only when connected data is available without additional cost.

**Acceptance:** report actual changes in indexed URLs and search performance only when independently corroborated. Treat GSC/Bing performance and sitemap reports as unreliable until reconciled with direct site and index evidence. Make page edits only when a specific URL/query opportunity or technical defect is supported by independent evidence. Current provider data is too small/partial and is explicitly flagged by the owner as unreliable; next P2 check remains verifying the live sitemap content and rechecking Bing after its sitemap download date advances.

### P3 — Evidence-led SEO/SXO fixes only

After P0–P2, prioritize only confirmed issues affecting search visibility or visitor task completion. Improve existing pages before considering new pages. Verify factual claims against the actual tool implementation and trustworthy primary sources.

For every proposed fix, record:
- affected URL/tool;
- evidence and user/search problem;
- expected outcome;
- bounded implementation scope;
- objective acceptance test.

If evidence is weak or expected impact is marginal, defer the task.

## 5. Release and safety rules

- Preserve the approved production design and all working functionality.
- Make focused changes on the working branch; do not work from the stale default `main` branch without first reconciling its history.
- Run relevant tests and CI; inspect Preview before any release.
- Clearly separate route checks, automated smoke tests, manual functional QA and visual QA. Never report one as proof of another.
- Do not merge PR #34, change aliases or deploy another production release without a separate explicit approval.
- No new recurring costs, paid APIs, or subscriptions without approval.
- Do not repeat completed work or add tasks just to make the roadmap longer.

## 6. Next exact action

**P0 automated QA is passed:** 42 Playwright tests passed on the CI-built app corresponding to deployed code `f067be2`, including all six tools and mobile cropper touch interaction. **P1 is partially evidenced, not complete:** latest run #1072 inspected all 17 CI mobile Lighthouse reports (Performance 96–99; Accessibility, Best Practices and SEO 100; viewport audit passed), and screenshots were captured for review. Desktop parity and direct comparison with the approved design remain blocked because the connected browser extension has no originating browser context; Firecrawl also remains unavailable due insufficient credits. **P2 provider snapshot (2026-12-08; owner flags both data sources as unreliable):** GSC returned 4 clicks / 9 impressions / CTR 44.44% / average position 17.56 for 2026-11-09 to 2026-12-07; Bing returned 0 clicks / 9 impressions with partial 7/29-day coverage (latest available 2026-12-06). Do not treat these as confirmed traffic or ranking results. Google sitemap last downloaded 2026-12-07 (17 URLs, 0 errors/warnings); Bing last downloaded 2026-11-29 (35 URLs reported). No SEO edits or sitemap resubmission are justified yet. Next P2 action: verify the currently served sitemap and recheck Bing after its download date advances. Keep the live design unchanged.

## 7. Latest CI refresh (2026-12-08)\n\n- Workflow run `48118887081` (#1072), head commit `7be5c29a06e64060402662309a7992f2231ca4fd`: **completed successfully**.\n- Dependency security audit, TypeScript check, production build, browser smoke tests and mobile Lighthouse audit all passed.\n- Lighthouse artifact `16194971970`: 17 mobile route reports; Performance 96–99, Accessibility 100, Best Practices 100, SEO 100; viewport audit passed on all 17.\n- Current Vercel Preview deployment for latest branch head `a8bebcd` is READY: `dpl_7V14QPdTq3beQWmcoMtHStgMAaRa`. Preview URL: https://photosize-apzrqbd7h-wolsa-2s-projects.vercel.app. The prior CI/Lighthouse evidence remains from run #1072 on `7be5c29`; no new GitHub Actions run was returned for the docs-only head `a8bebcd`. Browser-context access is still unavailable, so visual inspection remains pending.\n- No production deployment, merge, app-code change, design change, sitemap edit or sitemap resubmission occurred. PR #34 remains OPEN / DRAFT / UNMERGED.\n\n## 8. Progress record

| Item | Current status |
|---|---|
| Production | Live; `f067be2`; deployment READY |
| App-code baseline | Production app `f067be2`; PR head `a8bebcd` (latest docs-only update; latest app/CI evidence `7be5c29`) |
| Latest completed CI | `48118887081` (#1072) on `7be5c29` — passed |
| PR #34 | Open / Draft / Unmerged |
| Homepage + six tool routes | Route delivery confirmed |
| Six interactive workflows | CI Playwright suite: all six passed; live production runtime not manually verified |
| Mobile Lighthouse evidence | Latest run #1072: 17 CI preview routes; Performance 96–99, Accessibility/Best Practices/SEO 100; viewport audit passed |
| Search provider data (2026-12-08) | GSC/Bing outputs are explicitly flagged by owner as unreliable; retain only as unverified diagnostics |
| Sitemap status (checked 2026-12-08) | Google: 17 URLs, 0 errors/warnings, downloaded 2026-12-07; Bing: 35 URLs, last downloaded 2026-11-29; discrepancy pending recrawl |
| Desktop/mobile visual parity | Partial mobile evidence only; desktop and approved-reference comparison still pending |
| Next task | P2 — verify live sitemap contents and recheck Bing after next download; P1 desktop review remains blocked by browser context |


## 9. Latest CI and branch refresh (2026-12-08, run #1076)

- GitHub Actions run `48123954093` (#1076) on branch `photosize/perf-blog-metadata-split-dec08`, commit `c5a753aded75a8c6dc2f0df2021f7731a00beb20`: **completed successfully**.
- All workflow steps passed: dependency security audit, TypeScript check, production build, image/PDF/QR browser smoke tests, and mobile Lighthouse audit.
- Lighthouse artifact `16197840666` contains **17 mobile route reports** (homepage, Blog, six tools, four articles and five information/legal pages). Scores across the 17 reports: **Performance 96–99** (median 97; average 97.5), **Accessibility 100**, **Best Practices 100**, and **SEO 100**. The 17 reports cover the 17 tested routes; do not interpret Lighthouse SEO scores as proof of search-engine indexing.
- Lighthouse report details identify optimization opportunities concentrated on Blog/article routes: image delivery and responsive sizing, LCP image prioritization, and unused JavaScript. These are audit suggestions, not yet confirmed production defects. No code change is authorized from these scores alone.
- The CI Lighthouse target was the locally built app at `localhost:4173`; this is **not** a live-production performance measurement or visual-parity check.
- Current branch head and PR #34 head are `c5a753a`; PR #34 remains **OPEN / DRAFT / UNMERGED**. Its base branch is `7dc48638e9ab05c3c340f8258375f11fe4a748c9`, which is behind the production app commit `f067be2`; compare PR changes against the production app baseline before interpreting the PR's displayed aggregate diff.
- Production remains on app commit `f067be2` and deployment `dpl_Fj4pJ5K1Dk3A6vGeAYLTMUCCDYae`. No merge, production deploy, app-code change or design change occurred in this refresh.
- Owner instruction remains in force: GSC and Bing reports are unreliable for this site. Treat provider data as unverified diagnostics only; do not use it alone to change sitemap, page content or SEO implementation.
- **Next:** preserve the approved design; obtain a real browser session or owner screenshots for visual comparison. Keep direct live sitemap verification pending until a reliable fetch path is available. Do not buy Firecrawl credits or other paid access.
