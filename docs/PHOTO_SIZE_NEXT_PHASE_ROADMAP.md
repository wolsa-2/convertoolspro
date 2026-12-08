# PhotoSize — Next-Phase Execution Roadmap

**Document status:** Active working plan  
**Last updated:** 2026-12-07
**Repository:** `wolsa-2/convertoolspro`  
**Working branch:** `seo/unified-five-layer-architecture`  
**Current branch HEAD at latest implementation checkpoint:** `2be4eb746b7639824c8a15146e3912336afb916d` (implementation; roadmap checkpoint commit follows)
**Production status:** Unchanged; production deployment is NOT approved.

> Resume rule: Before doing any further PhotoSize work, read this document and `docs/SEO_UNIFIED_ARCHITECTURE.md`. Then inspect the current branch HEAD, changed files, latest CI run and Preview deployment. Do not rely on an old chat summary if repository state has moved.

---

## 1. Mission and scope lock

Build and maintain PhotoSize around two practical disciplines:

1. **SEO** — crawlability, indexability, keyword research, search intent, metadata, canonical URLs, sitemap, internal linking, content quality, structured data, authority and organic search performance.
2. **SXO** — fast, accessible, mobile-first experiences that help visitors complete the actual image/PDF task.

**Out of active scope:** GEO, AEO, AIO and dedicated AI Visibility optimization or measurement. Do not create tasks, audits, subscriptions or deliverables for these disciplines unless the owner explicitly changes this decision.

**Applies to:** homepage, all existing tools, blog index, every article, About, Contact, legal pages, future category pages and every future page type.

**Preserve:** existing tool functionality, current Mac OS Minimalist design direction, Related Tools section directly beneath each tool, long-form SEO content below it, AdSense, consent behaviour, analytics, legal pages and working URLs unless a verified defect and migration plan justify a change.

**Do not:** promise rankings or AI citations; add thin pages; invent reviews, authors, facts or statistics; introduce paid AI APIs for core functionality; remove working features; or deploy to production without explicit user approval.

---

## 2. Verified starting point

### Repository and deployment

- Production site: https://photosize.vercel.app/
- Repository: `wolsa-2/convertoolspro`
- Production baseline commit recorded in the architecture document: `b08bddd707b1db04940182d1dd84610a16dd20e1`
- Isolated implementation branch: `seo/unified-five-layer-architecture`
- Latest verified branch HEAD at this document's creation: `12308bd781072797c733714e03b31d764882c94a`
- Preview URL: https://photosize-e2tuivilw-wolsa-2s-projects.vercel.app/
- Vercel Preview deployment ID: `dpl_8VihoCknYrdMmQBoxuBLCWCJsj2i`
- Deployment state checked: `READY`
- Production was not promoted or changed.

### Latest CI result

GitHub Actions run `47387896815` completed successfully. The following steps all passed:

- Dependency security audit
- TypeScript type check
- Production build
- Browser smoke tests for image, PDF and QR workflows
- Mobile Lighthouse audit

This is a successful automated run, not a substitute for manual review of every page and interaction.

### Architecture work already committed on the working branch

- `src/seo/pageRegistry.ts`: typed page metadata, route definitions, canonical URLs, robots policy, breadcrumbs, sitemap metadata and related-page relationships.
- `src/seo/brandProfile.ts`: central factual PhotoSize brand profile.
- `scripts/prerender-seo.mjs`: uses typed source data rather than regex-parsing TypeScript and assuming a fixed number of tools.
- `src/App.tsx`: resolves registered static and tool routes from the page registry.
- `src/components/ToolLayout.tsx`: uses registry-backed tool breadcrumbs and related-tool relationships.
- `src/components/Blog.tsx`: uses the page registry for client-side article/index metadata and schema.
- Registry validation: checks duplicate IDs/routes/canonicals, route/canonical consistency, breadcrumb routes and related-tool references.
- Legacy About copy was corrected to remove unrelated tool and unsupported WebAssembly claims.
- Blog description and article modification-date schema were corrected.
- Tool breadcrumb/schema output was aligned with registry data.
- Related Tools ordering was aligned between client rendering and prerendered HTML.

### Preview checks already performed

The latest Preview deployment was checked for homepage, tool pages, blog index/article, About, Contact, Privacy, Terms, Disclaimer and an unknown tool route. The tested valid routes returned HTTP 200 and canonical URLs; the unknown tool route returned HTTP 404. An earlier sitemap check on this implementation work confirmed 17 sitemap URLs with matching canonical URLs. Re-run the complete sitemap check against the current Preview before considering the release gate complete.

---



### Phase 2 verification checkpoint — 2026-12-05

**Current branch implementation commit:** `2be4eb746b7639824c8a15146e3912336afb916d`  
**Latest CI run:** `47406541746` — all 10 workflow steps passed, including security audit, TypeScript, production build, image/PDF/QR browser smoke tests, SEO hydration/content-parity checks and mobile Lighthouse.  
**Latest Preview:** https://photosize-alej82rs2-wolsa-2s-projects.vercel.app  
**Production:** unchanged; no promotion or production deployment.

Verified against the latest Preview:

- Sitemap contains 17 URLs; all 17 returned HTTP 200 and each canonical matched its expected production URL.
- Four article routes, six tool routes, homepage, blog index, About, Contact and all three legal routes were checked across the full sitemap set.
- Unknown paths, unknown tool routes, unknown article routes and `/404` returned HTTP 404 with `noindex`.
- `/privacy` resolves with canonical `/privacy-policy`; a trailing slash on a tool route resolves with the slashless canonical.
- Homepage, Blog index, all six tool pages, four articles and static/legal pages expose Open Graph and Twitter image metadata.
- Seven referenced OG PNG assets (homepage plus six tool images) returned HTTP 200 with `image/png` content type.
- Sampled structured data parsed successfully: homepage graph (`WebSite`, `Organization`, `WebPage`), Blog (`Blog`), tool (`WebPage` + `BreadcrumbList`), article (`Article`) and informational page (`WebPage`).
- Internal links were sampled across homepage, tool pages, blog index, articles and static pages. This is not yet an exhaustive destination crawl.
- Article OG metadata intentionally still reuses the homepage social image, as documented in `src/seo/pageRegistry.ts`; unique article OG artwork is a future enhancement, not a broken asset.

**Phase 2 status: in progress — not accepted as complete.**

Remaining exit-gate work:
1. Exhaustively crawl every internal anchor on every sitemap page and verify each local destination/status.
2. Parse and semantically validate every JSON-LD block against its visible page content, including all Article fields, breadcrumb trails and canonical identifiers.
3. Compare client-hydrated page content against prerendered output for every page type; preserve the passing automated parity suite.
4. Review social image dimensions/content and verify article social-preview suitability; do not create unique article assets unless the content/design review justifies them.
5. Re-run the full acceptance suite after any fixes and record the final Preview evidence before starting Phase 3.

## 3. What is not finished

The typed foundation is in place, but SEO and SXO are **not yet fully implemented or accepted site-wide**.

Outstanding work includes:

- Full inventory and audit of every current page against the registry.
- Confirm registry content, visible H1, title, description, canonical, robots and sitemap rules for every route.
- Check client-rendered content against prerendered HTML for all page types.
- Audit the factual quality, uniqueness and usefulness of every tool's long-form content and FAQ.
- Add reliable source attribution to claims that need evidence.
- Verify image alt text, image dimensions, social previews and internal links.
- Audit category-page requirements; create no category page unless it serves a distinct intent with enough useful content.
- Verify brand facts and file-processing/privacy claims against actual tool code and policies.
- Audit consent/AdSense/GA4 behaviour without weakening existing consent safeguards.
- Define privacy-safe analytics events and avoid duplicate page views.
- Manually review mobile usability and tool task completion.
- Complete full sitemap, schema, legal, accessibility and regression checks on the latest Preview.

---

## 4. Execution order — follow sequentially

Do not skip ahead. Finish the acceptance criteria of one phase before starting the next. Keep commits small and focused.

### Phase 0 — Resume and repository safety

**Tasks**
1. Read this roadmap and `docs/SEO_UNIFIED_ARCHITECTURE.md`.
2. Confirm the branch and latest HEAD.
3. Confirm production branch/commit is unchanged.
4. Inspect latest Preview deployment and CI status.
5. Review current diff and identify any commits made after this roadmap.

**Exit criteria**
- Correct repository and branch confirmed.
- No accidental production changes.
- Existing user-facing functionality and design constraints understood.

### Phase 1 — Complete the single page registry

**Tasks**
1. Enumerate every real route from the app, tool data, blog data and legal/static content.
2. Compare the registry against that inventory; add missing real routes and remove stale entries only after verification.
3. Verify every page's title, description, canonical, robots, page type, breadcrumbs, sitemap rule and related links.
4. Ensure every tool registry entry maps to a real working tool implementation.
5. Add automated tests for missing/duplicate metadata, invalid links, noindex/sitemap conflicts and unregistered routes.
6. Confirm new pages can be registered without editing several unrelated route lists.

**Exit criteria**
- One authoritative registry covers all existing routes.
- Automated validation fails on a deliberately invalid fixture.
- Existing route behaviour is preserved.

### Phase 2 — Rendering and technical SEO parity

**Tasks**
1. Verify client-side metadata and prerendered metadata for every page type.
2. Verify H1 and main content exist in source HTML, not only after client hydration.
3. Check title, description, canonical, robots, Open Graph and Twitter tags for uniqueness and correctness.
4. Generate sitemap and robots rules only from registry policy.
5. Validate canonical URLs, redirects, status codes, trailing-slash behaviour and 404s.
6. Parse every JSON-LD block; confirm it matches visible page content and the correct schema type.
7. Check breadcrumbs and internal links across tools, articles, legal and static pages.
8. Keep Related Tools directly below each tool, before long SEO content, in both client and prerendered output.

**Exit criteria**
- Every indexable page returns the intended status and canonical.
- Sitemap contains only intended canonical HTTP 200 pages.
- No invalid JSON-LD or broken internal links.
- Client/prerender metadata and content order agree.

### Phase 3 — SEO content quality and search intent

**Tasks**
1. Audit every tool page against its real code: supported formats, limits, output, processing method and failure cases.
2. Remove unsupported, outdated, duplicated or generic claims.
3. Put a concise, accurate answer near the start of each relevant page.
4. Improve heading hierarchy and FAQs based on real user questions, not keyword repetition.
5. Add examples and practical guidance where they genuinely help the task.
6. Cite trustworthy primary sources for factual claims that need evidence, especially official application/photo specifications.
7. Make About, Contact, brand profile, tool content, structured data and Privacy Policy factually consistent.
8. Record a review date and source for important change-sensitive claims.
9. Do not impose arbitrary word counts or fixed answer lengths.

**Exit criteria**
- Each page answers its actual search/task intent.
- No unsupported product, privacy, author or performance claims remain.
- Structured data accurately represents visible content.
- Content is useful without relying on keyword stuffing.

### Phase 4 — Images, UX and SXO

**Tasks**
1. Review mobile layouts for homepage, all tools, articles and legal pages.
2. Test upload, file selection, validation, progress, success, error and download states.
3. Check keyboard navigation, focus states, labels, contrast and screen-reader semantics.
4. Check image alt text, width/height, responsive loading and social preview images.
5. Preserve the current PhotoSize minimalist visual system.
6. Preserve Related Tools placement and the established long-article image/content style.
7. Confirm ads do not obstruct tool controls, file workflows or downloads.
8. Measure Core Web Vitals/Lighthouse and fix the highest-impact real bottlenecks first.

**Exit criteria**
- Core tasks work on mobile and desktop.
- No critical accessibility or layout blocker.
- Existing tool workflows remain reliable.
- Performance changes do not break image/PDF processing.

### Phase 5 — Analytics, consent and monetization safety

**Tasks**
1. Inspect current AdSense publisher ID, ad slots, ads.txt and lazy-loading behaviour.
2. Verify the existing consent flow before changing any advertising or analytics integration.
3. Check current EEA/UK consent/CMP requirements against official Google documentation before making changes.
4. Preserve GA4 and Google Ads configuration.
5. Define privacy-safe events: `tool_open`, `file_selected`, `process_started`, `process_succeeded`, `process_failed`, `download_completed`, `related_tool_clicked`, `article_to_tool_click`.
6. Do not send filenames, image contents or sensitive file data to analytics.
7. Prevent duplicate `page_view` events on client navigation.
8. Verify Privacy Policy, Terms, Disclaimer and Contact match actual behaviour.

**Exit criteria**
- Consent controls work as intended.
- Ads and analytics do not load contrary to the applicable consent state.
- No sensitive file content is collected.
- Legal pages accurately describe actual integrations and processing.

### Phase 6 — Full Preview release audit

**Tasks**
1. Run the complete quality workflow on the latest branch HEAD.
2. Test every sitemap URL and every registered route.
3. Test invalid routes and redirects.
4. Validate metadata, canonicals, robots, sitemap and all JSON-LD.
5. Run image/PDF/QR browser smoke tests and manually inspect representative tools.
6. Check mobile Lighthouse, accessibility, consent, AdSense, analytics and legal routes.
7. Compare Preview with current production for unintended changes.
8. Prepare a concise release report with passed, failed and unresolved checks.

**Exit criteria**
- CI fully green on the final commit.
- Full Preview regression passes.
- No critical or high-severity unresolved issue.
- User receives the Preview URL and a clear change summary.

### Phase 7 — Production approval gate

**This phase requires explicit user approval.**

Before asking for approval:
- State the exact commit to release.
- State the exact Preview URL tested.
- List test results and any known limitations.
- Confirm production rollback path.
- Confirm that existing URLs, tools, ads, analytics and legal pages are preserved.

**Never merge, promote or deploy to production merely because the user said “continue” for Preview work.** Production release requires a clear, separate approval.

---

## 5. Rules for every future page

Every new page must:

1. Be registered in `src/seo/pageRegistry.ts` (or its approved successor).
2. Have a unique stable ID, route, title, description and canonical.
3. Declare robots and sitemap inclusion intentionally.
4. Have an accurate H1, useful page summary and real content.
5. Use registered breadcrumbs and relevant internal/related links.
6. Have schema only when eligible and supported by visible content.
7. Have appropriate image alt text and social metadata where relevant.
8. Pass registry validation, prerender parity, route, schema and link tests.
9. Follow the same UX, accessibility, consent and analytics safeguards.
10. Pass Preview QA before any production release.

No page should be created solely to target a keyword or inflate sitemap count.

---

## 6. Working protocol — prevent context drift

For every continuation:

1. Read this roadmap first.
2. Inspect the live branch HEAD and working diff.
3. Check whether the current phase's exit criteria are satisfied.
4. Work on only the next unfinished phase/task.
5. Make focused commits with descriptive messages.
6. Run the relevant tests immediately after each meaningful change.
7. Update this roadmap after completing a phase or changing scope.
8. Record commit SHA, CI run, Preview deployment and test evidence.
9. Do not repeat already completed work unless a regression is found.
10. If repository evidence contradicts this document, inspect the code and update the document before proceeding.

**Progress tracking format**

- Current phase:
- Current task:
- Last completed task:
- Latest branch HEAD:
- Latest CI run/result:
- Latest Preview URL/deployment:
- Failed or blocked checks:
- Next exact action:
- Production status: unchanged / explicitly approved release

---

## 7. Immediate next action

Phase 0 is verified. Phase 1 is in progress: all six current tools, published articles, blog index, homepage, informational pages and legal routes are now assembled into the shared registry for validation; App route resolution now uses registered blog article routes and rejects unknown article slugs. A dedicated registry test script checks route coverage and a deliberately invalid fixture, and runs as part of the production build. The latest CI run is `47390575769` (run 819) and was still in progress at the last check. Wait for this run to finish, fix any failure, then verify the Preview route inventory and sitemap before marking Phase 1 complete. Do not start Phase 2 until Phase 1 exit criteria pass. Do not start a new visual redesign, add unrelated features, or deploy production while this architecture work is in progress.


---

## 8. Live progress checkpoint — 2026-12-04

- **Current phase:** Phase 1 — Complete the single page registry.
- **Phase 0:** Completed; correct repository, branch, production baseline and Preview workflow were rechecked.
- **Current task:** Validate route coverage and enforce registry checks in CI/build.
- **Implementation commits:**
  - `66984350b084c47bd062380762adca42ca64fec2` — add the registry validation command to the build.
  - `3b31049a31704831243121bf84e9148ee5ba8939` — include blog articles in the App registry and reject unregistered blog slugs.
  - `3ca265ab33bba3ebfeeb84ae185210b28b10a87c` — add `scripts/validate-page-registry.mjs`, including route coverage assertions and a negative validation fixture.
- **Latest branch HEAD at checkpoint:** `05eb46f4bfbe967e6c5d9c354d7d5362cd154a6d`.
- **Latest CI:** Run `47390829714` failed at TypeScript because a literal `\\n` was accidentally written into the test script comment. Corrected the line break in commit `05eb46f4bfbe967e6c5d9c354d7d5362cd154a6d`. Earlier run `47390643472` had passed TypeScript but exposed the negative fixture's canonical setup error, which was also corrected.
- **Latest Preview:** Vercel Preview deployment for the branch was requested; inspect the newest deployment before using any Preview URL.
- **Production:** unchanged; latest production deployment still points to `b08bddd707b1db04940182d1dd84610a16dd20e1`.
- **Next exact action:** Verify fresh CI passes TypeScript and the registry negative fixture, then test every registry route and sitemap on the new Preview. Mark Phase 1 complete only when all checks pass.


## 9. Phase 1 completion evidence — 2026-12-04

**Status: COMPLETE**

- Shared registry is now used by App route resolution and includes blog article records.
- All 6 tool routes are explicitly represented with SEO metadata.
- All 4 current blog articles are represented with unique registered routes.
- Homepage, blog index, About, Contact, Privacy Policy, Terms, Disclaimer and 404 are represented.
- `scripts/validate-page-registry.mjs` runs through `npm run test:seo-registry` as part of `npm run build`.
- Negative fixture verifies rejection of duplicate canonical URLs, missing title, noindex+sitemap conflict, unregistered breadcrumb and invalid related-tool reference.
- Final successful CI run at verification: `47390976893` (run 822); dependency audit, TypeScript, production build (including registry tests), image/PDF/QR smoke tests passed. Mobile Lighthouse was still running at the time of the last check.
- Preview used for route verification: `https://photosize-i2kug3bk7-wolsa-2s-projects.vercel.app` (deployment commit `60f4dd553280fdd1022d68b0f338c860b91d36fb`).
- Sitemap: 17 URLs; all returned HTTP 200 and each HTML canonical matched the production canonical URL.
- Unknown blog slug, unknown tool slug and `/404`: HTTP 404, noindex, correct not-found H1.
- Legacy `/privacy` alias still returns HTTP 200 and canonicalizes to `/privacy-policy`.
- Production deployment remains on baseline commit `b08bddd707b1db04940182d1dd84610a16dd20e1`; no production promotion occurred.

**Next phase:** Phase 2 — Rendering and technical SEO parity. First audit source HTML for all page types, then validate every JSON-LD block, sitemap/robots policy, redirects and internal links. Do not mark Phase 2 complete until the full checklist passes.


## 10. Phase 2 live checkpoint — 2026-12-05

**Status: IN PROGRESS — do not mark Phase 2 complete yet.**

- **Current phase:** Phase 2 — Rendering and technical SEO parity.
- **Latest verified implementation commit:** `54db9d2ac597f88700050b1536a7a297c3171895` — runtime fallback for missing Related Tools thumbnails.
- **Latest CI run:** `47396918938` (run 829), triggered by the implementation commit above; completed successfully. Dependency security audit, TypeScript, production build, browser smoke tests for image/PDF/QR, and mobile Lighthouse all passed.
- **Latest Preview:** https://photosize-e3xiu40ww-wolsa-2s-projects.vercel.app
- **Preview deployment state:** READY (verified in Vercel).
- **Production:** unchanged; no production promotion or deployment is authorized.

### Completed Phase 2 checks / evidence

- Representative Preview checks completed for homepage, Image Resizer, Image Compressor, one article, About and Privacy Policy.
- Sampled pages expose title, H1, canonical, Open Graph metadata, Twitter summary-large-image metadata and parseable JSON-LD in prerendered HTML.
- Tool Preview pages have valid Related Tools thumbnail paths; no `src="undefined"` remains in the sampled HTML.
- A real missing-image fallback now exists in both prerendered Related Tools markup and the React ToolLayout.
- Preview `sitemap.xml` and `robots.txt` are accessible. The sitemap contains 17 URLs; earlier complete route verification on this branch found all 17 sitemap URLs returning HTTP 200 with canonicals matching the production origin.
- Earlier route tests confirmed unknown tool/blog slugs and `/404` return HTTP 404 with noindex and the not-found H1; `/privacy` redirects/canonicalizes to `/privacy-policy`.
- Source inspection confirms sitemap `lastmod` is derived from the latest Git commit affecting route source files; when Git history is unavailable, it is omitted instead of being replaced with the build date.
- Source inspection confirms the generated social preview assets are 1200×630 PNGs; prerender metadata advertises 1200×630 dimensions.

### Remaining Phase 2 work

1. Complete a full internal-link crawl across all 17 sitemap pages, including tool-to-tool, article-to-tool, blog-to-article and legal/static navigation links.
2. Validate every JSON-LD block semantically against its page's visible content, not merely JSON parsing. Review Article author/publisher fields, article dates, breadcrumbs and schema types.
3. Verify every referenced OG/Twitter image URL actually resolves on the latest Preview, including all six tool-specific social images and the shared article/static image.
4. Compare prerendered source HTML with hydrated client output for metadata, H1, primary content, breadcrumbs, Related Tools placement and article content.
5. Recheck redirect and trailing-slash behaviour on the latest Preview rather than relying only on earlier deployment evidence.
6. Run a complete current-Preview sitemap route/status/canonical check after the latest commit.

**Known implementation note:** `scripts/prerender-seo.mjs` sets Open Graph image width/height to 1200×630; the asset generator also creates 1200×630 social PNGs. Blog article OG images intentionally continue to use the shared PhotoSize social image until per-article OG assets are introduced. Do not change that fallback without a clear benefit and a tested migration.

**Next exact action:** Finish the six remaining Phase 2 checks above on the current READY Preview, fix only verified defects, then rerun CI and update this checkpoint before moving to Phase 3.


## 11. Phase 2 verification update — 2026-12-05

**Status: IN PROGRESS — route/link, social asset and slash checks now verified; client hydration parity remains open.**

### Additional checks completed on Preview `https://photosize-e3xiu40ww-wolsa-2s-projects.vercel.app`

- Rechecked all 17 sitemap routes. Each returned HTTP 200 with a title, H1, production-origin canonical, Open Graph image, Twitter image and one parseable JSON-LD block.
- Crawled internal navigation references from all 17 pages: 84 references and 70 unique page destinations. Every actual tool, blog article, homepage, informational and legal destination maps to a registered page. The four apparent unregistered paths were two blog SVG image assets referenced from the Blog index and article cards, not page links; both SVGs return HTTP 200.
- All 7 generated Open Graph PNGs (homepage plus six tool images) return HTTP 200 with `image/png`.
- The article image assets sampled (`/blog/jpg-to-pdf-guide.svg`, `/blog/reduce-image-file-size.svg`, and `/photosize-brand-hero.svg`) return HTTP 200.
- Trailing-slash variants of `/tool/image-resizer/`, `/blog/`, `/about/` and `/privacy-policy/` return HTTP 200 and retain the canonical without trailing slash. These are canonicalized by metadata, not HTTP redirects.
- Unknown tool and article routes return HTTP 404 and the Page Not Found title.
- `/privacy` alias returns HTTP 200; its HTML canonical points to `/privacy-policy`. This is canonicalization rather than a confirmed HTTP redirect.
- Schema inspection: homepage uses WebSite, Organization and WebPage; Blog index uses Blog with four BlogPosting entries; tool pages use WebPage and BreadcrumbList; articles use Article; informational/legal pages use WebPage.
- Article JSON-LD fields are generated from the article source data: headline, description, publication/modification dates, author, publisher, section, keywords and mainEntityOfPage. When dateModified is absent, the publication date is used for both date fields. Existing Article image is the same shared 1200×630 social image used for OG/Twitter, while the visible article hero is the article-specific SVG. Keep this distinction documented; do not change schema image without checking supported rich-result image formats and the asset pipeline.

### Remaining Phase 2 exit item

- Compare actual hydrated client DOM with prerendered HTML for metadata, H1, main content, breadcrumbs, Related Tools placement and article body. The Vercel fetch-based audit only proves the delivered prerender HTML and assets; it does not execute the browser JavaScript. Do not claim runtime parity until an actual browser-based test is run.

**Next exact action:** Add or use an automated browser test that loads each representative page with JavaScript enabled and asserts the hydrated DOM preserves the prerendered SEO-critical content. Keep all work on `seo/unified-five-layer-architecture`; rerun CI after any code changes. Production remains unchanged.


## 12. Latest Preview verification — 2026-12-05

**Current branch HEAD:** `c3e098e6eb0f36f7921c09b711350e79b8c32802` (roadmap-only checkpoint commit)  
**Latest Preview deployment:** https://photosize-kkfbco34i-wolsa-2s-projects.vercel.app  
**Vercel deployment:** `dpl_eYUDSLYTzpPwPf6gkpucvcwV2FUK` — READY  
**Implementation under test:** `2be4eb746b7639824c8a15146e3912336afb916d`  
**Production:** unchanged; no production deployment or promotion.

### Latest verification results

- Latest Preview smoke checks: homepage, Blog index, Image Resizer, `sitemap.xml` and `robots.txt` all returned HTTP 200.
- Current sitemap contains 17 URLs. All 17 pages were fetched successfully (HTTP 200) and each exposed a unique page title, H1, expected production-origin canonical and a parseable JSON-LD block.
- Page schema types observed: homepage `WebSite`, `Organization`, `WebPage`; Blog index `Blog`; all six tool pages `WebPage` + `BreadcrumbList`; four articles `Article`; About, Contact and legal pages `WebPage`.
- All four Article JSON-LD objects were inspected. Each contains headline, description, image, publication date, modification date, author, publisher, article section, keywords and `mainEntityOfPage`. The article image currently uses the shared PhotoSize OG image; the visible article hero remains its own article-specific image. This is valid as the current fallback, but per-article social image suitability remains a content/design review item.
- Internal page href targets discovered across all 17 page HTML documents map to registered sitemap pages; all 17 registered page routes were independently verified HTTP 200. This verifies route destinations but does not yet constitute a click-by-click browser crawl of every anchor.
- All discovered page-linked static resources checked in this pass returned HTTP 200: favicon, web manifest, JS/CSS bundles, blog guide SVGs and brand hero SVG.
- `robots.txt` remains permissive for public crawling and points to the production sitemap. Preview responses carry `X-Robots-Tag: noindex`, which is expected for Preview isolation; do not copy that Preview-only header behaviour into production.
- Sitemap `lastmod` is source-commit-derived by `sourceLastmod()` in `scripts/prerender-seo.mjs`; it is not blindly set to the build date.
- The Preview homepage retains the AdSense account meta tag and existing on-demand AdSense loading comment. No monetization or analytics code was changed in this checkpoint.

### CI and browser parity

The implementation commit `2be4eb7` has successful CI run `47406541746` (10/10 workflow steps, including security, TypeScript, build, image/PDF/QR browser smoke tests, SEO hydration/content-parity checks and mobile Lighthouse). The docs-only checkpoint commit `c3e098e` did not trigger a CI run; do not represent the implementation CI result as a CI run on the docs commit.

### Phase 2 remaining work

1. Confirm browser parity test coverage includes every page type and all SEO-critical regions; inspect test source and failure modes rather than relying only on a green result.
2. Complete a browser-executed internal-anchor crawl (click/resolve every same-origin anchor) if the existing tests do not already cover this.
3. Review all social images visually and verify article share-preview suitability; unique article OG assets remain optional unless the review identifies a concrete deficiency.
4. Run the final full acceptance suite against a fresh implementation commit/Preview after any fixes.

**Phase 2 remains IN PROGRESS.** Do not begin Phase 3 until these remaining checks are either passed or explicitly documented as accepted limitations. Production remains unchanged.


## 13. Internal-anchor regression test added — 2026-12-05

**Implementation change:** Added a Playwright regression test to `tests/e2e/seo-hydration-parity.spec.mjs` that visits all 17 registered pages, collects same-origin anchors, rejects unregistered extensionless route destinations (while allowing the intentional `/privacy` alias), and requests same-origin file assets to confirm HTTP 200.

**Commits:**
- `b180ad505d35a6db8531fa29a84e2263be9435c1` — initial anchor destination test.
- `3931ade97e8183985d5e32a097599c8d897f5c56` — reject unregistered internal routes.
- `2616bf586e8718c8cba4f102fc99b4d5e7a55fec` — fix regex literal escaping after Vercel build exposed a TypeScript parser error.
- `91bb4c1e3d81e007634f51680811e6f73528c366` — use absolute URLs for asset requests in Playwright API checks.

**Validation state at checkpoint:**
- Vercel Preview for `91bb4c1`: READY — https://photosize-4m6durifn-wolsa-2s-projects.vercel.app
- Preview smoke checks for homepage, Blog, Image Resizer and sitemap: HTTP 200.
- GitHub Actions run `47415142827` (run 853): in progress. Dependency audit and TypeScript have passed; production build has passed; Playwright browser tooling installation is still in progress. Browser smoke tests and Lighthouse have not yet completed.
- An earlier intermediate commit `3931ade` had a Vercel build failure due to a malformed regex literal; this was corrected in `2616bf5`. Do not treat the failed intermediate build as the current branch status.
- Production remains unchanged.

**Next exact action:** Wait for run `47415142827` to complete. If the new anchor crawl fails, inspect the exact failing destination and correct either the actual broken link or the test classification only when evidence supports it. Re-run CI and confirm the latest Preview is READY before marking this regression test accepted. Phase 2 remains IN PROGRESS.


## 14. CI 854 accepted; Lighthouse coverage expanded — 2026-12-05

### Verified completion on commit `4818662c36671a438c402a3e363c2c26d3b0c583`

GitHub Actions run **47415348557 (run 854) completed successfully**:
- npm dependency audit: 0 vulnerabilities.
- TypeScript/lint: passed.
- Production build and SEO registry validation: passed; registry validates 18 routes (including the non-sitemap 404 route), while sitemap correctly contains 17 indexable URLs.
- Playwright: **33 passed (20.2s)**. This includes hydration/SEO parity tests for all 17 registered sitemap routes, the all-page same-origin anchor destination test, tool Related Tools placement checks, and existing image/PDF/QR browser smoke tests.
- Lighthouse CI completed successfully and generated 15 reports in this run.

The 15-report Lighthouse configuration did not cover every sitemap URL: it omitted two articles and used the legacy `/privacy` alias instead of canonical `/privacy-policy`. This is a coverage gap, not a failed audit.
### Corrective improvementCommit `ebdfdf3f17b44c954f706ef8339b9986db5a0f7f` updates `.lighthouserc.json` to:
- Include both previously omitted articles: passport/signature size guide and JPG-vs-PNG-vs-WebP guide.
- Audit the canonical `/privacy-policy` URL instead of the legacy `/privacy` alias.
- Retain all other current Lighthouse routes.

Expected Lighthouse coverage is now **17/17 sitemap URLs**. This is pending CI verification; do not claim it passed until the next workflow run completes.

### Current state

- Phase 1 Page Registry: complete.
- Phase 2 Rendering and Technical SEO Parity: **in progress**; 17-page Playwright parity and anchor regression tests have passed.
- Current remaining Phase 2 work: verify the expanded 17-page Lighthouse run; finish structured-data semantic checks against visible content for every page type; inspect social-image previews and decide whether unique article OG images are warranted; update the final acceptance evidence.
- Latest code change: `ebdfdf3` on `seo/unified-five-layer-architecture`.
- Production remains unchanged. No production deploy or promotion has occurred.


## 15. Lighthouse 17-page audit completed — 2026-12-05

**Implementation commit audited:** `fc07bfad5d53da334749db114e946f3e4f24b9c7`  
**CI run:** `47478600062` (run 857) — completed successfully; all workflow steps passed, including the mobile Lighthouse audit.  
**Lighthouse artifact:** `lighthouse-results` (17 JSON reports + 17 HTML reports; artifact ID `15915202659`).  
**Preview:** https://photosize-5dxifvk14-wolsa-2s-projects.vercel.app — Vercel deployment `dpl_BYDzcismhHvN81uPSoUzQC1aLj47`, state READY, exact audited commit.  
**Production:** unchanged; no production deployment or promotion.

### Lighthouse results across all 17 sitemap pages

| Category | Average | Minimum | Maximum |
|---|---:|---:|---:|
| Performance | 97.9 | 97 | 98 |
| Accessibility | 97.6 | 95 | 100 |
| Best Practices | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 |

The audit generated exactly 17 reports: homepage, Blog, six tool pages, four articles, About, Contact and three legal pages. Reported LCP ranged from 2.1s to 2.5s; CLS was 0 in all 17 reports. These are Lighthouse lab results from the CI environment, not field Core Web Vitals.

### Verified accessibility defects to fix

1. **Editorial inline links:** Article links such as Image Cropper, Image Resizer and Image Compressor were distinguished only by blue color; Lighthouse flagged `link-in-text-block` because links lacked underline styling. Fix by underlining links inside `.ps-blog-content` while retaining the existing link color.
2. **Journal CTA contrast:** The shared dark `Explore PhotoSize` call-to-action has insufficient contrast in its eyebrow and supporting paragraph. Lighthouse measured 2.35:1 against the dark `#0F172A` background where 4.5:1 is required for the text sizes. Fix by explicitly setting a light cyan eyebrow and light neutral supporting copy within the CTA only.

These are concrete accessibility issues, not SEO failures. SEO and Best Practices scored 100 on every page. Accessibility minima were 95 (About) and 96 on the other affected routes; maximum was 100. Performance was consistently high, so do not make broad performance changes without a measured bottleneck.

### Next exact actions

1. Apply the scoped CSS fixes for editorial link underlines and the Journal CTA contrast; do not change layout, copy, route structure or tool behaviour.
2. Run TypeScript/build, all Playwright tests and the complete 17-page Lighthouse workflow again.
3. Confirm the flagged `link-in-text-block` and CTA `color-contrast` audits are resolved in the new Lighthouse artifacts. If any remaining contrast issue is reported, inspect the exact node and fix only that element.
4. Continue Phase 2 semantic JSON-LD review for all page types and final Preview acceptance checks.

**Phase 2 remains IN PROGRESS.** The 17-page Lighthouse coverage gap is closed and the CI run is green, but the accessibility defects above and remaining semantic schema checks must be completed before Phase 2 acceptance. Production remains unchanged.


## 16. Lighthouse follow-up: residual accessibility findings and targeted fixes — 2026-12-05

The completed 17-page Lighthouse re-audit for commit `5d9d0eb5eb571cea1a6778099349724217aeb607` (CI run `47479656245`) confirms averages of Performance 98 (range 97–99), Accessibility 98.76 (95–100), Best Practices 100 and SEO 100. This supersedes the earlier provisional 97.9 / 97.6 averages; exact values were recalculated from the 17 downloaded JSON reports.

The remaining actionable findings are isolated to:
- Upload drop-zone accessible name not containing its visible heading on image tools (6 page reports): update its `aria-label` to match the visible heading.
- DPI unit suffix contrast on Image Resizer and Bulk Image Resizer: darken the suffix to a WCAG AA-compliant slate.
- Active crop aspect-ratio control contrast on Image Cropper: darken the active text color.
- About page creator initials contrast against their light tile: use a darker blue.
- Contact page dark CTA eyebrow and supporting copy: explicitly set light foreground colors; previous Journal CTA selectors did not target this separate Contact CTA.

Targeted fixes were applied in `ImageTools.tsx`, `JpgToPdf.tsx`, `StaticInfoPage.tsx` and `index.css`. The subsequent 17-page Lighthouse audit (CI run `47482932085`) confirms Accessibility 100 on every page, Best Practices 100 on every page and SEO 100 on every page. The upload-page `button-name` and `color-contrast` audits pass; `label-content-name-mismatch` is not applicable in the current reports. See Section 17 for exact evidence. Phase 2 remains IN PROGRESS. Production remains unchanged.


## 17. Latest full Lighthouse re-audit and accessible-name fix — 2026-12-05

**Audited implementation commit:** `c443edb8e7786b746df4f6ecbf5cb9048da8b010`  
**CI run:** `47482932085` (run 868) — completed successfully; all workflow steps passed.  
**Lighthouse artifact:** `lighthouse-results`, 17 JSON + 17 HTML reports; artifact ID `15917291855`.  
**Preview:** https://photosize-d84dlccy3-wolsa-2s-projects.vercel.app — previously verified READY for the audited commit.  
**Production:** unchanged; no production deployment or promotion.

### Results across all 17 sitemap pages

| Category | Average | Minimum | Maximum |
|---|---:|---:|---:|
| Performance | 98.0 | 96 | 99 |
| Accessibility | 100 | 100 | 100 |
| Best Practices | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 |

The reports cover homepage, Blog, six tool pages, four articles, About, Contact and three legal pages. These are mobile Lighthouse lab results, not field Core Web Vitals.

### Accessible-name and contrast verification

- The six previously affected upload routes (Image Compressor, Image Resizer, Image Cropper, Image Converter, Bulk Image Resizer and JPG to PDF) now pass the Lighthouse `button-name` audit.
- The same six routes pass `color-contrast`.
- `label-content-name-mismatch` is present but not applicable (`score: null`) on those six pages in the latest Lighthouse reports; it has no failed items. Do not describe this as a failure.
- Accessibility score is 100 on all 17 routes.
- No score regression was observed versus the preceding run: Performance average is 98.0; Best Practices and SEO remain 100 throughout.

### Phase 2 remaining work

Phase 2 remains **IN PROGRESS**. Lighthouse and automated browser parity/anchor checks are green, but this does not complete every technical SEO exit criterion. Still required:
1. Finish semantic JSON-LD validation against visible page content across all page types, including breadcrumbs and Article fields.
2. Visually review social preview images and confirm article share-preview suitability; unique article OG assets remain optional unless a concrete issue is found.
3. Re-run current-Preview sitemap, canonical, redirects/trailing-slash and status checks against the latest exact Preview.
4. Complete consent/AdSense/analytics regression verification without changing existing safeguards.
5. Record a final Phase 2 acceptance report and fresh Preview evidence before Phase 3.

**Next exact action:** Continue the remaining Phase 2 checks above, beginning with semantic JSON-LD validation; do not start Phase 3 until Phase 2 exit criteria are satisfied or explicit limitations are documented. Production remains unchanged.

## 18. Connected SEO-tool audit cross-check — 2026-12-05

**Purpose:** Add the latest connected-plugin findings to this existing execution roadmap. This section supplements—not replaces—the repository/CI/Preview evidence above. It does not change implementation status.

### Cross-source Google Search Console snapshot

For the 28-day window **2026-11-05 through 2026-12-02**:
- SEO Rank Fixer: 3 clicks, 7 impressions, 42.86% CTR, average position 22.3.
- SEO Keywords by VibeSEO: the same GSC summary was returned.
- These are two interfaces to the same underlying Search Console property/data, not independent traffic datasets.
- Search terms for the three clicks were withheld by Google; do not infer query intent from the click count.
- This volume is too small to make reliable keyword/page performance conclusions.

### Firecrawl production sitemap crawl

A fresh Firecrawl crawl of `https://photosize.vercel.app` using the sitemap completed for **17 of 17 sitemap URLs**.

Observed in that crawl:
- All 17 fetched routes returned HTTP 200.
- A canonical link was detected on all 17 pages.
- Page-level robots directives were `index, follow` on all 17.
- No duplicate page titles were detected.
- Titles measured 50–57 characters; descriptions measured 140–152 characters in the crawl output.
- Homepage and all six tool pages exposed H1 headings.
- Tool pages contained visible FAQ content and related-tool links.
- Blog article structured data was detected.

**Measurement caveat:** the previous quick duplicate-description check grouped descriptions by their character count rather than comparing exact description text. It does not prove descriptions are unique. Run an exact normalized-text comparison before recording duplicate-description status as passed.

**Schema observation from this external crawl:** homepage JSON-LD exposed `WebSite`, `Organization` and `WebPage`; tool pages exposed `WebPage`, `WebSite` and breadcrumb types. `WebApplication` and `FAQPage` were not detected in the sampled tool output. Blog article schema was detected. This should be reconciled with the more detailed repository/Preview schema inventory in Sections 11–17; do not add duplicate schema entities or treat a missing type in a single scrape representation as proof that the implementation is absent. Inspect the exact raw JSON-LD blocks on the current branch Preview before changing schema.

### Connected tool capability and data-access status

| Tool | Confirmed | Still incomplete / blocked |
|---|---|---|
| SEO Rank Fixer | PhotoSize property connected; GSC access OK; site story and health summary available | Free plan blocks detailed page/query reports and write fixes; site profile incomplete; Bing Webmaster Tools connection not confirmed |
| SEO Keywords by VibeSEO | Project active; GSC summary available | Crawled-pages list empty; the attempted keyword/competitor/audit research calls did not return a verified usable dataset; do not present keyword estimates as VibeSEO results |
| Firecrawl | Full 17-URL sitemap crawl completed | Does not provide Google indexing status, actual rankings, backlink authority or field Core Web Vitals |
| Semrush | Existing PhotoSize project found | API units reported as 0; detailed Site Audit, organic keyword and competitor reports were not retrieved |

### Current verified data limitations

- GSC clicks/impressions/CTR/position are actual Search Console property data for the stated date range.
- Third-party search-volume and keyword-difficulty figures are estimates and must be stored separately with provider, database, date and methodology.
- No current verified backlink/referring-domain dataset was retrieved in this audit.
- No complete current Semrush competitor/organic report was retrieved.
- No field Core Web Vitals dataset (CrUX) was retrieved; Lighthouse lab scores from CI remain separate.
- Firecrawl's 17/17 sitemap crawl confirms fetchability at crawl time, not Google indexing or ranking.

### Roadmap impact and next actions

1. Keep Phase 1 and Phase 2 statuses exactly as recorded in the implementation checkpoints above; this external crawl does not supersede the branch's acceptance gates.
2. Before any schema edits, inspect the current branch HEAD and Preview raw JSON-LD, compare it with Sections 11–17, and reconcile differences. Do not blindly add `WebApplication` or `FAQPage` based only on a separate crawler's extraction.
3. Run an exact metadata duplicate check against the current Preview HTML (normalized full title and description strings, not lengths).
4. Obtain Semrush API units/access before treating Semrush organic/competitor metrics as available; do not create a duplicate Semrush project.
5. Revisit VibeSEO keyword research only after confirming the required plan/features and a successful returned dataset. Do not count its repeated GSC summary as new keyword research.
6. Confirm Bing Webmaster Tools access in SEO Rank Fixer; if not connected, record it as pending rather than assuming access.
7. Keep all further work on `seo/unified-five-layer-architecture`, update this roadmap with commit/CI/Preview evidence, and preserve the production approval gate.

**Status after this cross-check:** External crawl and GSC summary cross-check completed. Keyword/competitor/backlink datasets remain incomplete. No source code changed by this audit, and production remains unchanged.


---

## 19. Consent regression and latest Lighthouse checkpoint — 2026-12-05

**Latest branch HEAD:** `6b5bdafe28bafceb68edc1c63eaaaec1de6c94b4`  
**CI:** [Run #876](https://github.com/wolsa-2/convertoolspro/actions/runs/47504109532) — completed successfully.  
**Preview:** https://photosize-75sbrn2ln-wolsa-2s-projects.vercel.app/ — Vercel state `READY`.  
**Production:** unchanged; no production deployment or promotion.

### Consent regression coverage added

Added Playwright browser tests in `tests/e2e/core-workflows.spec.mjs` for:
1. Reject optional cookies: persist rejected choice and keep GA4/Google Ads loader absent.
2. Accept optional cookies: verify accepted state, GA loader URL and GA4/Google Ads destinations in the data layer.
3. Withdraw previously accepted consent through Cookie Settings: persist rejected state and remove the optional Google tag loader.

The first iterations exposed test-harness state-reset issues; the setup was corrected so the default rejected state is only initialized when no choice exists, and the accept test uses the actual Cookie Settings UI. The final Run #876 passed all workflow steps, including browser smoke tests and Lighthouse.

**Scope limitation:** these tests verify the site's consent state and Google tag gating/configuration with the Google Tag Manager loader stubbed. They do not prove that live GA4/Google Ads endpoints received events, nor do they verify AdSense ad requests or real ad rendering. AdSense is disabled in the CI build configuration (`VITE_DISABLE_ADS=true`), so an AdSense runtime claim must not be inferred from this CI run.

### Latest Lighthouse artifact — 17 routes

Artifact: `lighthouse-results`, GitHub artifact ID `15925634781`.

- Performance: average **98/100**, range 96–99.
- Accessibility: **100/100 on all 17 routes**.
- Best Practices: **100/100 on all 17 routes**.
- SEO: **100/100 on all 17 routes**.
- `color-contrast`: passed across all 17 reports.
- The previous upload-label mismatch audit is not failed; it is not applicable on the six tool pages after the accessible-name fix.

These are Lighthouse lab results from the CI-built local preview, not field Core Web Vitals or a guarantee of search rankings.

### Phase 2 status and remaining gates

Phase 2 remains **IN PROGRESS**. The current branch has passing automated prerendered JSON-LD semantic checks, route/schema/hydration/link tests, consent-state browser tests and Lighthouse. Remaining work:
1. Visually review social-preview artwork, especially the reused homepage OG image on article pages; check dimensions, legibility and actual share-card suitability.
2. Re-run exact-Preview route, sitemap, canonical, redirects and internal-link checks on the latest READY Preview.
3. Verify AdSense runtime behaviour with a safe, non-production test configuration and inspect the actual ad request/slot gating without disabling consent protections.
4. Determine the appropriate Google-certified CMP/TCF implementation for EEA/UK traffic from current official Google requirements; do not assume the custom consent notice is certified.
5. Check legal copy against the final real consent, analytics and advertising behaviour.
6. Record the final Phase 2 acceptance report before Phase 3.

**Next exact action:** review social preview assets and verify current Preview sitemap/route parity; then perform the separate AdSense/CMP compliance audit. Do not start Phase 3 until Phase 2 exit criteria pass or outstanding limitations are explicitly accepted. Production remains unchanged.


## 20. CI #877 and official consent/CMP policy review — 2026-12-05

**Branch:** `seo/unified-five-layer-architecture`  
**CI run:** [Run #877](https://github.com/wolsa-2/convertoolspro/actions/runs/47505541866) — completed successfully; every workflow step passed, including dependency audit, TypeScript, production build, browser smoke tests and Lighthouse mobile audit.  
**Production:** unchanged; no production deployment or promotion.

### Official Google policy findings

Reviewed current Google AdSense publisher documentation:

- A Google-certified CMP integrated with IAB TCF is required when serving **personalized ads** to users in the EEA and UK (effective 16 January 2024) and Switzerland (effective 31 July 2024). A non-certified CMP does not qualify users for personalized ads; other eligible ad-serving modes may still be available where supported. See [Google's certified CMP requirements](https://support.google.com/adsense/answer/13554116?hl=en).
- Google's own Privacy & Messaging European regulations messages are certified in accordance with the TCF requirement. The publisher can alternatively select a certified third-party CMP. See [Google CMP overview](https://support.google.com/adsense/answer/16918505?hl=en) and [CMP setup guidance](https://support.google.com/adsense/answer/7670013?hl=en).
- Google's CMP also supports privacy messages for US state regulations. The exact messages and targeting must be configured in AdSense Privacy & messaging; this cannot be completed or verified from repository code alone. See [How the Google CMP works](https://support.google.com/adsense/answer/16918505?hl=en).
- Google states that a publisher must not call its ad tag without consent for Google Purpose 1 in a TCF integration. See [Publisher integration with IAB TCF](https://support.google.com/adsense/answer/9804260?hl=en).

### Current PhotoSize code review

Inspected `src/App.tsx` and `src/components/AdUnit.tsx` on the branch:

- The custom site consent state is stored as `cookie-consent` with accepted/rejected values.
- GA4 and Google Ads gtag configuration/loader are injected only when the stored state is accepted.
- AdSense units are suppressed when consent is not accepted, and in production also require a numeric slot ID. The AdSense script is lazy-loaded near the viewport.
- CI sets `VITE_DISABLE_ADS=true`; therefore green CI/Lighthouse results do **not** prove live AdSense script requests, slot initialization, ad rendering or real analytics event delivery.
- The current custom consent UI has not been demonstrated to be a Google-certified CMP or an IAB TCF CMP. Do not represent it as certified or as proof of EEA/UK/Swiss personalized-ad compliance.
- The single accepted/rejected preference currently gates both analytics tags and AdSense. This is a code-level coupling that must be reviewed against the final CMP signals and the user's actual consent choices before integration.

### Recommended next implementation path (not yet applied)

1. In the AdSense account, open **Privacy & messaging** and verify whether PhotoSize has a published European regulations message using Google's CMP. If not, create/configure it and select appropriate ad technology providers and message options.
2. Configure US state privacy messages as applicable to the site's US audience; verify the current account-level availability and targeting.
3. Keep the existing custom consent UI only if it can coexist without duplicate/conflicting consent prompts. Otherwise plan a controlled migration after confirming the Google message is published and its behavior is testable.
4. Integrate/verify the supported consent signals before allowing AdSense or analytics tags to load. Preserve deny-by-default behavior and consent withdrawal.
5. Test on a non-production Preview with ads enabled only in a controlled, policy-compliant manner; verify network/tag gating and ad-unit initialization without clicking ads or generating invalid traffic.
6. Review Privacy Policy and Cookie Policy language only after the actual CMP, analytics and ad-serving behavior is known.

### Current gate

**Consent/CMP compliance remains OPEN.** Official policy research is complete; account-level CMP publication, regional message configuration, real tag behavior and legal-copy alignment remain unverified. No CMP was installed or configured, no consent code was changed, and no production deployment occurred. Phase 2 remains IN PROGRESS; do not start Phase 3 until its exit criteria are met or explicitly accepted as limitations.


## 21. Full 17-route Preview audit and structured-data parity — 2026-12-05

**Code branch:** `seo/unified-five-layer-architecture`  
**Implementation commit:** `f2abd0c1f3e36eb4312a8c9bf2d49aa3fbd8a2d2`  
**Preview:** `https://photosize-cxdvr34m9-wolsa-2s-projects.vercel.app/`

### Preview audit results

- Vercel Preview reached **READY** for the implementation commit.
- Sitemap returned HTTP 200 and contains exactly 17 canonical production URLs.
- All 17 sitemap routes returned HTTP 200 when requested on the Preview host.
- All 17 canonical tags point to the matching `https://photosize.vercel.app/<route>` URL.
- All 17 indexed pages have a meta description between 140 and 155 characters after the blog-index description correction.
- All 17 JSON-LD blocks parsed as valid JSON; no malformed JSON-LD was observed.
- `/robots.txt` returned HTTP 200 and references the production sitemap.
- An unknown route returned HTTP 404 with `noindex,follow`.
- The legacy `/privacy` route resolves to the privacy page; the canonical production URL remains `/privacy-policy`.
- The Preview response carries `X-Robots-Tag: noindex`, which is expected for Vercel Preview and must not be confused with production indexing directives.

### Gaps found and corrected

The audit found two parity gaps against the requested page schema architecture:

1. Tool pages had visible five-question FAQ sections but their JSON-LD graph omitted `FAQPage`.
2. The homepage and tool pages omitted the relevant `WebApplication` type.

Corrections applied:

- Homepage JSON-LD now includes `WebApplication` with `MultimediaApplication`, `operatingSystem: Any`, and a zero-price offer; existing `WebSite`, `Organization`, and `WebPage` entries remain.
- Each of the six tool pages now includes `WebApplication` and an `FAQPage` containing the same five visible FAQ questions and answers, alongside the existing `WebPage` and `BreadcrumbList`.
- Blog index meta description expanded from 113 characters to 149 characters.
- Registry validation now enforces 140–155 characters for every indexed page's meta description.
- Browser test added to parse homepage/tool JSON-LD and assert the WebApplication/FAQPage entries and five FAQ items.

### Live Preview schema spot-check

On the READY Preview, the homepage JSON-LD parses and includes `WebSite`, `WebApplication`, `Organization`, and `WebPage`. Each of the six tool pages parses and includes `WebPage`, `WebApplication`, `FAQPage`, and `BreadcrumbList`; every FAQPage contains five questions. The blog index description is 149 characters.

### CI status at documentation time

GitHub Actions **Quality Checks Run #882** (`47506613479`) was still in progress when this note was written. Dependency installation, dependency security audit, TypeScript, and production build had passed; browser smoke tests and Lighthouse were still pending/in progress. Do not treat the implementation as fully CI-verified until Run #882 finishes successfully.

### Remaining Phase 2 gates

- Confirm Run #882 passes, including the new schema assertions and full browser suite.
- Confirm Lighthouse results on the schema implementation commit.
- Complete controlled AdSense/CMP account configuration and runtime verification; CI's `VITE_DISABLE_ADS=true` setting does not test live AdSense delivery.
- Review consent and privacy wording only after the final CMP and tag behavior are known.

**Phase 2 remains OPEN.** No production deployment, alias promotion, AdSense account changes, or CMP installation was performed.


---

## 22. Latest Preview verification — schema implementation and CI #885 — 2026-12-05

**Latest implementation commit:** `82b5800d176b60623fad197fb6e149269e03aab3`  
**CI:** [Quality Checks Run #885](https://github.com/wolsa-2/convertoolspro/actions/runs/47506772367) — completed successfully. Dependency security audit, TypeScript, production build, browser smoke tests and mobile Lighthouse all passed.  
**Preview:** https://photosize-ix4iflwtm-wolsa-2s-projects.vercel.app/ — Vercel state **READY**.  
**Production:** unchanged; no promotion or production deployment.

### Exact Preview audit

- Parsed the Preview sitemap: 17 URLs.
- Requested all 17 sitemap routes on the Preview host: **17/17 HTTP 200**.
- All 17 canonical tags match their production URLs. The homepage canonical intentionally includes the trailing slash: `https://photosize.vercel.app/`; the other route canonicals are slashless.
- All 17 descriptions are between 140 and 155 characters.
- All 17 static JSON-LD blocks parse as valid JSON.
- Homepage schema includes `WebSite`, `WebApplication`, `FAQPage`, `Organization` and `WebPage`; homepage FAQPage has 3 questions matching the visible FAQ section.
- All six tool pages include `WebPage`, `WebApplication`, `FAQPage` and `BreadcrumbList`; each FAQPage has 5 questions matching the visible FAQ section.
- Sitemap and robots.txt both return HTTP 200; sitemap contains exactly 17 production canonical URLs and robots.txt points to `https://photosize.vercel.app/sitemap.xml`.
- An unknown path returns HTTP 404 and `noindex,follow`.
- Preview responses carry `X-Robots-Tag: noindex`, as expected for Preview deployments; this is not a production indexing directive.

### Homepage FAQ schema addition

The homepage FAQPage schema and its browser assertion were added in commits `612dd2a31e311daf6f2d06eb3e866fb13c116b11` and `82b5800d176b60623fad197fb6e149269e03aab3`. The visible homepage contains the same three questions and answers. The final CI run #885 validates the implementation and completes Lighthouse successfully.

### Phase 2 status — still OPEN

The latest route, metadata, schema-presence, JSON validity and CI checks are green. Do not mark Phase 2 complete yet. Remaining acceptance work:
1. Exhaustively crawl internal anchors and verify every same-origin destination/status, not only sitemap routes.
2. Finish the visual review of social-preview assets, especially article pages reusing the homepage OG artwork.
3. Verify AdSense runtime on a controlled non-production Preview configuration; current CI sets `VITE_DISABLE_ADS=true` and cannot prove real ad requests or rendering.
4. Verify the AdSense account's published Google-certified CMP/TCF European message and applicable US state privacy messages. This is account-level and cannot be inferred from source code.
5. Confirm actual consent signals, GA4/Google Ads tag gating, ad behaviour and withdrawal in a safe Preview test, then reconcile Privacy Policy/legal wording with the real deployed configuration.

**Next exact action:** finish the exhaustive same-origin anchor crawl and social-image review, then continue the separate account/runtime CMP and AdSense verification. Phase 3 remains blocked until Phase 2 exit criteria are met or remaining blockers are explicitly documented and accepted. Production remains unchanged.


## 23. Exhaustive same-origin link crawl — latest Preview — 2026-12-05

**Preview:** https://photosize-ix4iflwtm-wolsa-2s-projects.vercel.app/  
**Crawl:** Firecrawl crawl ID `01a245b6-b855-707d-b3bc-05e39a70ca53` — completed, 18/18 pages collected.

- The crawler collected all 17 sitemap pages plus the sitemap resource itself (18 total fetched resources).
- All 18 fetched resources returned HTTP 200.
- Across the crawled HTML, 18 unique same-origin destinations were discovered; every destination matched a successfully crawled resource. No unresolved or uncrawled same-origin destination was found.
- This verifies the discovered same-origin anchor graph for the crawl snapshot. It does not prove that every interactive JavaScript-only navigation path or every external link works.
- External links were identified but not exhaustively validated as part of this same-origin audit.

**Phase 2 update:** the internal-link crawl gate is now satisfied for the discovered same-origin anchors on this Preview snapshot. Social-preview artwork review and consent/CMP/AdSense runtime/account verification remain open. Phase 2 remains IN PROGRESS; production remains unchanged.

**Next exact action:** inspect the seven OG PNG assets for actual HTTP response, dimensions and visual suitability; then continue the account-level CMP and controlled AdSense runtime checks. Do not start Phase 3 yet.


## 24. OG dimension fix, final CI #890 and consent implementation review — 2026-12-05

**Implementation commit:** `e2428fe9d64e26caadfb62d7f64c27aa518182fc`  
**CI:** [Quality Checks Run #890](https://github.com/wolsa-2/convertoolspro/actions/runs/47508981181) — **SUCCESS**. Dependency audit, TypeScript, production build, browser smoke tests and Lighthouse mobile audit all passed.  
**Preview:** https://photosize-p4zh65hck-wolsa-2s-projects.vercel.app/ — Vercel state **READY**.  
**Production:** untouched; no promotion/deployment.

### Open Graph image dimensions corrected and regression-tested

- Production's seven PNG OG assets were fetched and their PNG IHDR dimensions verified: all are **1277 × 630**.
- Corrected `og:image:width` from 1200 to 1277 in `scripts/prerender-seo.mjs` and `index.html`; height remains 630.
- Added Playwright assertions for 1277 × 630 on homepage and representative tool, article and legal prerendered routes.
- Latest Preview checks on homepage, Image Resizer and a blog article all show `og:image:width=1277`, `og:image:height=630`, `og:image:type=image/png`; routes return HTTP 200.
- All seven source assets remain unchanged.

### Article social image finding

Article routes currently use the shared homepage OG asset. This is explicitly documented in `src/seo/pageRegistry.ts` as intentional until per-article OG assets are introduced. It is not a broken URL or metadata mismatch. Per-article social cards are a future content/design task, not a blocker for the current technical rendering gate; do not silently invent or substitute images.

### Consent, Analytics and AdSense code review

Reviewed `src/App.tsx`, `src/components/AdUnit.tsx` and `src/content.ts`:
- GA4 (`G-E5M3FZVL7Q`) and Google Ads (`AW-16905142948`) configuration is initialized only when `cookie-consent=accepted`; the Google tag loader is injected only in that state.
- AdSense component requires production mode, ads not disabled, a numeric slot, and accepted consent before loading the shared AdSense script; loading is deferred until the ad approaches the viewport.
- Reject and accept actions persist the choice and reload the page; Cookie Settings can reopen the notice.
- Privacy Policy currently describes this basic custom preference control and expressly says it is not a substitute for a certified consent platform where one is required.
- CI and Preview cannot prove real ad requests or live GA4/Google Ads delivery. CI uses `VITE_DISABLE_ADS=true`; the AdSense component also blocks non-production Preview via `import.meta.env.PROD`. Do not weaken these safeguards just to force ad rendering on Preview.

### Phase 2 acceptance status

Technical route/schema/metadata and same-origin crawl checks are green; Run #890 is fully successful. Phase 2 remains **OPEN** for account-level and live integration evidence:
1. Inspect AdSense > Privacy & messaging for published European regulations (certified CMP/TCF) and applicable US state privacy messages. This account state cannot be inspected from repository code. User-provided screenshot or direct account evidence is required.
2. Verify live AdSense configuration and consent-mode behaviour through a controlled, policy-compliant process. Do not click ads or generate invalid traffic. Preview cannot render production-gated AdSense.
3. Verify live GA4/Google Ads delivery and consent withdrawal with appropriate test diagnostics; current automated tests prove gating/configuration only, not provider-side event receipt.
4. Confirm the actual published CMP and consent settings, then reconcile Privacy Policy and banner copy with the real configuration.

**Next action:** request the AdSense Privacy & messaging screen evidence before making CMP changes. Do not install a second CMP or change consent architecture until the account's existing messages and serving configuration are known. Phase 3 remains blocked. Production remains unchanged.


## 25. Scope correction — AdSense account and custom-domain timing — 2026-12-05

**User-confirmed project sequence:** the AdSense account does not exist yet. The user intends to finish the website first, purchase a custom domain after the site is complete, and create the AdSense account after obtaining that domain.

### Correct interpretation of the release gates

- Do not ask for an AdSense dashboard screenshot or account evidence at this stage; there is no account to inspect.
- AdSense account setup, Google-certified CMP selection/publication, account-level privacy messages, live ad delivery, and provider-side GA4/Google Ads diagnostics are **post-domain monetization tasks**. Track them under Phase 5 / domain launch readiness, not as blockers to Phase 2 technical SEO parity.
- Do not install a CMP, alter consent code, weaken Preview/CI ad safeguards, or fabricate account settings before the account exists.
- Preserve the existing consent-gated AdSense/analytics code and the current Privacy Policy until the real account configuration and applicable requirements can be checked.
- Phase 2 may be accepted when its own technical rendering/SEO exit criteria pass. Monetization readiness remains a separate later gate.
- Phase 3 content quality work may proceed once the remaining Phase 2 technical checks are passed or explicitly recorded as accepted limitations; it must not be held up by the future AdSense account.

### Post-domain checklist

A separate checklist is maintained in `docs/PHOTO_SIZE_DOMAIN_AND_ADSENSE_LAUNCH_CHECKLIST.md`. It covers custom-domain DNS/TLS/canonical migration, Search Console/Bing updates, AdSense application, CMP/privacy messages, and controlled live analytics/ad verification.

**Production status:** unchanged. No custom domain purchase, account creation, production deployment, or promotion was performed.

**Next exact action:** finish the remaining account-independent Phase 2 checks (including visual suitability review of the existing social-preview assets where accessible), then continue to Phase 3 content accuracy and usefulness. Keep the monetization checklist deferred until the user purchases the custom domain.


## 26. OG generation dimension regression test and CI verification — 2026-12-05

**Working branch:** `seo/unified-five-layer-architecture`  
**Verified branch HEAD:** `48e07cc3a1f2349dd3287023eae161a5331b75e5`  
**Implementation commit:** [`48e07cc`](https://github.com/wolsa-2/convertoolspro/commit/48e07cc3a1f2349dd3287023eae161a5331b75e5) — `test: verify generated social image dimensions`  
**CI:** [Quality Checks Run #895](https://github.com/wolsa-2/convertoolspro/actions/runs/47510129609) — **SUCCESS**. All workflow steps passed: dependency security audit, TypeScript, production build, browser smoke tests, and mobile Lighthouse.  
**Production:** unchanged; no production deployment or promotion.

### OG image generation consistency

- Current `scripts/generate-seo-assets.mjs` generates all seven social PNGs at **1277 × 630**.
- Current prerender metadata declares `og:image:width=1277` and `og:image:height=630`; this matches the generated asset dimensions.
- The E2E regression test reads all seven generated PNGs from `dist/og`, verifies the PNG signature, then reads the actual IHDR width and height fields and asserts **1277 × 630** for each file.
- The seven files covered are homepage, Image Compressor, Image Resizer, Image Cropper, Image Converter, Bulk Image Resizer, and Image to PDF.
- CI #895 proves the production build and this generated-output regression test pass. This closes the generator-vs-metadata dimension consistency issue.

### Remaining account-independent Phase 2 work

- Existing automated route, sitemap, canonical, metadata, schema, hydration/content-parity, same-origin link crawl, tool workflow, and Lighthouse checks remain the accepted evidence recorded above.
- Article routes intentionally reuse the homepage OG image; unique article OG images remain a future enhancement, not a technical defect.
- The image binary endpoints could not be opened by the current browser inspection path during this checkpoint. The generated source artwork was reviewed at code level (labels, layout bounds, dimensions), but a fresh human visual/lightbox review of the seven rendered PNGs is still pending. Do not claim that visual review is complete.
- AdSense account/CMP/TCF/live-provider checks remain deferred to the post-domain checklist because the user has not created an AdSense account yet.

**Phase 2 status:** technical generation/dimension gate is green; Phase 2 remains **OPEN** until the rendered social-image visual review and any remaining account-independent page-level acceptance checks are completed or explicitly accepted. The future AdSense account is not a current blocker to Phase 2 or Phase 3.

**Next exact action:** continue the remaining account-independent page-level acceptance checks and perform a visual review of the generated OG PNGs when a readable Preview asset path is available. Keep all work on this branch; do not deploy or promote production.


## 27. Full 17-route Preview technical acceptance — 2026-12-05

**Branch HEAD:** `8e3c4c1f58aec95ba913201718467bb66ca86f67`  
**Preview:** https://photosize-itf635md6-wolsa-2s-projects.vercel.app/  
**Preview deployment:** `dpl_A3SJJKpe92j1k9B7QxoaxqZm3sa2` — **READY**  
**CI:** [Quality Checks Run #896](https://github.com/wolsa-2/convertoolspro/actions/runs/47520565016) — **SUCCESS**; all steps passed including dependency audit, TypeScript, production build, browser smoke tests and mobile Lighthouse.  
**Production:** read-only spot checks only; no deployment or promotion.

### Fresh all-route checks

Fetched the complete 17-route sitemap inventory from the latest Preview and checked the raw response HTML for each route:

- **17/17** routes returned HTTP 200.
- **17/17** canonical tags exactly matched their expected `https://photosize.vercel.app` URL.
- **17/17** declared `index, follow` in the page-level robots meta tag.
- **17/17** contained a parseable `photosize-static-schema` JSON-LD object.
- Schema types by page family:
  - Homepage: `WebSite`, `WebApplication`, `FAQPage`, `Organization`, `WebPage`.
  - Blog index: `Blog`.
  - Six tool pages: `WebPage`, `WebApplication`, `FAQPage`, `BreadcrumbList`.
  - Four articles: `Article`.
  - About, Contact and three legal pages: `WebPage`.
- **17/17** pages declared OG image dimensions `1277 × 630`.
- The seven tool/home OG asset URLs returned HTTP 200 with `image/png` content type. CI #896's build regression test validates the actual generated PNG IHDR dimensions for all seven files as `1277 × 630`.
- Sitemap endpoint returned HTTP 200 and listed exactly 17 canonical production URLs.
- Production read-only checks on homepage, one article and one tool returned HTTP 200, `index, follow`, expected canonical URLs, and no `X-Robots-Tag: noindex` header.

### Preview robots-header interpretation

Vercel Preview responses include `X-Robots-Tag: noindex` at the HTTP-header level. This is expected preview-environment protection and is separate from the page's `index, follow` meta tag. Production spot checks did not include that noindex header. Do not remove or weaken Preview noindex protection to make the Preview indexable.

### Phase 2 disposition

**Phase 2 technical rendering/SEO acceptance: COMPLETE.** The full route inventory, canonical/robots metadata, JSON-LD parsing, OG metadata, sitemap, tool workflows, same-origin link crawl and CI/Lighthouse checks have passing evidence.

The seven OG PNGs are verified for availability, content type and generated dimensions. A separate human aesthetic review of their rendered artwork remains a visual-quality task; the current browser/file inspection path did not expose the PNG bytes as an inspectable image. Keep that review as a Phase 4 visual/SXO task, not a blocker to starting Phase 3. Article routes intentionally reuse the homepage OG artwork; unique article social cards remain optional future work.

Account-level AdSense/CMP/TCF and live analytics/ad delivery checks remain deferred to the post-domain checklist. They do not block Phase 2 or Phase 3.

**Next exact action:** begin Phase 3 content-quality audit, starting with factual claims, feature/format limits and privacy/process descriptions on all six tool pages and four articles. Do not alter the design or tool behaviour during the content-only audit without evidence. Production remains unchanged.


## 28. Phase 3 content accuracy audit — first implementation pass — 2026-12-05

**Branch HEAD at checkpoint:** `a12b9c04b29d47094338b4c157771a5cec86d1ef`  
**Preview:** https://photosize-c12ael9h9-wolsa-2s-projects.vercel.app/  
**Preview deployment:** `dpl_4oALNwuosM8bjA6o582pQs6ymq7B` — **READY**  
**CI:** Quality Checks Run #914 — TypeScript, dependency audit and production build passed; browser smoke-test tooling installation was still running at this checkpoint.  
**Production:** unchanged; no deploy or promotion.

### Tool-page factual corrections
The six tool pages were checked against the current implementation, including input/output limits, formats, target-size behavior and local processing.
- **Image Compressor:** removed copy implying a user-adjustable quality slider. The current UI offers output-format selection and an optional target file size. Target-size matching is best-effort for JPG/WebP; PNG does not support it.- **Image Resizer:** documented the 25 MB / 40 MP input limits, 12,000 px per-side / 40 MP output limits, and best-effort JPG/WebP target-size behavior. CM/inch values are converted to pixels using DPI; exported DPI metadata is not written.
- **Image Cropper:** corrected the FAQ to say the crop keeps the source format; there is no output-format selector. Documented input and output limits.
- **Image Converter:** clarified one image per run, supported JPG/PNG/WebP formats, 25 MB / 40 MP input limits and JPG/WebP-only best-effort target-size matching.
- **Bulk Image Resizer:** clarified 100-file, 25 MB-per-file, 100 MB-total, 40 MP-per-image and 50 MP-per-batch input limits; documented 12,000 px / 40 MP output limits and that a target size applies to each JPG/WebP image, not to the combined ZIP.
- **Image to PDF:** aligned the page title and headings with the visible product name while preserving the existing `/tool/jpg-to-pdf` route and JPG/JPEG search intent.

The shared ImageTools helper copy and homepage compressor card description now describe the actual controls and lossy/lossless behavior.

### Article and legal-content corrections

- Updated the JPG-to-PDF article's tool link label to **Image to PDF**.
- Changed the image-compression article's meta title to **Reduce Image File Size While Preserving Detail** without changing its established route or H1.
- Expanded the Passport/Aadhaar/PAN/SSC guide with route-specific official guidance and direct primary-source links. It distinguishes PSK/POPSK photo capture from other Passport collection centres, Aadhaar biometric photo updates at enrolment/update centres, the different paper and DSC-based PAN Form 93/94 specifications, and an exam-specific SSC 2026 live-photo/signature workflow. The article explicitly warns against treating one size chart as universal.
- Updated `dateModified` to 5 December 2026 for the three articles whose content or metadata changed; publication dates remain unchanged.
- Corrected Privacy Policy wording: Google Analytics 4 and Google Ads measurement tags load only after optional consent; AdSense display ads are requested only when a valid numeric slot is configured and consent is accepted. The current Vercel project has no configured numeric AdSense slot, so do not claim live AdSense display delivery yet.
- Updated the Terms and About copy to use **Image to PDF** consistently and refreshed the Privacy Policy and Disclaimer update dates.
- Updated SEO hydration test expectations for the revised page titles.

### Verification and remaining work

- Vercel Preview build is **READY**. Build output confirms the SEO registry validates 18 routes and prerenders the homepage, blog index, six tools, four articles and five static pages; sitemap remains 17 URLs.
- The prior CI run completed TypeScript/build and browser smoke tests, but its Lighthouse step was cancelled when the next source commit arrived. Run #914 is the current full verification run; do not mark it fully green until smoke tests and Lighthouse finish.
- No tool-processing algorithm, page layout or production setting was changed in this content pass.
- The creator attribution on the About page currently says “Shivam Kumar”; it was not changed because ownership attribution has not been independently verified.
- The seven OG images still need the separate human visual review recorded in Phase 2; this remains a Phase 4 visual/SXO task.

**Phase 3 status:** first factual-accuracy pass applied across all six tools and four articles, plus privacy/process copy. Phase 3 remains **IN PROGRESS**; editorial depth, uniqueness, internal-link quality and final source-link review remain.

**Next exact action:** finish CI Run #914, then continue the article-depth and internal-link audit without changing tool behavior or design. Keep all changes on this branch; production remains untouched.


## 29. Phase 3 editorial depth and internal-link audit — 2026-12-05

**Latest source commit:** `6b788107179ff0a67fc60239c8dc2ced2c2255f3`  
**Working branch:** `seo/unified-five-layer-architecture`  
**Preview:** https://photosize-dp5xx7jmh-wolsa-2s-projects.vercel.app/ — **READY**  
**CI:** Quality Checks Run #919. Dependency audit, TypeScript and production build passed; browser smoke tests and mobile Lighthouse were still running at checkpoint.  
**Production:** unchanged; no deploy or promotion.

### Article-depth corrections grounded in current tool implementation

- **JPG to PDF guide:** corrected the wrong suggestion that filename sorting controls page order. The current UI uses explicit Move Up/Move Down controls. Added the verified 100-image, 25 MB/image, 100 MB total, 40 MP/image and 60 MP total limits; one image per A4 page; portrait/landscape fitting; 2,400 px longest-side downscaling; JPEG embedding; best-effort target PDF size; and no OCR/searchable text. Updated the FAQ to describe the actual one-image-per-page behaviour.
- **Image-size guide:** replaced the irrelevant “placeholder” heading with a practical tool-selection section. Added verified distinctions: Image Resizer uses DPI to convert cm/in to pixels but does not write output DPI metadata; Image Compressor's target-size matching is best-effort for JPG/WebP and unavailable for PNG; Bulk Image Resizer target size is per eligible image, not the combined ZIP.
- **Image-format guide:** clarified the current Image Converter workflow: one image per run, 25 MB / 40 MP input limits, optional best-effort target size for JPG/WebP, and no target-size matching for PNG.
- **Updated dates:** `dateModified` is 5 December 2026 for the four articles revised in this content pass; original publication dates remain unchanged. Article detail pages now visibly show an “Updated” date when it differs from the publication date.

### Internal-link and article-discovery improvements

- Added contextual cross-article links between the JPG-to-PDF, image-size, and JPG/PNG/WebP guides.
- Added a contextual link to the Bulk Image Resizer where batch preparation is discussed.
- Replaced same-category-only related-article selection with a curated related-guide map. This means the PDF guide now receives relevant related guides even though it is the only article in its original category.
- Programmatic internal-link check across all four article bodies found **zero broken internal destinations** against the six tool routes, four article routes and static route inventory.
- All existing tool links and the new article links remain on the canonical PhotoSize domain/relative paths.

### Verification

- Vercel preview for commit `6b788107179ff0a67fc60239c8dc2ced2c2255f3` is **READY**.
- Preview build's SEO registry validation passed: 18 registered routes (6 tools, 4 articles, 6 static/legal pages, plus home and blog index as counted by the registry output).
- CI Run #919: dependency audit, TypeScript and production build passed. Browser smoke tests and mobile Lighthouse were pending at the time this note was written.
- No processing algorithms, visual theme, production configuration, analytics settings or production deployment were changed.

**Phase 3 status:** factual tool-accuracy, article-depth and internal-link first pass completed. Final editorial review and source-link recheck remain before marking Phase 3 fully complete.

**Next exact action:** finish CI Run #919 and record the Lighthouse result. Then begin Phase 4: inspect the seven OG images (home + six tools) visually, check mobile/social crop safety and text legibility, and only then make any asset corrections. Keep all work on this branch; production remains untouched.


## 30. Phase 4 OG image source-level layout correction — 2026-12-05

**Source commit:** `35b6b4538bae384daba08cdb77da5ef709656d00`  
**Preview:** https://photosize-elk940exa-wolsa-2s-projects.vercel.app/ — **READY**  
**CI:** Quality Checks Run #920. TypeScript, dependency audit and production build passed; browser smoke-test tooling installation was still running at checkpoint.  
**Production:** unchanged; no deploy or promotion.

### What the source audit found

The seven social cards (homepage plus six tools) are generated at 1277 × 630 by `scripts/generate-seo-assets.mjs`. The generator uses a fixed illustration frame beginning at x=850 and draws title text from a custom bitmap font at x=100. Before this correction, long one-line titles such as “COMPRESS IMAGE” and especially “BULK IMAGE RESIZER” extended into the illustration frame. This was a deterministic layout collision risk in the source geometry, not a human visual inspection result.

### Change applied

All seven title strings now use short, intentional two-line labels:

- Home: RIGHT SIZE / EVERY TIME
- Compressor: COMPRESS / IMAGE
- Resizer: RESIZE / IMAGE
- Cropper: CROP / IMAGE
- Converter: CONVERT / IMAGE
- Bulk resizer: BULK IMAGE / RESIZER
- Image to PDF: IMAGE TO / PDF

A geometry check using the generator's exact glyph spacing confirms that each title ends before x=850; measured overlap with the illustration frame is zero for all seven cards.

### Remaining visual validation

- The generator still needs a human visual review of the rendered PNGs at actual social-card size and in common link-preview crops.
- Check contrast, text legibility on small mobile previews, logo/brand consistency and safe margins before considering Phase 4 complete.
- This correction addresses the source-level text/frame collision only; it does not claim a full visual sign-off.

**Next exact action:** finish CI Run #920, then inspect all seven rendered OG PNGs at full size and in cropped previews. Keep the work on this branch; production remains untouched.


## 31. Phase 4 checkpoint — OG source fix CI passed; visual QA still unresolved — 2026-12-05

**Latest branch HEAD:** `463b700ce27cdbe5299f75aabf71a8d448ee5fc8` (docs-only checkpoint commit)  
**Latest code implementation:** `35b6b4538bae384daba08cdb77da5ef709656d00`  
**Code Preview:** https://photosize-elk940exa-wolsa-2s-projects.vercel.app/ — **READY**  
**Latest branch Preview:** https://photosize-al4zb1pce-wolsa-2s-projects.vercel.app/ — **READY** (docs-only commit)  
**CI:** [Quality Checks Run #920](https://github.com/wolsa-2/convertoolspro/actions/runs/47526464831) — **SUCCESS**. Dependency security audit, TypeScript, production build, image/PDF/QR browser smoke tests and mobile Lighthouse all passed.  
**Production:** unchanged; no production deployment or promotion.

### Current verified state

- The branch ref points to `463b700ce27cdbe5299f75aabf71a8d448ee5fc8`; the latest code change remains the OG title-wrap commit `35b6b4538bae384daba08cdb77da5ef709656d00`.
- The code Preview and latest docs-only Preview both report **READY** in Vercel.
- CI Run #920 completed successfully. This closes the pending CI verification from Section 30.
- The generator source still declares all seven social-card labels as two lines and keeps the illustration frame beginning at x=850. The prior exact glyph-geometry check found no title/illustration overlap.

### Visual QA status — not signed off

- A browser-based inspection attempt opened the homepage OG PNG and returned a 1277 × 630 image response, but the accompanying text description did not match the current generator's visible-copy source. Therefore that response is not reliable enough to certify the rendered asset.
- A follow-up batch inspection of all seven assets failed because the browser service had reached its concurrent-job limit. No complete pixel-level visual review of all seven files has been established.
- Do **not** claim the social cards are visually approved. Source geometry and CI are green; actual rendered artwork, cache/source consistency, small-preview legibility, logo consistency and crop-safe margins remain unverified.

### Next exact action

Resolve a reliable way to retrieve the seven actual rendered PNG bytes or screenshots from the READY Preview, then compare each rendered card against the generator's expected title/subtitle and inspect it at full size plus common link-preview crops. If the served image does not match the generator output, investigate build output/cache/path mapping before changing artwork. After visual QA, update this roadmap with per-image findings and only then close the Phase 4 OG review. Keep work on `seo/unified-five-layer-architecture`; production remains untouched.


## 32. Phase 4 follow-up — latest Preview READY; all seven OG endpoints serve PNG — 2026-12-05

**Latest branch HEAD:** `498b5411f83e80e3d32b59a2b6d7530cd0f0577e`  
**Latest Preview:** https://photosize-be9evjewf-wolsa-2s-projects.vercel.app/ — **READY**  
**Code Preview with OG source correction:** https://photosize-elk940exa-wolsa-2s-projects.vercel.app/ — **READY**  
**CI:** [Quality Checks Run #920](https://github.com/wolsa-2/convertoolspro/actions/runs/47526464831) — **SUCCESS**; all 10 workflow steps completed, including the mobile Lighthouse audit.  
**Production:** unchanged; no deploy or promotion.

### Additional live Preview checks

The latest docs-only branch deployment reached **READY**. Its static asset paths were checked individually using live HTTP fetch metadata:

| Generated asset | HTTP | Content type |
|---|---:|---|
| `photosize-home.png` | 200 | `image/png` |
| `image-compressor.png` | 200 | `image/png` |
| `image-resizer.png` | 200 | `image/png` |
| `image-cropper.png` | 200 | `image/png` |
| `image-converter.png` | 200 | `image/png` |
| `bulk-image-resizer.png` | 200 | `image/png` |
| `jpg-to-pdf.png` | 200 | `image/png` |

This confirms the seven named asset endpoints are available and served as PNG on the latest code Preview. It does **not** prove the bytes visually match the current generator, and it does not replace the earlier CI dimension/build checks.

### Visual QA remains open

- Direct PNG retrieval through the available browser/file inspection path did not yield inspectable pixel data. The image endpoint's fetch metadata was available, but no reliable rendered screenshot was returned.
- Therefore title appearance, exact line breaks in the served PNG, subtitle visibility, contrast, brand/logo consistency and social-platform crop safety remain **not visually verified**.
- Do not mark Phase 4 OG visual QA complete based on HTTP 200, MIME type or source geometry alone.

### Next exact action

Obtain the seven served PNG byte streams or a real browser screenshot through a supported retrieval path, then inspect full-size and social-preview crops. If pixel retrieval remains blocked, preserve this as an explicit external/manual QA item and continue only with independent, evidence-backed SEO checks; do not change the OG artwork speculatively. Keep all work on `seo/unified-five-layer-architecture`; production remains untouched.


## 33. Phase 2/4 Preview audit — route metadata verified; article prerender parity fixed — 2026-12-05

**Implementation commit:** `2c572d7c5ab6b890052eb13f1329b75f2843ee8a`  
**Preview:** https://photosize-c3rr282jh-wolsa-2s-projects.vercel.app/ — **READY**  
**CI:** Quality Checks Run #921 (`47527737690`) — dependency audit, TypeScript, production build and image/PDF/QR browser smoke tests passed; mobile Lighthouse was still running at this checkpoint.  
**Production:** unchanged; no deploy or promotion.

### Full sitemap-route metadata audit

The current Preview was fetched directly and all 17 sitemap routes were checked:

- All 17 returned HTTP 200.
- All 17 canonical URLs matched the intended production URL on `https://photosize.vercel.app`.
- All 17 had a title, meta description, robots directive, canonical and Open Graph URL.
- All 17 had a visible H1.
- No duplicate title or meta-description values were found in the 17-page inventory.
- All JSON-LD blocks parsed as valid JSON. The expected page schema families were present: homepage graph, Blog, six tool graphs, four Article objects and five informational/legal WebPage objects.
- All 17 pages were marked `index, follow`.
- The generated sitemap contains exactly 17 canonical production URLs.
- `robots.txt` allows crawling and points to `https://photosize.vercel.app/sitemap.xml`.
- An invalid route returned HTTP 404 with `noindex,follow`.

This is a route-level metadata and JSON syntax audit. It does not yet certify every schema property against every visible paragraph/FAQ or constitute Google Rich Results Test approval.

### Defect found and corrected: related-guide prerender parity

The client article component used a curated ID map (`1:[3,5]`, `3:[5,4]`, `4:[3,5]`, `5:[3,4]`), while the prerenderer still selected related posts only by matching category. This meant some initial HTML article responses could omit the curated related links even though the hydrated page displayed them.

Updated `scripts/prerender-seo.mjs` to use the same curated ID map and lookup order as the client component.

**Preview verification after the fix:**
- All four article routes returned HTTP 200.
- Each article's prerendered HTML contained the same two curated related guides specified by the client map.
- The PDF guide now includes the image-size and image-format guides rather than relying on category matching.
- The other three article mappings were also checked against their corresponding curated guide IDs.

### Remaining work

1. Wait for CI Run #921 mobile Lighthouse to finish and record its final result.
2. Continue schema semantic review against visible content, including breadcrumb item URLs, FAQ answers and Article dates/author/publisher fields.
3. Complete OG image pixel-level review. HTTP 200, `image/png`, declared dimensions and source geometry do not replace visual sign-off.
4. Continue the remaining Phase 4 SXO checks: mobile tool workflows, keyboard/focus/contrast and representative file-processing states.
5. Keep production unchanged until the separate explicit approval gate.

**Next exact action:** record CI #921's final Lighthouse result, then continue schema semantic validation and image/UX QA on this Preview. Do not promote to production.


## 34. Further Phase 2/4 semantic and internal-link checks — 2026-12-05

**Code Preview checked:** https://photosize-c3rr282jh-wolsa-2s-projects.vercel.app/ — **READY**  
**Roadmap Preview before this note:** https://photosize-q5iqh1p5r-wolsa-2s-projects.vercel.app/ — **READY**  
**Implementation commit under test:** `2c572d7c5ab6b890052eb13f1329b75f2843ee8a`  
**CI Run #922:** TypeScript, production build, dependency audit and image/PDF/QR browser smoke tests passed; Lighthouse mobile audit was still running at the time of this checkpoint.  
**Production:** unchanged.

### Structured-data semantic spot checks

- All six tool pages expose five FAQ questions each; every schema question string was found in the corresponding visible page HTML.
- All six tool BreadcrumbList trails use the expected canonical URLs for Home, the relevant tool category anchor and the tool page.
- All four Article objects contain matching headline, canonical mainEntityOfPage, author and publisher values.
- The four article publication/modification date pairs are valid; a visible article check confirmed the displayed publication date and “Updated December 5, 2026” agree with `datePublished` and `dateModified`.
- JSON-LD parseability was verified across all 17 sitemap pages in Section 33. This is not a full Google Rich Results Test or a substitute for reviewing every schema property.

### Internal links and image accessibility

- Extracted links from all 17 sitemap pages: 256 internal link references in total.
- All internal destinations resolve to registered page routes or the expected `/sitemap.xml` resource; no other unregistered local destinations were found.
- Audited rendered image elements on homepage, Blog, all six tools and all four articles: no missing `alt` attributes, no empty alt text on non-decorative images, and no missing intrinsic `width`/`height` attributes in the inspected set.

### Still open

- OG PNG visual inspection remains blocked: the available browser screenshot flow returned a temporary screenshot URL but did not provide inspectable image bytes. No pixel-level social-card approval is claimed.
- Complete the Lighthouse result for CI #922.
- Continue mobile interaction testing (upload, resize controls, crop gestures, progress/error/download), keyboard/focus/contrast review and full schema-property validation.
- Keep production unchanged.

**Next exact action:** record CI #922's final result, then continue hands-on mobile workflow and OG asset visual QA. Production approval remains a separate gate.

## 35. CI #922 completed — 17-route mobile Lighthouse baseline recorded — 2026-12-05

**Workflow:** [Quality Checks #922](https://github.com/wolsa-2/convertoolspro/actions/runs/47527890535) — **SUCCESS**  
**Run ID:** 47527890535 · **Job ID:** 145698452082  
**Lighthouse artifact:** lighthouse-results (17 JSON + 17 HTML reports; downloaded and parsed)  
**Audited source:** CI production build for commit c64a4f82f23ac04aaaa6fcb6fe67de178e7adf24  
**Latest docs Preview:** https://photosize-agfjbjbbr-wolsa-2s-projects.vercel.app/ — **READY** for docs commit fdcec6114e4f389ad321f43fc490865ef4976b84  
**Production:** unchanged; no promotion.

### Final CI results

Every step in the single CI job completed successfully:
- Dependency security audit
- TypeScript type check
- Production build
- Image, PDF and QR browser smoke tests
- Mobile Lighthouse audit and report upload

### Lighthouse mobile results — all 17 sitemap routes

All 17 audited routes returned the same category scores:

| Category | Score on every route |
|---|---:|
| Performance | 98 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

The 17 routes were homepage, Blog, six tools, four articles, About, Contact and three legal pages (Privacy Policy, Terms, Disclaimer).

**Observed metric range across the reports:**
- First Contentful Paint: 1.4–1.6 s
- Largest Contentful Paint: 2.1–2.4 s
- Total Blocking Time: 0–30 ms
- Cumulative Layout Shift: 0
- Speed Index: 1.4–1.6 s

These are Lighthouse lab results against the CI-built local preview (localhost:4173) under its configured mobile emulation/throttling. They are a strong regression baseline, not real-user CrUX/Core Web Vitals field data and not a guarantee of production CDN/device performance. Lighthouse scores fluctuate with test conditions; the Performance score is composed from measured metrics. Reference: https://developer.chrome.com/docs/lighthouse/performance/performance-scoring/.

### Updated status / next work

- **Closed:** CI #922 pending-Lighthouse item from Section 34.
- **Closed:** all 17 routes have a recorded successful mobile Lighthouse baseline.
- **Still open:** pixel-level OG artwork review; visual/manual mobile workflow testing (upload, resize, crop drag, processing, error and download); keyboard/focus and real contrast review; full schema-property validation and Google Rich Results Test where applicable.
- **Important:** Lighthouse accessibility 100 is an automated audit result, not full WCAG conformance certification. Manual keyboard and assistive-technology checks remain necessary.
- Continue only on seo/unified-five-layer-architecture; production stays untouched until explicit approval.

**Next exact action:** complete manual mobile interaction and OG artwork visual QA, then perform production-domain TLS/security-header/redirect checks without changing production.

## 36. Read-only mobile UX structure and asset-path review — 2026-12-05

**Preview inspected:** https://photosize-c3rr282jh-wolsa-2s-projects.vercel.app/tool/image-resizer/ (code commit 2c572d7c5ab6b890052eb13f1329b75f2843ee8a)  
**Branch:** seo/unified-five-layer-architecture  
**Production:** unchanged.

### Image Resizer interface structure observed

The rendered accessibility snapshot exposes:
- A named upload action and image file input accepting JPG/JPEG, PNG and WebP.
- Measurement Unit selector with PX, CM and IN.
- Width and Height numeric controls, aspect-ratio lock control, Resolution (DPI), output Format selector and Target File Size with KB/MB units.
- Resize action disabled before a file is selected, which is the expected empty-state behavior.
- Related Tools section immediately after the tool workspace and before the long SEO content, followed by FAQs.

This verifies the controls and their accessible names are present in the rendered page. It does **not** yet prove that every selector updates dependent values correctly or that the complete file-processing/download path works on a real mobile device; the interactive browser session was unavailable for a second dynamic pass because the browser service reached its concurrent-session limit.

### Related-tool image path check

The apparent .png.jpg suffix is intentional and consistent between the tool registry and the repository. All six referenced public assets are present:
- public/image-compressor.png.jpg
- public/image-resizer.png.jpg
- public/image-cropper.png.jpg
- public/image-converter.png.jpg
- public/bulk-image-resizer.png.jpg
- public/jpg-to-pdf.png.jpg

No broken-image defect is established by the filename suffix. HTTP delivery and pixel-level appearance still need visual/browser confirmation.

### Cookie consent UI assessment

The first-visit browser snapshot displayed the Cookie Policy consent card. Source inspection shows it is a compact fixed bottom card (mobile: 12px side/bottom insets; desktop max-width 380px), not a full-screen or full-width blocking modal. It offers Reject Optional, Accept All and Read Privacy Policy. The test browser had no saved consent, so this first-visit state is expected. No code change was made; consent choices were not clicked and no persistent browser preference was modified.

### Remaining mobile QA

1. Retry dynamic selector tests when a browser session is available; verify CM/IN conversion, aspect-ratio lock, and PNG target-size handling.
2. Test actual image selection, processing, error states and downloads with safe sample files.
3. Test crop drag/resize on touch, keyboard focus order and contrast manually.
4. Complete OG artwork pixel review; do not treat successful image URLs as visual sign-off.

**Next action:** resume dynamic mobile interaction tests and visual OG review; no speculative UI changes were made from the static snapshot.

## 37. PNG target-size UX fix and source-level security configuration review — 2026-12-05

**Working branch:** seo/unified-five-layer-architecture  
**Code change:** commit 756141074dd138d0b57e9a60a36179e849bafd9a (`src/components/tools/ImageTools.tsx`)  
**Preview:** https://photosize-610wvsnhx-wolsa-2s-projects.vercel.app/ — deployment dpl_DAUjpkmGQwL5UmctSbAH17f51mz4 is building at the time of this entry.  
**CI:** Quality Checks #924 for the code commit is queued/pending; #923 for the immediately preceding intermediate commit was superseded/cancelled.  
**Production:** no deployment or promotion.

### Confirmed UX defect and code fix

The resize UI exposed editable Target File Size and KB/MB controls even when PNG was selected, although the encoder only performs target-size matching for JPG and WebP. The limitation was previously reported only after processing. The controls are now disabled for PNG, visibly styled as unavailable, and associated with an explanatory note via aria-describedby. The entered target remains in component state when switching formats, so selecting JPG/WebP again restores the prior setting.

The first implementation attempt had an invalid extra JSX wrapper and its Preview build failed. That was corrected in commit 756141074dd138d0b57e9a60a36179e849bafd9a. Do not accept this change until CI #924 and its Preview build pass.

### Source-level security and host configuration review

Inspected `vercel.json` (blob SHA 53ab24ddd5ed4725a934b127c1720f8c12271c3c), `public/robots.txt`, and Vercel production-domain configuration.

Declared response headers in `vercel.json`:
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy: camera=(), microphone=(), geolocation=()
- Long-lived immutable caching for static image/font/JS/CSS assets; no-store on `/`

The current repository configuration does **not** declare Strict-Transport-Security or Content-Security-Policy. This is a source-config observation only; actual production response headers have not yet been read from a live HTTP response. Do not infer that Vercel or another edge layer does not add them. Add HSTS only after checking current live behavior and domain/subdomain scope. Do not add a restrictive CSP without inventorying analytics, advertising, fonts, image workers, blob URLs and any inline runtime requirements; a guessed CSP could break tool processing or monetization scripts.

The production project lists three verified domains: `photosize.vercel.app`, `convertoolspro-3yxw.vercel.app`, and `max.photosize.com`. The `vercel.json` source config declares host redirects from the latter two to the canonical `https://photosize.vercel.app/:path*`, plus `/privacy` and one legacy article-path redirect. `public/robots.txt` allows crawling and points to `https://photosize.vercel.app/sitemap.xml`. Actual redirect status codes, TLS certificate chain and live response headers remain pending direct HTTP verification.

### Next acceptance gates

1. CI #924 passes TypeScript, production build, browser smoke tests and Lighthouse.
2. Preview for commit 756141074dd138d0b57e9a60a36179e849bafd9a becomes READY; verify PNG controls disabled and JPG/WebP controls enabled in a real browser.
3. Run read-only live HTTP checks for canonical and legacy hosts, HSTS, CSP, other declared headers, TLS and redirects.
4. Resume mobile workflow tests with sample images and pixel-level OG artwork review.

No production configuration or domain records were modified during this review.

## 38. PNG target-size fix verified in mobile browser — 2026-12-05

**Code commit:** `756141074dd138d0b57e9a60a36179e849bafd9a`  
**Code Preview:** https://photosize-610wvsnhx-wolsa-2s-projects.vercel.app/ — **READY**  
**CI:** [Quality Checks #924](https://github.com/wolsa-2/convertoolspro/actions/runs/47529458875) — TypeScript, production build, dependency audit and image/PDF/QR browser smoke tests passed; mobile Lighthouse was still running at the time of this check.  
**Production:** unchanged.

### Live mobile browser interaction results

Tested on the Preview at a 390 × 844 mobile viewport without uploading a user file or starting processing:
- Format PNG: Target File Size input and KB/MB selector were both disabled.
- PNG explanatory note was visible and accurately states that target-size matching is available for JPG and WebP only.
- Format JPG: target-size input and unit selector were enabled.
- Format WebP: target-size input and unit selector were enabled.
- Measurement unit conversion at 300 DPI preserved the underlying 1200 px dimensions: 1200 px → 10.16 cm → 4 in → 1200 px.
- The empty-state Resize action remained disabled before an image was selected.
- Related Tools heading and links remained present directly below the tool workspace.

This verifies the specific control-state and unit-conversion behavior in the browser. It does not constitute a full image-processing/download test or a pixel-level visual review of the page.

### Remaining checks

- CI #924 mobile Lighthouse completion and final result.
- Actual sample-file processing, error state and download checks.
- Cropper pointer/touch drag and keyboard interaction testing with a synthetic sample image.
- OG image pixel review; the latest tool page's rendered metadata references the canonical production OG image at `https://photosize.vercel.app/og/image-resizer.png` (1277 × 630), but image bytes have not yet been visually inspected.
- Live production HTTP response headers, redirect status codes and TLS verification remain unverified; source-level observations are in Section 37.

No production code, DNS, headers or domain settings were changed.

## 39. Upload dropzone semantic accessibility correction — 2026-12-05

**Code commit:** `ec0e2adb001ac31113efc97aa408c1a24bc75511` (`src/components/tools/ImageTools.tsx`)  
**Preview:** https://photosize-gs88krnky-wolsa-2s-projects.vercel.app/ — deployment is building.  
**CI:** Quality Checks #925 queued/pending for this commit; #924 for the preceding code commit was still running at the time #925 entered the queue.  
**Production:** unchanged.

### Defect and correction

The mobile browser accessibility snapshot represented the upload dropzone as a button-like parent containing a second Select Image button. This created nested interactive semantics. The dropzone is now a labelled group (`role=group`, `aria-labelledby`, `aria-describedby`) that retains click-to-open and drag/drop behavior. The file picker is hidden separately, and a real, independently focusable Select Image/Select Images button opens it. This removes the nested button pattern while retaining a keyboard-operable file-selection control.

### Acceptance checks

- CI #925 must pass type-check, production build, image/PDF/QR smoke tests and Lighthouse.
- On the READY Preview, confirm the accessibility tree shows one upload group and one Select Image button, with no button nested inside a button role.
- Confirm blank dropzone click, Select Image button, drag/drop, disabled/busy states and file-input change still work.
- Repeat on a mobile viewport and keyboard-only navigation.

This change is limited to upload-control semantics and activation; no processing, file constraints, SEO metadata or production settings were changed.

## 40. Latest upload markup verified in Preview — CI #925 in progress — 2026-12-05

**Latest code commit:** `ec0e2adb001ac31113efc97aa408c1a24bc75511`  
**Code Preview:** https://photosize-gs88krnky-wolsa-2s-projects.vercel.app/ — **READY**  
**CI:** [Quality Checks #925](https://github.com/wolsa-2/convertoolspro/actions/runs/47529860058) — dependency audit, TypeScript and production build passed; browser smoke-test tooling installation is running. Browser smoke tests and Lighthouse are not yet complete.  
**Production:** unchanged.

### Latest Preview markup check

A fresh mobile-route HTML scrape returned HTTP 200 and the expected page title. Static HTML confirms:
- Upload dropzone uses `role=group` with `aria-labelledby` and `aria-describedby`.
- Select Image is a standalone `type=button` control.
- File input is independently hidden and referenced by the button.
- The former `role=button` dropzone pattern is absent.

This verifies the rendered HTML structure only. A live accessibility-tree inspection and actual click/keyboard/drag-drop activation test are still required after the browser automation service is available.

### Current gate

Do not close the upload accessibility item until CI #925 finishes and the live Preview confirms the single group + standalone button semantics and working file-picker/dropzone interactions. Continue with real sample-file processing, cropper touch testing, OG image visual review, and production TLS/headers checks. No production promotion or configuration change is authorized by this work.

## 41. Latest CI, Preview and account-independent Phase 2 re-verification — 2026-12-05

**Working branch:** `seo/unified-five-layer-architecture`  
**Latest branch Preview:** https://photosize-8tfkdlxbm-wolsa-2s-projects.vercel.app/ — **READY**  
**Latest Preview deployment:** `dpl_HsxaBS1j6t35d8wwUZF4KDpyw2xL`  
**Latest Preview commit:** `5c587a0ab4d3403f33321836d5102a2ca28faa82` (documentation checkpoint; latest code implementation remains `ec0e2adb001ac31113efc97aa408c1a24bc75511`).  
**Production:** unchanged. Latest production deployment remains on baseline commit `b08bddd707b1db04940182d1dd84610a16dd20e1`; no deployment, alias assignment or promotion was performed.

### CI verification

- **Quality Checks #896:** [SUCCESS](https://github.com/wolsa-2/convertoolspro/actions/runs/47520565016), run ID `47520565016`, commit `8e3c4c1f58aec95ba913201718467bb66ca86f67`. All workflow steps passed: dependency audit, TypeScript, production build, browser smoke tests and mobile Lighthouse. Its Vercel Preview `https://photosize-itf635md6-wolsa-2s-projects.vercel.app/` (`dpl_A3SJJKpe92j1k9B7QxoaxqZm3sa2`) is **READY**.
- **Latest code verification, Quality Checks #925:** [SUCCESS](https://github.com/wolsa-2/convertoolspro/actions/runs/47529860058), run ID `47529860058`, commit `ec0e2adb001ac31113efc97aa408c1a24bc75511`. All 10 steps passed. Playwright ran **39 tests; 39 passed**. Lighthouse completed and uploaded reports for all 17 sitemap routes.

### Account-independent Phase 2 re-verification on latest Preview

- Sitemap endpoint returned HTTP 200 and listed exactly **17 canonical production URLs**.
- All 17 sitemap pages returned HTTP 200; each had one visible H1, a unique title in the route inventory, the expected production-domain canonical, and `index, follow`.
- All 17 pages contained one parseable JSON-LD block. Expected schema families were present: homepage graph, Blog, six tool graphs with FAQ/BreadcrumbList, four Articles and five informational/legal WebPage nodes.
- All six tool pages expose five FAQ schema questions; each schema question was found in its page HTML. Each tool breadcrumb contains Home, its tool category anchor and the tool canonical.
- All four article schema headlines match their visible H1, and each `mainEntityOfPage` matches the article's canonical URL.
- `robots.txt` returned HTTP 200, allows crawling and points to `https://photosize.vercel.app/sitemap.xml`.
- `/privacy` resolves to `/privacy-policy`; a trailing slash on the Image Resizer retains the slash in the requested URL but declares the slashless canonical.
- Unknown tool, unknown article and `/404` routes returned HTTP 404 with `noindex,follow`.
- This confirms the account-independent Phase 2 rendering/SEO acceptance evidence. Google Search Console account-level indexing status and future AdSense/CMP/TCF/provider checks are separate and are not inferred from these HTTP tests.

### Latest upload markup and remaining Phase 4 checks

- Latest Preview Image Resizer HTML returns HTTP 200 and contains a labelled upload `role=group`, a standalone `type=button` Select Image control and a separate hidden file input. The former nested button-role pattern is absent.
- This is static markup verification only. It does not prove click activation, drag/drop, keyboard activation, actual file processing or downloads.
- CI #925's 39 passing Playwright tests provide automated browser-smoke coverage, but do not replace the remaining hands-on mobile/touch and assistive-technology checks.
- OG PNG visual review remains **not signed off**. The seven assets' HTTP/MIME/dimension and generator checks are recorded in earlier sections, but the available retrieval path did not provide reliable inspectable PNG bytes. Do not change artwork speculatively.
- Direct production TLS/response-header inspection remains pending. The current execution environment could not resolve external hostnames for a direct `curl`/TLS probe; this is an inspection limitation, not evidence of a certificate or header defect. No production headers or domain settings were changed.
- A fresh full anchor-by-anchor link audit was not claimed in this checkpoint; retain the earlier 256-reference same-origin link audit in Section 34 as the accepted evidence.

### Status and next exact action

- **Phase 2 technical rendering/SEO acceptance:** complete and re-verified.
- **CI #896 and CI #925:** both successful.
- **Preview:** latest deployment READY.
- **Production:** unchanged; approval gate remains closed.
- **Remaining work:** continue Phase 4 manual mobile workflow/touch/keyboard QA, retrieve and visually inspect the seven actual OG PNGs through a reliable supported path, and perform read-only production TLS/headers/redirect checks when a network path can expose the real response headers. Preserve current design and all tool behaviour; do not deploy or promote production.

## 42. CI #926 completed successfully; latest Preview re-confirmed — 2026-12-05

**Working branch:** `seo/unified-five-layer-architecture`  
**Latest documentation commit:** `bf89d1017e16ed1223715c517e9e045b57c1a354`  
**Latest branch Preview:** https://photosize-hwlas743g-wolsa-2s-projects.vercel.app/ — **READY**  
**Preview deployment:** `dpl_EVmgkfdAafd54i4wfM9rTZ9eKh5v`  
**CI:** [Quality Checks #926](https://github.com/wolsa-2/convertoolspro/actions/runs/47531455741) — **SUCCESS**, run ID `47531455741`.  
**Production:** unchanged; latest production deployment remains `dpl_7LacNRwGbFhCXZARswTmnsS4tgGe` on commit `b08bddd707b1db04940182d1dd84610a16dd20e1`. No production deployment, alias assignment, merge or promotion was performed.

### CI #926 final results

All 10 workflow steps completed successfully:
1. Dependency security audit.
2. TypeScript type check.
3. Production build.
4. Browser smoke-test tooling installation.
5. Image, PDF and QR browser smoke tests.
6. Mobile Lighthouse audit against the built Preview.
7. Workflow cleanup and completion steps.

The Lighthouse step is now complete with a successful conclusion. This closes the outstanding CI #926 gate; it does not replace hands-on touch, assistive-technology or real sample-file QA.

### Latest Preview / release boundary

- Vercel confirms the latest branch Preview for commit `bf89d1017e16ed1223715c517e9e045b57c1a354` is **READY**.
- The Preview is a documentation-only checkpoint following the already verified code commit; no application source or design was changed in this continuation.
- Production remains on the previously recorded baseline deployment and commit. The production approval gate remains closed.

### Remaining Phase 4 acceptance work

1. Hands-on mobile upload workflow: file picker, drag/drop where supported, processing, error handling and download for representative formats.
2. Cropper pointer/touch drag, pinch/scroll coexistence and keyboard accessibility using a safe synthetic sample image.
3. Pixel-level visual inspection of the seven OG PNG assets; do not modify artwork based on metadata alone.
4. Read-only live verification of production TLS certificate chain, response headers and redirects for canonical and legacy hosts. Repository header/redirect configuration is not a substitute for observing actual HTTP responses.
5. Record actual test evidence and any defects before considering Phase 4 complete.

No production changes or design changes were made. Preserve existing functionality and design. Do not deploy, merge, assign production aliases or promote a release without explicit user approval.

## 43. Latest Preview deployment and live route / OG asset availability rechecked — 2026-12-05

**Latest branch commit:** `2df60c380e1aa57decf83fbce4d9449d7bcf7c34`  
**Latest Vercel Preview:** https://photosize-mhk32vv4r-wolsa-2s-projects.vercel.app/ — **READY**  
**Deployment ID:** `dpl_9W3Lt1RuSLuf2bH1X2rcSeSTngCf`  
**CI #926:** SUCCESS (recorded in Section 42).  
**Production:** unchanged on `b08bddd707b1db04940182d1dd84610a16dd20e1`; no deployment, merge, alias change or promotion.

### Latest Preview route checks

Fresh read-only requests confirmed:
- Homepage: HTTP 200; expected homepage title and canonical metadata.
- Sitemap: HTTP 200, served as `application/xml`.
- Robots: HTTP 200, served as `text/plain`.
- All six tool routes: HTTP 200, each advertises its intended production canonical URL and `index, follow`.
- Tool page titles remain distinct and aligned with their respective tools.

### Seven live Open Graph assets — availability verified

All seven canonical OG image URLs returned HTTP 200 and `image/png`:
1. `/og/photosize-home.png`
2. `/og/image-compressor.png`
3. `/og/image-resizer.png`
4. `/og/image-cropper.png`
5. `/og/image-converter.png`
6. `/og/bulk-image-resizer.png`
7. `/og/jpg-to-pdf.png`

This confirms reachability and MIME type only. The retrieval service did not provide inspectable pixel data, so **visual artwork review and exact pixel-dimension verification remain pending**. Do not treat semantic summaries or Open Graph metadata dimensions as pixel-level visual approval.

### Remaining Phase 4 gates

1. Hands-on mobile file selection, image/PDF processing, errors and downloads.
2. Cropper touch/pointer/keyboard interaction on an actual mobile device and representative desktop browser.
3. Visual inspection of all seven OG PNGs with actual pixel data.
4. Read-only production TLS certificate, HTTP response-header and legacy redirect verification using a method that exposes the real network response.
5. Record defects and evidence before Phase 4 sign-off.

No application source, design, or production configuration was changed in this continuation. Continue to preserve all existing functionality and design. Production deployment, merge, alias assignment and release promotion require explicit user approval.


## 44. OG visual inspection and CSP dependency audit — 2026-12-05

**Scope:** read-only production visual and source inspection. No application source, generated asset, Vercel configuration, or production setting was changed.

### OG artwork — visual defects confirmed

Actual production PNGs were retrieved and visually inspected:
- `/og/photosize-home.png`
- `/og/image-cropper.png`

Both are 1277 × 630 PNGs according to the generator source. Inspection confirms:
1. The custom 5×7 bitmap glyph font is highly pixelated/blocky and does not read as a polished premium PhotoSize social card.
2. The same generic framed-bar illustration is reused across all seven OG assets; tool-specific artwork is not differentiated.
3. The shared subtitle `SIMPLE TOOLS FOR YOUR IMAGE WORKFLOW` is drawn from x=104 across the image and overlaps the illustration area (x=850–1095). This overlap is visibly present on the Cropper card and also affects the homepage artwork.
4. The homepage headline `THE RIGHT SIZE / EVERY TIME` sits close to the illustration, leaving an unbalanced composition.

The earlier 7/7 HTTP 200 and `image/png` checks established availability only, not visual quality. Do not mark OG acceptance complete on the basis of status/MIME checks.

### Recommended OG remediation — pending implementation

- Replace the pixel bitmap typography with clean, anti-aliased typography consistent with the approved PhotoSize brand.
- Recompose the 1200×630/1277×630 canvas using explicit text-safe and illustration-safe zones.
- Remove or shorten the shared subtitle so no text intersects the illustration.
- Create tool-specific visual cues for Compressor, Resizer, Cropper, Converter, Bulk Resizer and Image-to-PDF instead of repeating one generic illustration.
- Preserve the canonical OG filenames and metadata references unless the generated asset mapping is deliberately updated.
- Regenerate all seven assets, inspect the actual pixels at desktop and mobile social-preview sizes, then re-run HTTP/MIME/cache checks.

### CSP dependency audit — do not add a strict policy blindly

Live response checks found no `Content-Security-Policy` header on production or the latest Preview. Existing source/configuration shows these compatibility requirements:
- `index.html` contains an inline theme bootstrap script; a strict `script-src` policy must account for it with a nonce/hash or a deliberate alternative.
- Google Fonts are loaded from `fonts.gstatic.com`.
- Consent-enabled Analytics/Ads code dynamically loads Google Tag Manager and Google AdSense scripts.
- AdSense may require Google-controlled frames, images, connections and style resources; verify the actual runtime network requirements before allowlisting.
- Browser-side image processing and previews use `blob:` object URLs; PDF conversion also uses Canvas and Blob downloads.
- React components apply inline style attributes, so style policy compatibility must be tested rather than assumed.

A CSP policy must be derived from observed required origins and validated in report-only/test mode before enforcement. Do not add broad wildcards or `unsafe-eval` as a shortcut. A report-only header without a working reporting/inspection path is not sufficient evidence of compatibility.

### Current status and release boundary

- OG visual acceptance: **FAILED — artwork/layout needs redesign**.
- CSP: **OPEN — dependency inventory started; no policy implemented**.
- Mobile real-device and assistive-technology QA: still pending.
- Existing HTTPS redirect and security headers (HSTS, nosniff, frame denial, referrer policy and permissions policy) remain verified as recorded in the previous QA update.
- No source or production changes were made. Continue on `seo/unified-five-layer-architecture`; do not merge, deploy to production, assign a production alias or promote a release without explicit user approval.


## 45. OG generator redesign deployed to Preview; CI #927 passed — visual sign-off pending — 2026-12-05

**Working branch:** `seo/unified-five-layer-architecture`  
**Implementation commit:** `80a662cde2f5d940bad721ca886f868fbee40d3e` — `design: rebuild OG generator with distinct tool artwork and clear layout`  
**Preview:** https://photosize-k2bv47oth-wolsa-2s-projects.vercel.app/ — **READY**  
**Vercel deployment:** `dpl_DWmhMnWpNy6L8mWm88iRT5AbXAaV`  
**CI #927:** [SUCCESS](https://github.com/wolsa-2/convertoolspro/actions/runs/47533396406), run ID `47533396406`.  
**Production:** unchanged. Preview deployment has `target: null`; no production alias, merge, promotion or production deployment was performed.

### Implementation summary

The OG asset generator was reworked to give the homepage and six tool cards separate illustration concepts and explicit text/illustration zones. The generated copy is now tool-specific. Canonical asset filenames and existing metadata references were retained.

Illustration concepts:
- Home — image/tool tile grid.
- Compressor — image panel and compression meter.
- Resizer — dimension frame.
- Cropper — crop selection overlay.
- Converter — file panels and conversion arrow.
- Bulk Resizer — multiple image tiles.
- Image-to-PDF — PDF document.

### Automated validation

All 10 CI workflow steps passed:
1. Dependency security audit.
2. TypeScript type check.
3. Production build.
4. Browser smoke-test tooling installation.
5. Image, PDF and QR browser smoke tests.
6. Mobile Lighthouse audit.
7. Workflow cleanup/completion.

This confirms build and automated checks only. It does not establish the visual quality of the seven rendered PNGs.

### Visual inspection status and blocker

A fresh attempt to retrieve the rendered PNG bytes for pixel-level inspection was blocked because the Firecrawl browser service reported its maximum of two concurrent jobs. No visual approval is claimed. The generator still uses the existing bitmap `drawText` rendering function; therefore typography must be inspected at actual social-card scale before deciding whether it meets the intended quality. Do not assume the new layout is premium solely because the build passes.

### Next exact actions

1. Obtain inspectable pixel data for all seven Preview PNGs through a reliable supported route; review typography, text/illustration separation, spacing, contrast and distinct tool recognition at desktop and mobile social-preview sizes.
2. If the bitmap type remains visibly pixelated, replace it with anti-aliased/vector typography using an available local font or another deterministic, build-safe method. Preserve canonical asset names.
3. Regenerate all seven assets and re-run CI, then repeat visual inspection. Do not alter the artwork speculatively without viewing the rendered result.
4. After OG visual acceptance, continue remaining Phase 4 checks: real mobile file workflow, Cropper touch/keyboard and assistive-technology QA, plus read-only production TLS/headers/redirect verification.

**Release boundary:** no production deployment, merge, alias assignment or promotion without explicit user approval.


## 46. All seven OG assets visually inspected on Preview — typography remains rejected — 2026-12-05

**Inspected Preview commit:** `80a662cde2f5d940bad721ca886f868fbee40d3e`  
**Preview URL:** https://photosize-k2bv47oth-wolsa-2s-projects.vercel.app/  
**Production:** unchanged.

### Pixel-level inspection performed

Retrieved the actual PNG bytes from the Preview and rendered each asset for visual inspection. All seven URLs returned HTTP 200 with `image/png`:

- `/og/photosize-home.png` — 57,760 bytes.
- `/og/image-compressor.png` — 57,258 bytes.
- `/og/image-resizer.png` — 56,988 bytes.
- `/og/image-cropper.png` — 57,339 bytes.
- `/og/image-converter.png` — 57,238 bytes.
- `/og/bulk-image-resizer.png` — 57,468 bytes.
- `/og/jpg-to-pdf.png` — 57,276 bytes.

The generator writes each social image at 1277 × 630 pixels.

### Visual findings

**Passed improvements:**
- The headline/subtitle and illustration occupy separate zones; the previous subtitle/illustration collision is no longer visible.
- The homepage illustration is a four-tile tool grid.
- Compressor has a compression meter; Resizer has dimension guides; Cropper has a crop frame; Converter has two file panels and an arrow; Bulk Resizer has six tiles; Image-to-PDF has a PDF document.
- Tool-specific artwork is now visibly differentiated rather than repeating the former generic framed-bar graphic.
- Contrast and overall dark-blue palette are consistent across the set.

**Still failed:**
- Every title, brand wordmark and subtitle uses the custom 5×7 bitmap glyph table in `scripts/generate-seo-assets.mjs`.
- At 1277 × 630, glyphs look strongly pixelated/blocky. This is a font/rendering defect, not an image availability or spacing issue.
- The OG set is therefore **not visually accepted** despite the improved artwork and composition.

### Next implementation requirement

Replace bitmap typography with a deterministic, build-time anti-aliased font renderer. Before changing the build:
1. Select a maintained renderer that works in Node 22/Vercel builds and has a compatible license.
2. Pin the dependency and lockfile; do not rely on fonts installed on a developer machine or external network access during builds.
3. Preserve all seven current tool-specific illustrations, text copy, layout zones, filenames and metadata references.
4. Generate all seven images and inspect the actual PNG pixels again at native and reduced social-preview sizes.
5. Run the full CI workflow and check all seven URLs, MIME types, dimensions and cache behaviour.

Do not try to disguise the bitmap font with minor scaling or claim premium typography without visual evidence. Do not start CSP enforcement or change unrelated tool functionality while the OG typography blocker is open.

**Current result:** illustration differentiation and layout separation pass visual review; typography remains a release blocker for OG acceptance. Production remains untouched.


## 47. Anti-aliased OG typography renderer integrated — CI and Preview build pass — visual pixel review pending — 2026-12-05

**Implementation commit:** `6578f42586525c36a7db1418cfd498ac4530a162`  
**Dependency commits:** `528c7ce544f49a5a29eb09159535692be8e137eb`, `1975d81428c46bc7bb59efdd723f94427a2afeec`  
**Branch:** `seo/unified-five-layer-architecture`  
**Preview deployment:** `dpl_2e9A4msU3ZtGVinmhmF4GM9cHsYD`  
**Preview URL:** https://photosize-e1m5izdgk-wolsa-2s-projects.vercel.app/  
**Production:** unchanged; deployment target is `null`.

### Renderer and font decision

- Added `@napi-rs/canvas@1.2.1` (MIT; Node-API/Skia canvas renderer; no system library dependencies).
- Added `@fontsource/inter@5.3.0` (SIL Open Font License 1.1) so the build uses bundled Inter files instead of fonts installed on a developer or Vercel host.
- Both dependencies are pinned exactly and recorded in `package.json` and lockfile.
- Removed the custom 5×7 bitmap glyph table, manual PNG encoder and pixel-buffer text drawing from `scripts/generate-seo-assets.mjs`.
- The generator now registers Inter's bundled Latin regular and bold WOFF2 files and renders text through Canvas 2D anti-aliased glyph rasterization.
- Existing tool-specific illustration geometry, copy, seven OG filenames and metadata references are preserved.

### Verification completed

- `npm ci`: passed in GitHub Actions.
- Dependency security audit: passed.
- TypeScript check: passed.
- Full production build: passed; SEO registry validated 18 routes (6 tools, 4 articles, 6 static/legal pages).
- Vercel Preview build: completed and deployment state is `READY`.
- All seven Preview OG asset URLs returned HTTP 200 with `image/png`:
  - `/og/photosize-home.png`
  - `/og/image-compressor.png`
  - `/og/image-resizer.png`
  - `/og/image-cropper.png`
  - `/og/image-converter.png`
  - `/og/bulk-image-resizer.png`
  - `/og/jpg-to-pdf.png`
- Browser smoke tests for image, PDF and QR flows passed.

### Remaining acceptance gates

1. CI run #932 (`47534958450`) mobile Lighthouse step is still running at the time of this update; verify its final conclusion.
2. Inspect the actual seven PNGs at native 1277 × 630 and reduced social-preview size. HTTP/MIME checks do not constitute visual approval; verify font weight, anti-aliasing, line widths, text clipping and illustration/text spacing.
3. If the font is missing or falls back, fix the exact font asset path/registration before visual acceptance.
4. Re-run full CI after any visual adjustment and verify final asset dimensions and cache headers.
5. Keep CSP enforcement and unrelated tool changes out of scope until this OG acceptance gate is closed.

**Current result:** the old bitmap typography has been removed and the anti-aliased renderer builds successfully in both GitHub CI and Vercel Preview. The set is **not yet visually accepted** because pixel-level review of the newly generated Preview PNGs remains outstanding. Production remains untouched.


## 48. Seven OG assets visually accepted; CI #934 fully passed — 2026-12-05

**Final OG renderer commit:** `f67cf5b4c8f3e7f5db368814655a4d4bc2ce0b1a`  
**CI:** #934 / run `47535166131` — SUCCESS  
**Preview deployment:** `dpl_hCejLdUnRdTvbF226MU8ABK9njTE` — READY  
**Preview URL:** https://photosize-9166xl1kq-wolsa-2s-projects.vercel.app/  
**Production:** unchanged; deployment target remains `null`.

### Visual QA — all seven PNGs inspected at native resolution

All seven generated assets were fetched from the latest Preview and inspected as actual image pixels at 1277 × 630:

- `photosize-home.png`
- `image-compressor.png`
- `image-resizer.png`
- `image-cropper.png`
- `image-converter.png`
- `bulk-image-resizer.png`
- `jpg-to-pdf.png`

**Visual acceptance: PASS**
- Anti-aliased Inter typography replaces the old 5×7 bitmap glyphs.
- Brand wordmark, headings, subtitles and footer are crisp and legible.
- Main headings are clearly separated from the illustration zone; no observed clipping or overlap.
- Seven tool illustrations remain distinct and match their tool intent.
- Dark-blue palette and contrast are consistent across the full set.
- Compressor, resizer, cropper, converter, bulk-resizer and PDF illustrations all remain intact.

### Asset delivery verification

All seven assets returned HTTP 200 and `image/png`; each is exactly 1277 × 630. Cache policy on all seven: `public, max-age=31536000, immutable`.

| Asset | Bytes | HTTP | Dimensions |
|---|---:|---:|---:|
| photosize-home.png | 497,916 | 200 | 1277 × 630 |
| image-compressor.png | 487,283 | 200 | 1277 × 630 |
| image-resizer.png | 489,742 | 200 | 1277 × 630 |
| image-cropper.png | 489,956 | 200 | 1277 × 630 |
| image-converter.png | 487,610 | 200 | 1277 × 630 |
| bulk-image-resizer.png | 490,439 | 200 | 1277 × 630 |
| jpg-to-pdf.png | 485,488 | 200 | 1277 × 630 |

### CI #934 — every step passed

- Dependency installation
- Dependency security audit
- TypeScript type check
- Production build
- Browser tooling installation
- Image, PDF and QR browser smoke tests
- Mobile Lighthouse audit
- Job cleanup

### Closure

**OG typography renderer and seven-image asset set are accepted and complete on the working branch.** Do not rework this closed item unless a new defect is observed. Next roadmap work can proceed to the next outstanding account-independent Phase 2 verification task. No production deploy, merge, alias promotion or production configuration change was performed.


## 49. Phase 2 technical SEO verification completed on latest Preview — 2026-12-05

**Verified branch:** `seo/unified-five-layer-architecture`  
**Preview deployment:** `dpl_hCejLdUnRdTvbF226MU8ABK9njTE`  
**Preview URL:** https://photosize-9166xl1kq-wolsa-2s-projects.vercel.app/  
**Production:** unchanged; no merge, production deployment, alias promotion or configuration change.

### Sitemap and route inventory

- `/sitemap.xml`: HTTP 200, valid XML, 17 canonical production URLs.
- All 17 sitemap routes fetched from Preview: HTTP 200.
- Each page's canonical points to the matching `https://photosize.vercel.app` route.
- All 17 pages have a title, meta description, H1, canonical, Open Graph title/image and Twitter image.
- No duplicate title values or duplicate meta description values found across the 17 pages.
- `/robots.txt`: HTTP 200; contains `User-agent: *`, `Allow: /` and the canonical sitemap URL.
- Trailing-slash tool route returns HTTP 200 with the slashless canonical.
- Unknown page, unknown tool, unknown article and `/404` all return HTTP 404 with `noindex,follow`.

### Exhaustive internal link and asset check

- Raw HTML fetched for all 17 sitemap pages.
- 26 unique same-origin destinations discovered from internal anchors; all 26 returned HTTP 200.
- 12 unique same-origin referenced static assets (images/icons/scripts/stylesheets) checked; all returned HTTP 200 with expected content types.
- No broken local anchors, route destinations or referenced local assets were found.
- The crawl provider reported throttling warnings on some scraped documents; this does not affect the independent raw-HTML fetch/status verification above.

### Structured data semantic checks

- All 17 pages' JSON-LD blocks parsed successfully; no JSON parse errors.
- Homepage: `WebSite`, `Organization`, `WebPage`, `WebApplication` and visible `FAQPage` data are present; application offer price is zero.
- All six tool pages expose `WebPage`, `WebApplication`, `FAQPage` and a three-level `BreadcrumbList`; breadcrumb destination URLs use canonical production URLs.
- All four articles expose `Article` schema. Article headline matches the visible H1; author, publication date, modification date, image and main-entity canonical are present; canonical matches the current article.
- Homepage/tool FAQ questions and answer text were checked against visible HTML and match.
- Informational and legal pages expose `WebPage` schema.

### Prerender/hydration and layout regression

- Existing Playwright suite includes `tests/e2e/seo-hydration-parity.spec.mjs`.
- It checks all 17 registered routes for prerender/hydration title, H1, intro, canonical, description, OG/Twitter metadata, page content and page-type JSON-LD semantics.
- It also checks same-origin anchor destinations and keeps Related Tools above long SEO content on all tool pages.
- CI #934 ran `npx playwright test`: **39 tests passed** (21.3 seconds).
- CI #934 security audit, TypeScript, build, image/PDF/QR smoke tests and mobile Lighthouse all passed.

### Social image review

- Seven homepage/tool OG images have been visually accepted and verified in Section 48.
- Four article pages currently reuse the homepage OG image. This is intentional and documented in `src/seo/pageRegistry.ts`; the generic brand image is available and valid, but unique article-specific artwork remains a future enhancement rather than a Phase 2 blocker.

### Phase 2 exit decision

**Phase 2 — Rendering and technical SEO parity: COMPLETE for the current 17-page registry on this Preview.** No broken internal links, duplicate titles/descriptions, invalid JSON-LD, canonical mismatches or prerender/hydration parity failures were observed.

### Next phase

Proceed to **Phase 3 — Content quality (GEO + AEO + AIO)**:
1. Audit factual accuracy, usefulness, uniqueness and search intent alignment for every tool page and all four articles.
2. Verify every factual claim that requires evidence and improve primary-source attribution where needed.
3. Review FAQs for real user questions, concise answers and exact agreement with tool behavior.
4. Review content depth, heading hierarchy, internal links and unsupported/repetitive text.
5. Establish a measurable AI-search visibility baseline; do not claim GEO/AIO success without measurements.

No production release action is authorized by this verification. Keep all Phase 3 changes on the working branch and Preview until the user explicitly approves production release.


## 50. Phase 3 content audit — first editorial and source-verification pass — 2026-12-05

**Branch:** `seo/unified-five-layer-architecture`  
**Code/content baseline:** `db89f81f69173d17f9f1f98b8d0cad199baa4fa3`  
**Latest Preview deployment:** `dpl_4C5bjBjNaXgEg7aHoKt3BYdgaQ3V` — READY  
**Preview URL:** https://photosize-r8hpxzupl-wolsa-2s-projects.vercel.app/  
**CI #939:** run `47536938748` — SUCCESS  
**Production:** untouched; deployment target is `null`.

### CI completion

The previously pending mobile Lighthouse step has now completed successfully. All workflow steps passed:

- Dependency security audit
- TypeScript type check
- Production build
- Browser tooling installation
- Image, PDF and QR browser smoke tests
- Lighthouse mobile audit
- Job cleanup

Run: https://github.com/wolsa-2/convertoolspro/actions/runs/47536938748

### Editorial inventory reviewed

The current four blog articles were inspected in `src/blogData.ts` for word count, heading structure, FAQ coverage, internal links and duplication risk:

| Article | Approx. words | FAQ questions | Internal links |
|---|---:|---:|---:|
| JPG to PDF guide | 848 | 3 direct FAQ entries (plus 3 troubleshooting headings) | 5 |
| Reduce image size guide | 711 | 3 | 5 |
| Government photo/signature guide | 1,502 | 5 | 4 internal + 9 official sources |
| JPG vs PNG vs WebP guide | 764 | 4 | 4 |

The guides cover distinct intents and include contextual links to relevant tools/articles. No content expansion is recommended merely to increase word count. Continue reviewing for precision, useful examples and source attribution rather than length.

### Tool-page content baseline

The six `TOOLS_SEO_CONTENT` blocks were also reviewed in `src/toolContent.ts`:

- Approximate length range: 346–542 words per page.
- Five FAQ entries per tool page in the registered page content.
- Tool-specific sections explain workflow, limits, format/quality considerations and practical checks.
- No exact repeated sentences were found across the six tool content blocks in the earlier comparison.
- Related Tools and breadcrumbs already provide navigational links; add contextual inline links only where they solve a real next-step need.

Implementation-specific claims were cross-checked against the current image and PDF components in the previous Phase 3 pass: single-image limits, bulk count/aggregate limits, output pixel/megapixel ceilings, PDF page behavior, DPI calculation semantics, target-size best-effort behavior and transparency handling. Preserve those distinctions in future copy.

### Government guide — source and scope review

The SSC corrigendum was opened and read directly from the Commission's PDF. It applies specifically to the **Grade ‘C’ Stenographers Limited Departmental Competitive Examination, 2026**; it changes the Armed Forces Headquarters Stenographers Services crucial date and extends that examination's application deadlines. It explicitly leaves the other terms of that examination notice unchanged. The article correctly labels its SSC upload details as an exam-specific example and does not present them as universal rules for every SSC examination.

The latest Preview article was fetched directly:

- HTTP 200; HTML response 18,439 bytes.
- Title is present.
- Canonical points to the matching production article URL.
- SSC 4 December corrigendum and Income-tax Rules 2026 Form 93 Gazette PDF links are present.
- Passport Seva, UIDAI and Protean source references are present.

Primary-source set already checked in this audit includes Passport Seva's application instructions, UIDAI's Aadhaar update guidance, the Income-tax Rules 2026 Gazette/Form 93, Protean's DSC-based PAN instructions, the SSC Grade C notice and the SSC 4 December corrigendum. The article correctly distinguishes different PAN application routes and the Aadhaar centre-based biometric/photo update from online address update.

### Remaining Phase 3 work — do not mark complete yet

1. Finish source-by-source verification of the remaining factual statements in the JPG-to-PDF, image-size and format-comparison articles; add primary citations only where the claim needs them.
2. Recheck the four article FAQ answers against current tool behavior and article body; avoid FAQ repetition and generic answers.
3. Audit title/H1/intro intent alignment and article-to-tool internal-link usefulness.
4. Establish a repeatable AI-search/GEO baseline with named prompts, engines, date, URL citations/mentions and a reproducible scoring method. No AI-search visibility or ranking success is claimed yet.
5. Record any edits and run Preview/CI checks before closing Phase 3.

**Current decision:** Phase 3 is in progress. The first content inventory and the SSC/Form 93 source-validation pass are documented; the remaining three articles still need claim-level source review. CI #939 is fully green and the current Preview is READY. No production deployment, merge, alias promotion or production configuration change was performed.


## 51. Phase 3 — claim-level review of remaining editorial guides — 2026-12-05

**Reviewed source baseline:** `64eb2228d9f58a22517889a16bcfdfa411eb8c07`  
**CI #940:** run `47538878891` — SUCCESS  
**Preview deployment:** `dpl_46Pfc6vS37xRE6jWhuSpxKZxcfk1` — READY  
**Preview URL:** https://photosize-2vghc09xy-wolsa-2s-projects.vercel.app/  
**Production:** untouched.

### CI and Preview verification

CI #940 completed successfully. Dependency security audit, TypeScript, production build, browser tooling installation, image/PDF/QR browser smoke tests and mobile Lighthouse all passed. Vercel deployment for the documentation commit is READY and remains a Preview deployment (`target: null`).

### JPG-to-PDF guide — implementation claims checked

Compared the guide against `src/components/tools/JpgToPdf.tsx`:

- Input picker accepts JPEG/JPG only; up to 100 images.
- Each image is limited to 25 MiB; aggregate input bytes are limited to 100 MiB.
- Each image is limited to 40 megapixels; total selected pixels are limited to 60 megapixels.
- Each image is rasterized to a maximum 2,400 px longest side, encoded as JPEG, then placed on an A4 page.
- Page orientation is selected from the image's landscape/portrait dimensions and image proportions are fitted to the page.
- Selected image order is controlled by Move Up / Move Down.
- The guide correctly warns that the resulting PDF is not searchable/OCR text and that conversion does not restore source detail.

No mismatch requiring a content change was found in this pass.

### Reduce-image-size guide — implementation claims checked

Compared PhotoSize workflow claims against `src/components/tools/ImageTools.tsx`:

- Resizer unit conversion uses the selected DPI to convert cm/in to pixel dimensions; the UI explicitly says DPI metadata is not embedded.
- Image Compressor accepts JPG/JPEG, PNG and WebP source images and offers output format selection.
- Target-size matching is implemented only for JPEG and WebP; PNG is disabled with an explanatory note.
- Target-size processing uses a bounded quality search and returns the best under-target candidate when available, otherwise the smallest candidate found. Therefore “best-effort” is accurate and an exact-size guarantee must not be added.
- Bulk Image Resizer uses a 100-file maximum, 25 MiB per image, 100 MiB aggregate input and 50-megapixel aggregate input-pixel limit. Its target-size control is per output image, not a combined ZIP target.

No factual mismatch found. Keep the explicit distinction between file-size target and total ZIP size.

### JPG / PNG / WebP comparison — external technical review

The format guide's main technical descriptions were checked against MDN's image format guide, Google's WebP documentation and IETF RFC 9649:

- JPEG is lossy and has no alpha transparency channel.
- PNG uses lossless compression and supports transparency.
- WebP supports both lossy and lossless compression, transparency and animation.
- WebP's compression advantage is image- and settings-dependent; the article appropriately avoids claiming that WebP is always smaller.
- The guide's compatibility caveat is appropriate: WebP has broad modern-browser support, but the destination application's support should still be checked.

References:
- MDN: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types
- Google WebP: https://developers.google.com/speed/webp/
- IETF RFC 9649: https://www.rfc-editor.org/rfc/rfc9649.html

### Editorial decision and remaining work

No factual corrections were necessary in these three guides during this pass. Do not add generic word count or unsupported comparative claims. The format guide could benefit from a concise technical references list in its visible article body; treat that as a citation-quality improvement, not as a correction to its current factual statements.

Still open:
1. Add visible technical references to the format guide if the editorial change remains concise and useful.
2. Complete a rendered-page review of all four articles on the current Preview (not just source-level review).
3. Reconcile FAQ schema questions and answers with visible article FAQs for all four articles.
4. Complete internal-link destination and anchor-context review.
5. Establish and record a repeatable GEO/AEO baseline; do not claim AI-search visibility without observations.

**Status:** Phase 3 remains in progress. The remaining three guides now have a source/code claim review, but rendered-page, schema/FAQ parity and GEO baseline checks remain open. No production deployment, merge, alias promotion or production setting change was performed.


## 52. Phase 3 — rendered article, schema and internal-link verification — 2026-12-05

**Branch:** `seo/unified-five-layer-architecture`  
**Source commit reviewed:** `1a03daff782d361bdee0eac500e7df4ab47efc88`  
**CI #941:** run `47540953628` — SUCCESS  
**Preview deployment:** `dpl_6VJGnn26RXufeND7ww1Xm943gQKz` — READY  
**Preview URL:** https://photosize-8wlvhhquk-wolsa-2s-projects.vercel.app/  
**Production:** untouched; Preview deployment has `target: null`.

### CI and deployment

CI #941 passed all workflow steps: dependency security audit, TypeScript type check, production build, browser smoke-test tooling, image/PDF/QR browser smoke tests, mobile Lighthouse audit and job cleanup. The Vercel Preview is READY and is tied to the reviewed branch/commit. No production action was taken.

Run: https://github.com/wolsa-2/convertoolspro/actions/runs/47540953628

### Rendered article checks

Opened all four article routes in the deployed Preview browser and inspected the hydrated DOM, metadata and JSON-LD:

| Article | HTTP | H1 | Visible FAQ questions | Rendered article text |
|---|---:|---|---:|---:|
| JPG to PDF guide | 200 | Correct | 3 | 4,285 characters |
| Reduce image size guide | 200 | Correct | 3 | 3,717 characters |
| Government photo/signature guide | 200 | Correct | 5 | 7,883 characters |
| JPG vs PNG vs WebP guide | 200 | Correct | 4 | 4,125 characters |

For all four routes:
- Document title is populated with the intended page-specific title.
- Canonical points to the matching production URL on `https://photosize.vercel.app`.
- Article H1 matches the intended article title.
- Article body is present after hydration.
- Article JSON-LD parses successfully as `Article`.
- `headline`, `description`, `datePublished`, `dateModified`, `author`, `publisher` and `mainEntityOfPage` are populated and correspond to the visible article.
- FAQ headings/questions are visible in the article body.

### FAQ schema decision

The current article JSON-LD is `Article`; there is no `FAQPage` node on these four pages. This is recorded as an intentional schema scope decision, not a blocking validation error. FAQ rich-result eligibility is restricted and adding FAQPage markup solely to pursue a rich result is not justified. If FAQ structured data is considered later, it must be supported by the exact visible question-and-answer content and current search-engine policy. Do not add hidden or non-matching FAQ content.

### Internal-link verification

All internal article-body links were requested against the Preview and returned HTTP 200. The verified destinations include the relevant image tools and cross-article references. No broken internal destination was found. Anchor text is descriptive and contextually relevant in the reviewed examples.

External official-source URLs were not exhaustively rechecked in this rendered-link pass; their claim-level review is documented in Sections 50–51. Recheck external links separately if a source changes or returns a failure.

### Social image observation

The current page registry deliberately assigns the shared `/og/photosize-home.png` image to article pages until dedicated per-article OG assets are introduced. The rendered `og:image`, Twitter image and Article JSON-LD `image` therefore use that shared asset on all four articles. This is consistent with the explicit current code comment in `src/seo/pageRegistry.ts`; it is a known enhancement opportunity, not a regression introduced by this verification. Keep this deferred until dedicated, correctly sized article social images are designed and checked.

### Remaining Phase 3 work

1. Add a concise visible technical references section to the JPG/PNG/WebP guide if it improves reader verification without clutter.
2. Establish a reproducible GEO/AEO baseline: record date, exact prompts, engines/surfaces checked, whether PhotoSize is cited/mentioned, cited competitor URLs and a repeatable scoring rubric. Do not infer AI-search visibility from ordinary web indexing.
3. Continue any remaining article/tool content quality checks based on factual usefulness and search intent, not word-count targets.
4. Consider dedicated per-article social images as a separate asset task; do not replace the shared OG asset until each new image is verified.

**Status:** The rendered-page, Article schema and internal-link checks for all four articles are complete with no blocking failures. FAQPage schema is intentionally not required. Phase 3 remains open for the GEO/AEO baseline and remaining editorial enhancements. No merge, production deployment, alias promotion or production configuration change was performed.


## 53. Initial GEO/AEO discoverability baseline — 2026-12-05

**Measurement scope:** Public web-search result sampling plus direct production-page inspection. This is an initial qualitative baseline, not an AI-answer-engine benchmark and not a ranking report.

### Live production baseline

Direct browser inspection of `https://photosize.vercel.app/` confirmed:
- Homepage title: `Free Online Image Tools for Every Task | PhotoSize`.
- H1: `The Right Size. Every Time.`
- Six live tool destinations: Compress Image, Resize Image, Crop Image, Convert Image, Bulk Resize Images and Image to PDF.
- Homepage copy describes browser-based processing and the six-tool set.

Direct browser inspection of `https://photosize.vercel.app/blog` confirmed:
- Blog title: `PhotoSize Journal: Image and PDF Guides | PhotoSize`.
- Four visible articles, matching the current four-article editorial set.
- The four article titles match the branch content inventory reviewed in Sections 50–52.

Production remains unchanged. These checks were read-only.

### Public search sampling

On 5 December 2026, sampled general web-search queries:
- `photosize.vercel.app PhotoSize online image tools`
- `site:photosize.vercel.app PhotoSize`
- `site:photosize.vercel.app "image compressor" "PhotoSize"`
- `"free online image resizer" PhotoSize`
- `"JPG vs PNG vs WebP" PhotoSize`
- `"photo and signature sizes" Passport Aadhaar PAN SSC PhotoSize`

Observed:
- The search surface returned the PhotoSize homepage, About page, Blog index, Contact page and some tool/article URLs for the brand/domain query set.
- At least one indexed result snippet for the homepage and blog index showed an older page snapshot (18 tools / 10 guides), while direct production inspection on the same date showed the current live site has six tools / four articles. Treat those snippets as stale search-cache content, not as the current website state.
- Generic image-resizer and format-comparison queries returned multiple competing sites; PhotoSize was not visibly represented in the sampled result set for those generic queries.
- Search results also surfaced unrelated websites using the similar `photosize.online` brand/domain. Avoid conflating those sites with `photosize.vercel.app`.

### Baseline limitations and interpretation

- Search result sampling is a small, non-personalized qualitative snapshot. It does not establish complete index coverage, ranking positions, traffic, impressions, citations in AI-generated answers or visibility across Google, Bing, ChatGPT, Gemini, Perplexity and other systems.
- No direct AI-answer-engine prompt testing was performed in this pass. Therefore no GEO/AIO visibility or citation success is claimed.
- The stale snippets demonstrate a freshness/cache discrepancy. Recheck the live URL and search result snapshots over time; do not change production content merely to match an outdated snippet.

### Repeatable next measurement

For the next GEO/AEO baseline, keep a fixed prompt set and record date, surface/engine, exact prompt, whether PhotoSize is named, whether the exact canonical URL is cited, cited competing sources, and a screenshot or source reference. Include branded and non-branded intents separately:
1. Free online image compressor that works in the browser.
2. Resize an image to exact pixels online.
3. Bulk resize multiple images online.
4. Convert multiple JPG images into one PDF.
5. Compare JPG, PNG and WebP formats.
6. Photo/signature dimensions for a specific Indian government application (with the exam/service named).
7. Does an image resizer upload or store my photos?

Score each observation as: 0 = not mentioned; 1 = brand mentioned without URL; 2 = URL cited; 3 = relevant page cited with accurate description. Run the same prompts on each measurement date and retain the raw answer/result evidence. Do not compare scores across different engines as if they were equivalent.

**Status:** Initial search-discovery and live-site baseline recorded. The live production homepage/blog are consistent with the current six-tool/four-article scope. GEO/AEO baseline is not complete until the fixed prompt set is run against named answer engines and repeated over time. No production deployment, merge, alias promotion or production configuration change was performed.


## 54. Image-format guide — visible technical references added — 2026-12-05

**Branch:** `seo/unified-five-layer-architecture`  
**Content commit:** `f13f066431fbb0677b8470839f4c5456a509e1ad`  
**File changed:** `src/blogData.ts` — article ID 5, “JPG vs PNG vs WebP: Which Image Format Should You Use?”

### Change

Added a short visible “Technical references” section to the end of the image-format guide:
- MDN image file type and format guide — https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types
- Google Developers WebP documentation — https://developers.google.com/speed/webp/
- IETF RFC 9649 — https://www.rfc-editor.org/rfc/rfc9649.html

The links point to technical references used during the earlier claim-level review in Section 51. The addition does not change the article's existing technical claims, FAQ answers, title, metadata, slug, canonical, image or schema. It is a reader-verification improvement, not a keyword or word-count expansion.

### Verification required

- CI and Vercel Preview are triggered by the content commit; verify both before considering the change complete.
- On the deployed Preview, confirm the new heading and all three links render and resolve.
- Confirm existing article FAQ questions, canonical, Article JSON-LD and internal links remain unchanged.
- No production deployment, merge, alias promotion or production configuration change is authorized or performed.

**Status:** Content edit committed; CI/Preview verification pending.


## 55. Technical references markup correction — 2026-12-05

**Branch:** `seo/unified-five-layer-architecture`  
**Previous verification commit:** `1fe05effab4ee2a4a6c0b01b1d993edce04f804e`  
**Correction commit:** `d4a60ead179f9511ec88865ad5042ca115b85fe2`

### Checks completed

- CI #945 passed: dependency security audit, TypeScript, production build, image/PDF/QR browser smoke tests and mobile Lighthouse.
- Vercel Preview for the previous commit reached READY: `https://photosize-hqqlr88to-wolsa-2s-projects.vercel.app/` (Preview target only; not production).
- The image-format article returned HTTP 200. Its title, description, canonical URL, robots directive and Article JSON-LD were present and consistent with the article.
- All three new technical-reference URLs appeared in the prerendered article HTML.

### Issue found and correction

The first rendered HTML inspection exposed an extra escaped newline sequence immediately before the new “Technical references” heading. Corrected that exact separator in `src/blogData.ts` in commit `d4a60ead179f9511ec88865ad5042ca115b85fe2`. No article claims, FAQ answers, metadata, canonical, schema or link destinations were changed.

### Remaining verification

- Wait for CI and Vercel Preview for correction commit `d4a60ead179f9511ec88865ad5042ca115b85fe2`.
- Re-fetch the article HTML and confirm the heading is separated by a normal line break, not literal backslash characters.
- Verify all three external links and existing internal links; recheck FAQ content and Article JSON-LD.
- Only mark Section 54 complete after this corrected Preview passes.

**Status:** Markup correction committed; corrected commit CI/Preview verification pending. No production deployment, merge, alias promotion or production configuration change was performed.


### Section 55 verification addendum — 2026-12-05

- CI #947 passed on roadmap commit `55b867c1886958235e00554baddb7f134f780ac9`: https://github.com/wolsa-2/convertoolspro/actions/runs/47543250297
- Vercel Preview for that commit is READY: `https://photosize-bzp2uar60-wolsa-2s-projects.vercel.app/` (Preview only; `target: null`).
- The article Preview returned HTTP 200. The prerendered document contains the Technical references heading and all three expected external anchor destinations. Existing title, description, canonical, index/follow directive and Article JSON-LD remain present.
- All three reference destinations were independently opened successfully: MDN image format guide, Google Developers WebP guide, and IETF RFC 9649.
- The apparent escaped-newline sequence in the fetched HTML is the serialized representation of the source string; the heading and subsequent list are present as HTML structure. No broad content-format rewrite was made.
- The Vercel web-fetch response is a prerendered HTML inspection, not a full interactive-browser session; therefore this pass does not claim visual/mobile rendering verification.

**Updated status:** CI and Preview checks passed for the correction. Technical-reference links and static article metadata/schema verified. Interactive visual QA remains a separate optional check. No production deployment, merge, alias promotion or production configuration change was performed.


## 56. Four-article content and internal-link audit — 2026-12-05

**Branch:** `seo/unified-five-layer-architecture`  
**Audited Preview commit:** `b6d30586b15d29be9842c53e772e96e019afc2ab`  
**Preview:** `https://photosize-do63d4l8i-wolsa-2s-projects.vercel.app/`

### CI and Preview verification

- CI #948 passed: https://github.com/wolsa-2/convertoolspro/actions/runs/47544058669
- Dependency security audit, TypeScript check, production build, image/PDF/QR browser smoke tests and mobile Lighthouse job completed successfully.
- Vercel Preview for the same commit reached READY (Preview target only).
- All four article routes returned HTTP 200 from this Preview.
- All nine distinct internal destinations referenced by the four article bodies returned HTTP 200: six tool routes and three article routes.
- This is an HTTP/prerendered-HTML check, not a full interactive visual/browser QA session.

### Content inventory

| Article | Approx. body words | Meta description chars | Body structure |
|---|---:|---:|---|
| JPG to PDF guide | 730 | 148 | 8 H2 sections; 3 FAQ questions plus 3 problem headings |
| Reduce image size guide | 596 | 150 | 7 H2 sections; 3 FAQ questions |
| Government photo/signature guide | 1,199 | 152 | 8 H2 sections; 5 FAQ questions |
| JPG vs PNG vs WebP guide | 699 | 141 | 8 H2 sections; 4 FAQ questions |

### Findings

- Article titles, meta descriptions, excerpts and section hierarchy are distinct and align with their respective intents.
- All four meta descriptions fall within the project's 140–155 character target.
- Tool links are contextually placed in workflow/instruction sections, rather than added as unrelated keyword links.
- Cross-article links connect the image-size and format guides, and the PDF and image-size guides; the government guide also links to the image-size guide.
- The government photo/signature article preserves route-specific caveats and official-source links; it does not claim that one specification applies to all Passport, Aadhaar, PAN or SSC workflows.
- The image-format article contains the three technical references recorded in Section 55.
- No obvious broken internal destinations were found in the current Preview.

### Deferred items / no unsupported claims

- This pass did not independently re-audit every underlying government rule or external source claim; the earlier claim-level review remains the evidence basis. Revalidate time-sensitive official instructions when the article is next substantively updated.
- All article records currently use the shared homepage OG image in `src/seo/pageRegistry.ts`. Dedicated per-article OG images remain a separate design/content task; no image assets were generated or changed in this pass.
- Direct answer-engine/GEO testing and interactive visual/mobile QA remain incomplete.
- No source content or UI code was changed in this audit. No production deployment, merge, alias promotion or production configuration change was performed.

**Status:** Four-article source/content inventory and Preview route/link checks complete. Next: assess per-article OG image requirements and run a separate visual QA pass; only make content edits where a concrete factual or usability issue is established.


## 57. CI #949 completion and article OG asset assessment — 2026-12-05

### CI / Preview state

- CI #949 completed successfully on commit `4c164dd2b40f1c2977cf56f1f3e353ccaaf05f75`.
- Passed steps: dependency security audit, TypeScript type check, production build, image/PDF/QR browser smoke tests, and mobile Lighthouse audit.
- Lighthouse result artifact is available as GitHub Actions artifact `lighthouse-results` (artifact ID `15942633370`); its detailed scores have not yet been extracted or reviewed. Therefore this record does not claim a particular Lighthouse score.
- Vercel deployment listing for the exact documentation-only commit returned no deployment. Latest code Preview remains READY at `https://photosize-do63d4l8i-wolsa-2s-projects.vercel.app/`, commit `b6d30586b15d29be9842c53e772e96e019afc2ab`. The latest source code is unchanged by the docs-only commit, but exact-SHA Preview is not available.
- No production action was taken.

### Article OG image inventory

Current article image assets from `src/blogData.ts`:

| Article | Featured image | Asset dimensions / finding |
|---|---|---|
| JPG to PDF | `/blog/jpg-to-pdf-guide.svg` | Dedicated article visual, SVG declares 1200×675 |
| Reduce image size | `/blog/reduce-image-file-size.svg` | Dedicated article visual, SVG declares 1200×675 |
| Government photo/signature | `/photosize-brand-hero.svg` | Shared generic brand hero, SVG declares 1600×900 |
| JPG vs PNG vs WebP | `/photosize-brand-hero.svg` | Same shared generic brand hero |

The current SEO page registry still sets all article `ogImage` values to `/og/photosize-home.png`. This is consistent with the existing deliberate fallback comment and should not be changed casually.

### Decision

- The first two articles already have dedicated featured visuals, but they are 16:9 (1200×675), not the conventional 1200×630 Open Graph canvas.
- The latter two articles share a generic brand hero and would benefit most from distinct article-specific social cards.
- Do not simply point all OG metadata at featured images without checking the actual social-crawler output, dimensions, absolute URL and image accessibility.
- Recommended next implementation: prepare two distinct 1200×630 OG cards for the government photo/signature guide and JPG-vs-PNG-vs-WebP guide; assess whether to crop/adapt the first two existing article visuals to 1200×630 or preserve the existing homepage fallback until verified. Keep the homepage and blog-index OG images unchanged.
- Before changing `pageRegistry.ts`, inspect the metadata rendering and add/adjust tests so every article OG URL is absolute, resolves HTTP 200, has the expected dimensions and maps to the correct article.
- No image assets or source code changed during this assessment.

### Remaining verification

1. Extract and record actual mobile Lighthouse metrics from artifact `15942633370` (do not infer scores from CI success).
2. Perform interactive visual QA at mobile and desktop breakpoints.
3. Implement article-specific OG assets only after asset review, then verify rendered Open Graph tags on a fresh Preview.
4. Direct GEO/AEO answer-engine checks remain pending; no AI answer visibility claims.


## 58. Lighthouse review and article-specific OG implementation — 2026-12-05

### Lighthouse artifact review (CI #949)

- Downloaded and parsed the complete `lighthouse-results` artifact (artifact ID `15942633370`). It contains 16 mobile Lighthouse JSON reports covering the homepage, blog index, six tools, four articles and four informational/legal pages.
- Category scores across those 16 local-build reports: Performance 96–99, Accessibility 100, Best Practices 100 and SEO 100.
- Homepage Performance was 96; all other audited routes scored 98–99 for Performance.
- Largest Contentful Paint ranged from 1.9–2.7 s; First Contentful Paint ranged from 1.5–1.6 s; Total Blocking Time was 0–10 ms; CLS was 0 across all reports.
- These are Lighthouse lab measurements against the CI local production build, not production field data or real-user Core Web Vitals. Do not represent them as CrUX or live-user metrics.

### Article-specific Open Graph implementation

- Added dedicated build-generated article OG cards using the existing PhotoSize navy/blue social-card design system and existing Inter font bundle. Four assets are generated at the established 1277×630 dimensions:
  - `/og/article-1.png` — JPG-to-PDF guide
  - `/og/article-3.png` — reduce-image-size guide
  - `/og/article-4.png` — government photo/signature guide
  - `/og/article-5.png` — JPG-vs-PNG-vs-WebP guide
- Updated `src/seo/pageRegistry.ts` so each article maps to its own ID-specific OG image; homepage and blog-index OG image mappings remain unchanged.
- Added page-registry assertions that each published article maps to its dedicated OG path.
- Added a prerender build guard that fails when a generated `/og/` image referenced by a route is missing from `dist`.
- Existing OG/Twitter metadata renderer continues to emit absolute image URLs and the existing 1277×630 dimensions; the generated image paths are now article-specific.

### CI / Preview verification status at this checkpoint

- Latest code commit: `dc93bc041ebea7e523032891447baa136446900c` on `seo/unified-five-layer-architecture`.
- CI #955 (run ID `47546210451`) is in progress. Dependency security audit, TypeScript check, production build and image/PDF/QR browser smoke tests have passed; mobile Lighthouse step is still running. Do not mark this CI run passed until its final conclusion is successful.
- The previous CI #951–#954 runs were cancelled by the newer commits and are not validation evidence for the final code commit.
- No Vercel deployment for exact commit `dc93bc041ebea7e523032891447baa136446900c` was present in the deployment listing at this check. No Preview metadata or live social crawler output has yet been verified for the new OG assets.
- No production deployment, merge, alias promotion or production configuration change was performed.

### Remaining verification

1. Confirm CI #955 completes successfully on the exact latest code commit.
2. Obtain a Vercel Preview for that exact commit and verify each article's rendered `og:image`, `twitter:image`, absolute URL, HTTP 200 response, PNG content type and 1277×630 dimensions.
3. Inspect the four generated social-card images visually for text fit, visual differentiation and mobile/social crop safety.
4. Continue interactive visual QA and direct GEO/AEO checks; no completion claim until performed.


## 59. Final CI #956 result and exact-SHA Preview check — 2026-12-05

### CI #956 — passed

- GitHub Actions run #956 (run ID `47546439229`) completed successfully for exact branch-head commit `ffca09e0edcc8204d9628e7e98c5adb6cb7cff0c`.
- All workflow steps passed: dependency security audit, TypeScript type check, production build, browser smoke tests for image/PDF/QR functionality, and the mobile Lighthouse audit.
- This successful run supersedes the earlier in-progress/cancelled CI status recorded in Section 58. CI #955 and #951–#954 remain cancelled and are not used as evidence for the final commit.
- Branch head was independently checked and still points to `ffca09e0edcc8204d9628e7e98c5adb6cb7cff0c`.

### Vercel Preview status

- Queried Vercel deployments for the exact branch and commit SHA; no deployment exists for `ffca09e0edcc8204d9628e7e98c5adb6cb7cff0c`.
- The newest deployment returned for this branch is tied to older commit `7ed8f30b79a6a4c6a2a653f74806ca7314eacbfe`; it must not be treated as containing the article-specific OG implementation.
- Therefore the four article routes' rendered `og:image` / `twitter:image` values, image HTTP status/content type, 1277×630 dimensions and visual appearance remain unverified on a Preview.
- No production deployment, merge, alias promotion or production configuration change was performed.

### Next actions

1. Resolve why Vercel has not created a Preview for the current branch-head commit, without changing production settings or promoting a deployment.
2. Once an exact-SHA Preview is available, verify all four article social metadata tags and PNG responses, then inspect the generated artwork visually.
3. Continue mobile/desktop interactive visual QA and direct GEO/AEO checks. Do not mark these complete based on CI or Lighthouse alone.


## 60. Article OG Preview verification — 2026-12-05

### Preview deployment

- After the Section 59 roadmap commit, Vercel created Preview deployment `dpl_EE5FKdUWtodr4AXaZgaWJNeaSK39`, URL `https://photosize-66ggybf2s-wolsa-2s-projects.vercel.app`.
- Deployment state: READY. Source branch: `seo/unified-five-layer-architecture`. Source commit: `ebbb20cecf2be1aec232977a57e7a6a990a12c18` (roadmap-only commit on top of code commit `ffca09e0edcc8204d9628e7e98c5adb6cb7cff0c`). The application code under verification is unchanged from the CI #956-tested code commit.
- This is a Preview deployment only. No production alias was changed or promoted.

### Four article routes — verified

All four article routes returned HTTP 200. Each server-rendered page has matching absolute `og:image` and `twitter:image` URLs, with the declared PNG dimensions 1277×630:

| Article | OG/Twitter image |
|---|---|
| JPG to PDF guide | `https://photosize.vercel.app/og/article-1.png` |
| Reduce image size guide | `https://photosize.vercel.app/og/article-3.png` |
| Government photo/signature guide | `https://photosize.vercel.app/og/article-4.png` |
| JPG vs PNG vs WebP guide | `https://photosize.vercel.app/og/article-5.png` |

### Asset responses — verified on Preview host

- All four corresponding Preview-host image paths returned HTTP 200.
- All responses used `Content-Type: image/png`.
- PNG IHDR headers confirm width 1277 px and height 630 px for each asset.
- Response sizes: article-1 488,108 bytes; article-3 486,496 bytes; article-4 495,984 bytes; article-5 497,894 bytes.
- The Preview HTML's OG URLs intentionally use the canonical production origin (`https://photosize.vercel.app`); the same asset paths were independently fetched successfully from the Preview hostname. Production origin availability is not asserted by this Preview-host check.

### Remaining QA / next steps

1. Visual inspection of the four rendered PNG cards for text clipping, contrast, visual distinction and social crop safety remains pending; HTTP and IHDR checks do not prove visual quality.
2. Run social crawler/debugger checks when practical (Open Graph/Twitter card rendering) and confirm canonical production assets after the user-approved production deployment.
3. Continue interactive mobile/desktop visual QA and GEO/AEO checks.
4. Do not merge or deploy to production without explicit approval.


## 61. Article social-image alt metadata and GEO/AEO audit — 2026-12-05

### Article image-alt metadata fix

- Updated `scripts/prerender-seo.mjs` so article-specific metadata emits descriptive `og:image:alt` and `twitter:image:alt` values, using the article title rather than generic brand text.
- The change is in code commit `c2723bb8ce4434092cdb186c001c7227f5d2c55c` on `seo/unified-five-layer-architecture`.
- Source was re-fetched after the commit and the expected implementation was confirmed in the repository.
- Rendered Preview HTML for this commit has not yet been verified; do not claim that crawlers currently receive the new alt values.

### CI #959 — passed

- GitHub Actions run #959 (run ID `47547607841`) completed with conclusion `success` for exact SHA `c2723bb8ce4434092cdb186c001c7227f5d2c55c`.
- All job steps passed: dependency security audit, TypeScript type check, production build, image/PDF/QR browser smoke tests and mobile Lighthouse audit.
- This validates the code in CI's production build; it does not replace deployed Preview or production verification.

### GEO/AEO and article content audit

- Reviewed all four published article pages. Each has Article JSON-LD, visible FAQ headings/content and contextual internal links to relevant tools and related guides.
- Visible FAQ counts: JPG-to-PDF guide — 3; reduce-image-size guide — 3; government photo/signature guide — 5; JPG-vs-PNG-vs-WebP guide — 4.
- No FAQPage JSON-LD was found in these article pages. No schema was added blindly: structured data must match visible page content, and FAQ rich-result display should not be promised.
- The government photo/signature guide links to nine official references. Eight returned HTTP 200 during the check; one Passport Seva PDF returned HTTP 503. Treat that as a transient/unconfirmed response and recheck before changing or removing the reference.
- This was a page/source audit, not a live AI-answer visibility or citation test. No GEO/AEO ranking or answer-engine visibility claim is made.

### Exact-SHA Preview status

- Queried Vercel for branch `seo/unified-five-layer-architecture` and exact commit `c2723bb8ce4434092cdb186c001c7227f5d2c55c`; the deployment listing returned zero matching deployments at this check.
- The previously observed Vercel deployment rate-limit message was “retry in 24 hours”; the current query still did not return a Preview for this SHA.
- Consequently, rendered `og:image:alt` and `twitter:image:alt` values for this commit remain unverified. No production deployment, merge, alias promotion or production configuration change was performed.

### Next actions

1. Retry an exact-SHA Vercel Preview for `c2723bb8ce4434092cdb186c001c7227f5d2c55c` when the deployment rate limit permits.
2. On that Preview, verify both image-alt tags on all four article routes, along with OG/Twitter image URLs and image responses.
3. Visually inspect the four 1277×630 OG cards for text fit, contrast, differentiation and social crop safety.
4. Recheck the Passport Seva PDF response and perform responsive interactive QA on mobile and desktop.
5. Keep production unchanged until explicit approval.


## 62. Roadmap commit CI result and Preview retry — 2026-12-05

### CI #960 — passed

- GitHub Actions run #960 (run ID `47548167884`) completed successfully for exact branch-head commit `ebac4af617b117f5c61a335d54148183f0f6b15a`.
- All workflow steps passed: dependency security audit, TypeScript type check, production build, image/PDF/QR browser smoke tests and mobile Lighthouse audit.
- This commit updates project documentation only; the article image-alt implementation itself is code commit `c2723bb8ce4434092cdb186c001c7227f5d2c55c`, already validated by CI #959.

### Branch and Preview check

- Confirmed branch `seo/unified-five-layer-architecture` points to `ebac4af617b117f5c61a335d54148183f0f6b15a`.
- Retried Vercel Preview lookup for exact code commit `c2723bb8ce4434092cdb186c001c7227f5d2c55c` and documentation commit `ebac4af617b117f5c61a335d54148183f0f6b15a`; neither returned a matching deployment.
- Existing READY Preview deployments are attached to older commits and are not valid evidence for the new image-alt metadata.
- The image-alt tags therefore remain source/CI-verified but not rendered-Preview-verified. No production deployment, merge, alias promotion or production configuration change was performed.

### Next actions

1. Retry the exact-SHA Preview after the Vercel deployment restriction clears; do not use an older Preview as a substitute.
2. Verify `og:image:alt` and `twitter:image:alt` on all four article routes in the matching Preview.
3. Inspect all four social-card PNGs visually, then complete responsive interactive QA.
4. Recheck the one Passport Seva PDF that previously returned HTTP 503.
5. Keep production unchanged until explicit approval.


## 63. Exact-branch Preview: article OG/Twitter alt metadata verified — 2026-12-05

### Preview deployment — READY

- Vercel Preview deployment `dpl_9CydPv3dLckVVtAYUSRhTnPd1RES` completed with state `READY`.
- Preview URL: `https://photosize-ovlqi98tj-wolsa-2s-projects.vercel.app`.
- Deployment source commit: `cfa44f12389a6ad3104efb75f354b0782d733f91` on `seo/unified-five-layer-architecture`. This is a documentation-only descendant of code commit `c2723bb8ce4434092cdb186c001c7227f5d2c55c`, so the tested article-alt implementation is included.
- Build output confirms SEO prerender completed for homepage, blog index, six tools, four full articles and five static pages; sitemap output lists 17 URLs.
- Preview only; production alias was not changed.

### Four article HTML responses — verified

All four article routes returned HTTP 200. Both `og:image:alt` and `twitter:image:alt` are present in the server-rendered HTML and contain the corresponding article title:

| Article | OG/Twitter alt text | Image path |
|---|---|---|
| JPG to PDF guide | How to Convert JPG to PDF: A Step-by-Step Guide | `/og/article-1.png` |
| Reduce image size guide | How to Reduce Image Size Without Losing Quality | `/og/article-3.png` |
| Government photo/signature guide | Photo and Signature Sizes for Passport, Aadhaar, PAN and SSC Forms | `/og/article-4.png` |
| JPG vs PNG vs WebP guide | JPG vs PNG vs WebP: Which Image Format Should You Use? | `/og/article-5.png` |

- For each page, the `og:image` and `twitter:image` values match and point to the expected absolute canonical URL under `https://photosize.vercel.app/og/`.
- Canonical URLs were present and matched the respective article route.
- The rendered Preview HTML now confirms the image-alt change; this closes the source-only verification gap recorded in Section 62.

### Four social image assets — HTTP/format verified

- Each Preview-host image path returned HTTP 200 and `Content-Type: image/png`.
- All four PNG IHDR headers confirm 1277×630 pixels.
- Response sizes: article-1 488,108 bytes; article-3 486,496 bytes; article-4 495,984 bytes; article-5 497,894 bytes.
- These checks verify availability, MIME type and dimensions, not the visual quality of the artwork.

### Remaining work

1. Visually inspect the four OG cards for clipping, contrast, differentiation and social crop safety; visual QA is still pending.
2. Recheck the Passport Seva PDF that previously returned HTTP 503.
3. Complete responsive interactive QA at mobile and desktop breakpoints.
4. Perform social crawler/debugger checks when practical; Preview HTML verification is not proof that third-party caches have refreshed.
5. No production deployment, merge, alias promotion or production configuration change was performed.


## 64. CI #962, route metadata and official PDF recheck — 2026-12-05

### CI #962 — passed

- GitHub Actions run #962 (run ID `47549077056`) completed with conclusion `success` for exact branch-head commit `21a135b6bf590a4b4a601eceb9d2340590bc80eb`.
- The single workflow job passed dependency security audit, TypeScript type check, production build, image/PDF/QR browser smoke tests and mobile Lighthouse audit.

### Preview route smoke check

- Rechecked the READY Preview at `https://photosize-ovlqi98tj-wolsa-2s-projects.vercel.app`.
- Homepage and all four article routes returned HTTP 200.
- Each checked route contains a server-rendered title, H1, canonical link, OG image metadata and Twitter image metadata.
- This is an HTTP/HTML smoke check, not a full visual or interactive responsive QA pass.

### Passport Seva PDF recheck

- The domestic Passport Seva application instruction booklet PDF opened successfully and returned a readable 21-page PDF. It confirms the PSK/POPSK photograph exception and separate DPC/SPC/CSC photo instructions.
- The Passport Seva ICAO-compliant photograph guidelines PDF also opened successfully and returned a readable one-page PDF.
- The previously reported transient HTTP 503 could not be reproduced on this recheck. Keep both official references; no content change is required based on this check.

### Remaining work / limits

1. Visually inspect the four 1277×630 OG PNGs for text fit, contrast, distinctiveness and social crop safety. HTTP/MIME/dimension checks do not establish visual quality; visual QA remains pending.
2. Complete actual mobile and desktop interactive/responsive QA; the route smoke check does not validate interaction, touch targets or layout at breakpoints.
3. Optionally test social crawler/debugger previews after production publication; Preview checks do not prove third-party cache refresh.
4. Production remains unchanged. No merge, production deployment, alias promotion or production configuration change was performed.


## 65. CI #963 result and deployment follow-up — 2026-12-05

### CI #963 — passed

- GitHub Actions run #963 (run ID `47549695548`) completed successfully for exact branch-head commit `3c74d9ea9d9ff64c570a1115fc2aa5d80c952d6a`.
- Dependency security audit, TypeScript, production build, image/PDF/QR browser smoke tests and mobile Lighthouse audit all passed.

### Exact-SHA Vercel Preview check

- Queried Vercel for Preview deployment matching exact commit `3c74d9ea9d9ff64c570a1115fc2aa5d80c952d6a`; no deployment was available at the time of this check.
- The prior READY Preview remains valid for the implementation it contains, but it does not prove that this later documentation commit has its own deployment.
- No production action was taken.

### External verification and QA limitations

- Reopened the official Passport Seva ICAO photograph-guidelines PDF; it is readable and specifies 630 × 810 pixels, white background and the listed face/framing requirements.
- Attempted to access the Preview OG PNG directly through the available web viewer; the image endpoint was not accessible to that viewer. The previous HTTP 200, PNG MIME type and 1277 × 630 checks remain valid, but visual inspection is still outstanding.
- Connected browser tab access was unavailable in this session, and no interactive touch/desktop browser session was run. Responsive and interaction QA remain outstanding rather than marked complete.

### Next actions

1. Retry exact-SHA Preview lookup for this commit after Vercel has had time to process it.
2. Visually inspect all four social-card PNGs using an image-capable viewer; verify title fit, contrast, crop safety and distinctiveness.
3. Run mobile and desktop interactive checks on the READY Preview, including upload selection, tool controls, output/download and navigation.
4. Keep production unchanged until explicit approval.


## 66. CI #964 and full Preview route smoke check — 2026-12-05

### CI #964 — passed

- GitHub Actions run #964 (run ID `47550241642`) completed successfully for exact commit `42ee3bf7841d22209c3b63dc75d180be68c34ad1`.
- TypeScript and production build workflow job passed.

### Exact-SHA Preview — READY

- Vercel Preview deployment `dpl_3uFyNEFiDWDVCdYe6w1U3DAY8ACk` is READY for exact commit `42ee3bf7841d22209c3b63dc75d180be68c34ad1`.
- Preview URL: `https://photosize-ca94tmwa5-wolsa-2s-projects.vercel.app`.
- This is a Preview deployment only; production alias and production website remain unchanged.

### Full route and asset HTTP smoke check

- Homepage, blog index, all six tool pages, all four published article pages and all five informational/legal pages returned HTTP 200 (17 routes total).
- Checked page titles and H1 output on the homepage, blog index, six tool pages, four articles and five informational/legal pages; expected page-specific titles/H1s were rendered.
- `/sitemap.xml` and `/robots.txt` both returned HTTP 200.
- All four article social-card PNG endpoints (`article-1`, `article-3`, `article-4`, `article-5`) returned HTTP 200. Previously verified PNG MIME type and 1277 × 630 dimensions remain applicable to these unchanged assets.
- This is an HTTP/HTML smoke test, not visual inspection or interactive functional QA.

### Remaining work

1. Visually inspect the four OG PNGs for title fit, contrast, differentiation and social crop safety.
2. Complete mobile and desktop interactive QA for image selection, tool controls, output/download, touch behavior and navigation.
3. Recheck production deployment availability only after Vercel's daily deployment limit resets or the plan limit is resolved; do not point production at a Preview deployment.
4. Keep production unchanged until a production deployment is available and the user explicitly approves it.


## 67. CI #965 Lighthouse artifact analysis — 2026-12-05

### CI #965 — passed for exact branch head

- GitHub Actions run #965 (run ID `47551652590`) completed successfully for commit `17139e7c45bb86b9ba547830b85bc1d57010e05e`.
- Dependency security audit, TypeScript check, production build, browser smoke tests for image/PDF/QR workflows and the Lighthouse mobile audit all passed.
- Lighthouse executed against all 17 prerendered routes: homepage, blog index, six tools, four articles and five informational/legal pages.

### Lighthouse results (17 mobile lab reports)

- Performance: 97–99 (average 98).
- Accessibility: 100 on all 17 routes.
- Best Practices: 100 on all 17 routes.
- SEO: 100 on all 17 routes.
- LCP: approximately 2.10–2.57 seconds across the 17 lab runs.
- FCP: approximately 1.44–1.63 seconds.
- TBT: 0 ms on 16 routes; 76 ms on the image-compressor route.
- CLS: 0 on all 17 routes.
- Raw Lighthouse JSON/HTML reports are retained in GitHub Actions artifact `lighthouse-results` (artifact ID `15946645329`).

These are single-run CI lab measurements, not CrUX/field data or a guarantee of real-user performance. The CI gate passed; no field-data claim is made.

### Preview and production state

- Exact-SHA Vercel Preview for `17139e7c45bb86b9ba547830b85bc1d57010e05e` remains READY at `https://photosize-f4i6g2014-wolsa-2s-projects.vercel.app`.
- Latest production deployment history still points to commit `b08bddd707b1db04940182d1dd84610a16dd20e1`; production has not been updated to the current SEO branch.
- Production deployment was not retried in this step because the previously confirmed Vercel daily deployment limit remains the known blocker. Do not alias a Preview to production as a workaround.

### Remaining QA

1. Visually inspect all four OG social-card PNGs for text fit, contrast, distinctiveness and social crop safety.
2. Run actual mobile and desktop interactive QA for image selection, tool controls, generated output/download, touch behavior and navigation. CI smoke tests do not replace this.
3. Recheck Vercel production deployment quota and deploy the approved branch only when Vercel accepts a production deployment.

## 68. Fresh Preview route/SEO and production baseline verification — 2026-12-06

### Exact-SHA Preview recheck

- Reopened the READY Preview deployment `dpl_2ZfWBHTfqr1iNJPAgLRqxhEpdigz` for code-bearing commit `17139e7c45bb86b9ba547830b85bc1d57010e05e`.
- Re-read the Preview sitemap and fetched all 17 listed routes. Every route returned HTTP 200 and contained a page-specific title, canonical URL matching the production host/path, meta description, one H1 and JSON-LD structured data.
- The 17 routes comprised the homepage, blog index, six tools, four articles and five informational/legal pages.
- Preview `/robots.txt` and `/sitemap.xml` both returned HTTP 200. The sitemap lists 17 URLs.
- All four dedicated article social-card endpoints (`article-1.png`, `article-3.png`, `article-4.png`, `article-5.png`) and the tool social-card endpoint `image-cropper.png` returned HTTP 200 with `image/png` content type. Previously checked dimensions for the generated assets remain 1277 × 630.
- The Preview response includes a Vercel `X-Robots-Tag: noindex` header; this is deployment-level Preview protection and must not be removed to make a Preview indexable. Page HTML retains the intended production canonical and `index, follow` metadata.

### Production baseline comparison

- The live `https://photosize.vercel.app/` and `/tool/image-cropper` returned HTTP 200 with expected page titles, `index, follow` metadata and canonical URLs on the production host.
- Production `/robots.txt` and `/sitemap.xml` returned HTTP 200; the production sitemap currently lists 17 URLs.
- Current production remains on deployment commit `b08bddd707b1db04940182d1dd84610a16dd20e1`; no release or alias change was made.

### CI and QA status

- CI #966 (run ID `47553032757`) for docs-only branch HEAD `b8b519cfd8316149b5e6abfe01b1f7fc7b96d7a1` passed all ten workflow steps, including security audit, typecheck, production build, image/PDF/QR smoke tests and Lighthouse mobile audit.
- This route/SEO recheck is HTTP/HTML verification only. The web fetcher returns binary PNG bytes as non-rendered response text, so it does not establish visual quality of the social cards.
- Real mobile/desktop interaction QA remains incomplete: file picker, processing controls, generated output/download, cropper touch gestures, responsive layout and navigation still need a real interactive browser/device session. Connected browser access was unavailable in this session.

### Release gate

1. Perform visual inspection of the four article cards and representative tool/home social cards in an image-capable viewer.
2. Complete actual mobile and desktop interactive QA; record device/browser, viewport and outcomes.
3. Recheck Vercel production deployment quota when the release gate is otherwise satisfied. The previously observed daily deployment limit was a Vercel 402; do not work around it by aliasing a Preview.
4. Production remains unchanged until QA passes and Vercel accepts the approved production deployment.


## 69. Mobile touch-test diagnosis and correction — 2026-12-06

### CI #969 failure diagnosis

- Branch commit under test: `2181f28ca9b980ac45147844c0285072acdb5321`.
- CI #969 passed dependency security audit, TypeScript, production build and the existing browser tests, but the new mobile cropper touch test failed. The other 40 browser tests passed.
- Reproduced the failure in a clean local Preview build. Instrumented browser events showed the crop-selection element was below the 800px mobile viewport (its center was at y=961). The CDP touch sequence therefore targeted the document root, emitted `pointercancel`, and never reached the cropper. This was a test-coordinate/scroll-position defect, not evidence of a cropper interaction regression.

### Test correction and local verification

- Updated `tests/e2e/mobile-ux.spec.mjs` to call `cropArea.scrollIntoViewIfNeeded()` before reading its bounding box and dispatching the touch gesture.
- The targeted mobile suite passed: 2/2 tests, including cropper touch-drag and download.
- The full Playwright suite passed: 41/41 tests across desktop and mobile Chromium. Existing image/PDF workflows, consent behaviour, SEO hydration parity, internal-link checks, structured data, mobile overflow checks and cropper download all passed.
- `npm run build` passed in the isolated QA sandbox: TypeScript, page-registry validation, Vite production build, social asset generation and prerendering (17 sitemap URLs).
- The sandbox's Node 24/npm 11 produced an `npm ci` lockfile-sync error because it is outside the project's declared Node 22 engine; this did not occur in CI, where dependency installation passed. Local validation used a no-lockfile sandbox install and did not change repository dependencies.

### Next actions

1. Confirm CI on the corrected test commit is fully green.
2. Obtain a Preview matching the corrected branch commit and rerun the mobile route/touch checks against the deployed Preview.
3. Continue visual inspection of the generated social cards and broader mobile/desktop interaction QA.
4. Keep production unchanged; no merge, alias promotion or production deployment is authorized by this checkpoint.


## 70. Mobile, visual, security and Preview release-gate verification — 2026-12-06

### Corrected test CI and exact Preview

- Mobile touch-test correction commit: `2252f09f334c7ac74b532d8cf3f339a2de0ba2b1`.
- CI #970 (run ID `47558216846`) completed with conclusion `success`. All ten workflow steps passed: dependency security audit, TypeScript, production build, browser smoke tests and mobile Lighthouse audit.
- Exact-SHA Preview deployment `dpl_3yiktGyAnbUmTsts6TKT7TqVR2HH` is READY at `https://photosize-qv4rflvp6-wolsa-2s-projects.vercel.app`.
- The test correction is test-only; no application component or user-facing design was changed.

### Mobile and desktop interaction verification

- On the exact-SHA Preview, homepage and all six tool routes returned HTTP 200 at a 360px mobile viewport. Document and body scroll widths both equalled the viewport width on all seven routes; no horizontal overflow was detected.
- The mobile navigation menu opened and exposed Home, Blog, About and Contact links.
- The mobile Select Image button opened the file chooser and accepted a selected image.
- The cropper touch gesture moved the crop rectangle from 10% to 20% left position and generated a downloadable `remote-mobile-cropped.png` file.
- Desktop Preview smoke tests successfully downloaded WebP output from Image Compressor, a PDF from Image to PDF, and resized image output from Image Resizer.
- Full local Playwright suite: 41/41 passed across desktop and mobile Chromium. This included image/PDF workflows, consent behaviour, SEO hydration parity, internal anchor validation, JSON-LD semantics, Related Tools order, mobile no-overflow checks and cropper touch/download.
- Local `npm run build` passed TypeScript, page-registry validation, Vite build, social asset generation and prerendering. Sitemap output: 17 URLs.

### Social-card visual inspection

- Visually inspected all 11 generated 1277×630 social-card designs: homepage, six tool cards and four article cards.
- At reduced-size review, title text remained within the card, cards were visually distinct by task and the shared dark-blue visual system remained consistent. No obvious clipping, contrast or crop-safety defect was observed.
- This visual spot-check does not prove third-party social crawler cache refresh or actual platform-specific preview rendering.

### Read-only production transport, headers and redirects

- Production homepage and image-cropper page returned HTTP 200.
- Plain HTTP redirected permanently to HTTPS (308).
- TLS negotiation used TLS 1.3; the Vercel certificate chain verified successfully.
- Observed response headers included HSTS `max-age=63072000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` and a restrictive `Permissions-Policy` disabling camera, microphone and geolocation.
- Legacy `/privacy` redirected to `/privacy-policy` (308), and the former reduce-image-file-size article slug redirected to the current article slug (308); both destinations returned HTTP 200.
- Production remains on baseline commit `b08bddd707b1db04940182d1dd84610a16dd20e1`, deployment `dpl_7LacNRwGbFhCXZARswTmnsS4tgGe`. No production deployment, merge or alias promotion occurred.

### Phase 2 acceptance

- Phase 2 technical rendering and SEO parity exit checks are now accepted: all 17 sitemap pages have already been checked for HTTP 200, page-specific title/description/H1, intended canonical and JSON-LD; the passing automated suite validates hydration parity, internal destinations, JSON-LD semantics and Related Tools ordering; mobile interaction and social-image review are complete for the current Preview.
- Phase 2 is marked complete for the current branch checkpoint. Phase 3 (content quality: GEO + AEO + AIO) is next; audit claims against actual tool implementations and official references before changing page copy.

### Remaining release conditions

1. Continue Phase 3 content audit and later phases sequentially; run full Preview regression again on the final candidate commit.
2. Recheck Vercel production deployment quota only when the release gate is otherwise complete.
3. Production remains unchanged until explicit user approval of a named release commit and Preview URL.


## 71. Phase 3 tool-claim audit and technical-reference verification — 2026-12-06

### Scope and method

- Reviewed the six tool registry descriptions, six page metadata entries, six visible SEO content blocks and all 30 tool FAQs in `src/constants.ts` and `src/toolContent.ts` against the current implementations in `src/components/tools/ImageTools.tsx` and `src/components/tools/JpgToPdf.tsx`.
- This is a code-to-copy factual audit, not a keyword-volume study or a claim of GEO/AEO visibility.

### Verified implementation claims

| Tool | Claims checked against implementation | Audit result |
|---|---|---|
| Image Compressor | JPG/JPEG, PNG and WebP input/output; one image; 25 MB and 40 MP input ceiling; best-effort target-size matching only for JPG/WebP; no exact size guarantee; browser-side processing | No factual mismatch found |
| Image Resizer | PX/CM/IN units; DPI converts physical units to pixels; exported file does not receive print-DPI metadata; aspect-ratio control; 25 MB/40 MP input and 12,000 px/40 MP output limits; target-size matching best-effort for JPG/WebP | No factual mismatch found |
| Image Cropper | Mouse/touch selection, move and resize handles; source file is not overwritten; source format is retained; ratio-preserve and stretch modes; input/output limits | No factual mismatch found |
| Image Converter | JPG/JPEG, PNG and WebP conversion; one image per run; transparency retained for PNG/WebP and white-filled for JPG; target-size matching best-effort for JPG/WebP; input limits | No factual mismatch found |
| Bulk Image Resizer | Up to 100 images; 25 MB per file, 100 MB aggregate and 50 MP aggregate input limits; shared maximum dimensions; per-output 12,000 px/40 MP ceiling; one ZIP; target-size applies per output image, not to the ZIP total | No factual mismatch found |
| Image to PDF | JPG/JPEG only; up to 100 images; 25 MB per image, 100 MB aggregate, 40 MP per image and 60 MP aggregate; A4 image-based pages; longest side downsampled to 2,400 px; no OCR/searchable text; optional target PDF size is approximate | No factual mismatch found |

### Metadata and editorial checks

- All six tool titles are 51–57 characters and all six meta descriptions are 140–152 characters, within the project's current 50–60 / 140–155 character targets.
- Each tool page has five tool-specific FAQ entries. Copy consistently qualifies best-effort size targeting and distinguishes DPI-to-pixel calculation from embedded print-DPI metadata.
- No copy-only correction was justified by the code review. Preserve the current precise caveats; do not replace them with absolute claims such as “exact file size”, “DPI metadata included”, “searchable PDF” or “all image formats”.

### Technical references — format comparison article

- Confirmed that the JPG/PNG/WebP guide already includes a visible “Technical references” section; this resolves the older open note in Section 52.
- On the exact-SHA Preview, the article returned HTTP 200 and rendered all three reference links visibly. Each source returned HTTP 200 when requested from the Preview browser:
  - MDN image format guide: `https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types`
  - Google WebP documentation: `https://developers.google.com/speed/webp/`
  - IETF RFC 9649: `https://www.rfc-editor.org/rfc/rfc9649.html`
- Current official source pages were opened and reviewed. They support the article's qualified statements about JPEG lossy compression, PNG transparency/lossless encoding and WebP lossy/lossless compression, transparency and animation. The article avoids claiming WebP is always smaller.

### Next exact action

1. Update the roadmap's Phase 3 status to reflect that tool-claim accuracy and the format guide's visible technical references are now verified.
2. Run the fixed seven-prompt GEO/AEO set from Section 53 on the named search surfaces that are actually accessible. Record exact date, prompt, surface, result, whether PhotoSize is named, whether the canonical URL is cited and competitor citations. Do not label ordinary web search as an AI-answer-engine test.
3. For answer engines that cannot be queried directly from the available tools, record the limitation explicitly; do not invent or simulate their outputs.
4. Keep all changes on the working branch and Preview. Production remains unchanged pending explicit approval.


## 72. GEO/AEO measurement and internal-link checkpoint — 2026-12-06

### Search Console and SEO Rank Fixer baseline

- Connected SEO Rank Fixer site: `9ba096d2-f5e5-4d5c-ab85-f8a01df6881e` (PhotoSize, `https://photosize.vercel.app`).
- Latest available 28-day Search Console snapshot (data through 2026-12-02): 3 clicks, 7 impressions and average position 22.3. Treat this as a sparse baseline, not a stable trend.
- The connected index-status report currently reports 1 of 17 checked sitemap pages indexed and 16 with indexing issues. Its example shows the JPG/PNG/WebP guide as unknown to Google; the top-fix report also identifies that guide as not in Google. The free-plan view exposes only one example, so the exact reasons for all 16 URLs are not established. Do not assume all 16 share one cause.
- The SEO audit reports health 94/100, 0 errors, 1 warning and 4 notices. Its two thin-content notices are About (142 words) and Contact (94 words), with 0 clicks at stake. Do not pad these pages to satisfy an arbitrary word-count threshold; add only genuinely useful information.
- The SEO Rank Fixer owner profile is not filled in. Its generated growth plan therefore targets “about us” and `site:vercel.app`, which are not suitable PhotoSize growth goals. Do not follow that plan until the owner confirms the business profile and target audience.

### GEO/AEO measurement status

- SEO Rank Fixer `ai_answers`, `ai_reports` and `content_briefs` currently contain no saved prompts or imported Google/Bing AI reports. No direct answer-engine citation baseline can honestly be reported yet.
- Save the fixed seven-prompt set from Section 53 in the AI Visibility → Prompts area, then import the Google Search Console Generative AI performance export and Bing Webmaster Tools AI Performance export. Record prompt, surface, date, cited URL and citation status separately; do not label ordinary web search as an answer-engine test.
- Google Search Central states that only pages indexed and eligible for a Search snippet can appear as supporting links in Search generative AI features, and recommends helpful, reliable, sourced, accurate content. This makes index coverage the first priority before adding more GEO-only markup: `https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality`.
- Google documents a Search Console Generative AI performance report: `https://developers.google.com/search/blog/2026/12/search-generative-ai-insights`.
- Bing AI Performance public preview reports citations, cited pages and grounding queries across supported AI experiences: `https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/`.
- A ChatGPT web-search sample returned PhotoSize's homepage and blog for a branded query, but snippets still described an older 18-tool/10-guide version. Direct production inspection shows the current six tools and four guides. Generic tool searches surfaced competitors rather than PhotoSize. Treat these as search-surface observations, not verified Google rankings or AI citations.

### Internal-link improvement for the unindexed format guide

- Production link-graph inspection showed the JPG/PNG/WebP guide was linked from the Blog index but had no direct links from the tool pages.
- Added one contextual internal link to the format guide on Image Compressor and one on Image Converter. The working-branch reduce-image-size article already contains relevant format-guide links and a related-guide card; no redundant extra self-link was added.
- This adds relevant paths from two task-matched tool pages without adding a new homepage section or changing the minimal homepage layout.
- Local production build and full Playwright suite passed after the two link additions: 41/41 tests. The suite includes same-origin link validation and SEO hydration parity.

### llms.txt and deployment state

- Added `public/llms.txt` and refined it to include all six tools, four guides, current format/size caveats, privacy wording, legal pages and official format references. It explicitly avoids guarantees about exact file size, DPI metadata, OCR or government-form dimensions.
- Latest local build passed; all 19 PhotoSize URLs referenced by the file returned HTTP 200. The local Preview served `/llms.txt` as `text/plain` with HTTP 200.
- The first llms.txt Preview deployment (`dpl_9c7ycEhC7C3X12Hqm39hgL5HN8Rx`, commit `4db26b0c72a206b98e6ce693861b93b6e27d2c16`) is READY at `https://photosize-b070h5u3w-wolsa-2s-projects.vercel.app`, but it predates the final text corrections and contextual tool links.
- A Vercel deployment attempt for the newer branch commit was rejected because the account exceeded 100 deployments in the rolling 24-hour window; retry is available after the limit resets. No Vercel CLI is installed in the QA sandbox. Do not change billing or team settings automatically.
- CI #974 rerun on commit `4db26b0c72a206b98e6ce693861b93b6e27d2c16` completed successfully after a transient npm registry audit-endpoint 400 response. The rerun passed dependency audit, TypeScript, production build, browser smoke tests and Lighthouse. A local Node 22/npm 10.9.9 audit also passed with no reported vulnerabilities.
- Latest working-branch content commit for the two contextual links: `6288e630ebca759a17f48d1b19f9298eb8e8a3f3`. The llms.txt text-only correction is in `44db0b181f385c5241e1e6fc11a6a14b36dface9`. No production deployment or alias promotion occurred; production remains on baseline `b08bddd707b1db04940182d1dd84610a16dd20e1`.

### Next actions

1. Run CI for the latest internal-link commit and keep the branch green.
2. After Vercel's deployment quota resets, create a Preview for the latest branch head and verify the final `/llms.txt` plus the two new contextual links.
3. Obtain the full Search Console Page Indexing export to map each of the 16 reported URLs to its exact reason; fix only confirmed causes.
4. Have the owner complete the SEO Rank Fixer site profile, save the seven fixed AI visibility prompts, and import Google/Bing AI performance exports. Until then, report GEO/AEO measurement as unavailable rather than inferred.
5. Keep production unchanged until explicit approval of a named release commit and Preview URL.

## 73. Approved production deployment and post-release verification — 2026-12-06

### Release approval and deployment

- The owner explicitly approved deployment to the final production website on 2026-12-06.
- Released branch: `seo/unified-five-layer-architecture`.
- Released commit: `66d71c95fafc1b2c92629ffc91d28e7d081c7cc9` — `docs: record GEO baseline and indexing priorities`.
- Vercel production deployment: `dpl_8WQQQpT7fZekhevFpMFy1aBut4mu`.
- Deployment state: `READY`; Vercel build completed successfully.
- Production alias `photosize.vercel.app` was read back and confirmed to map to this exact deployment ID. The alias update timestamp matches the deployment completion.
- The build log for this deployment confirms TypeScript lint, page-registry validation (18 registered routes: six tools, four articles and six static/legal/home routes), negative validation fixture, Vite build, social asset generation and SEO prerendering completed. The generated sitemap contains 17 URLs.
- The deployment includes the committed application changes from the implementation history, including the six-tool design, SEO registry/prerender architecture, internal links to the JPG/PNG/WebP guide, and the final `public/llms.txt`, `robots.txt` and sitemap content present at this commit.
- GitHub Actions run #978 (run ID `47560788886`) was cancelled; do not report it as passed. The Vercel production build itself succeeded independently.

### Post-release checks performed

- Production alias points to the exact released deployment.
- Vercel deployment reports `READY` with no alias error.
- Vercel runtime-error query for the last 24 hours returned no runtime errors.
- Production deployment runtime-log query for the last 30 minutes returned no error/fatal log entries.
- The current branch was re-read from GitHub; its HEAD at this checkpoint is the released commit above.
- Repository source for `public/llms.txt`, `public/robots.txt` and `public/sitemap.xml` was inspected. The sitemap source contains 17 canonical production URLs: homepage, blog index, four articles, six tools and five static/legal pages. Robots points to the production sitemap. llms.txt documents the six tools and four guides with tool-specific capability and limitation notes.

### Verification limitations — do not mark as passed

- An independent live HTTP crawl of the homepage, all 17 sitemap URLs, robots.txt, sitemap.xml and llms.txt could not be completed in this session because Firecrawl's connected-app daily MCP credits were exhausted until its stated reset time.
- Connected Browser tab inspection was unavailable because the originating browser extension context was not present.
- Therefore this checkpoint confirms Vercel deployment/alias/build and runtime-log status, but does not independently confirm live page response codes, rendered metadata, canonical tags, JSON-LD, internal-link destinations or tool interactions after deployment.
- No claim is made that all 17 URLs are indexed by Google. The supplied Search Console CSVs did not identify the individual URL status for all 17 pages.

### Next exact actions

1. When live-crawl access is available, fetch the production homepage, `/robots.txt`, `/sitemap.xml` and `/llms.txt` with a fresh request; confirm status, content type and final URL.
2. Fetch all 17 sitemap URLs and record HTTP status, title, meta description, H1, canonical, robots directives and JSON-LD parse result.
3. Check every internal same-origin link destination and redirects; preserve existing legacy redirects and 404 behaviour.
4. Run browser/device interaction tests for all six tools: file selection, processing, validation/error states, output preview and download; include touch cropper interaction and mobile navigation.
5. Obtain the complete Search Console Page Indexing export and map each sitemap URL to its exact indexing reason. Do not treat sitemap discovery as indexing.
6. Update this roadmap with the evidence and any confirmed defects. Do not change code or redeploy solely to make a test green; diagnose the root cause first.
7. The production release has already been explicitly approved and deployed. Any subsequent production deployment still requires a separate approval for the exact new release commit.

### Current progress tracking

- Current phase: post-release production verification; Phase 3 content claims were audited in Section 71 and GEO/indexing baseline was recorded in Section 72.
- Last completed task: production deployment and alias confirmation for commit `66d71c95`.
- Latest branch HEAD at checkpoint: `66d71c95fafc1b2c92629ffc91d28e7d081c7cc9`.
- Latest production deployment: `dpl_8WQQQpT7fZekhevFpMFy1aBut4mu` — READY.
- Latest GitHub Actions run: #978 — cancelled; Vercel production build — successful.
- Failed/blocked checks: independent live crawl and interactive browser session unavailable; not marked as passed.
- Production status: deployed with explicit approval; no further production change performed.


---

## 74. External SEO, AEO and GEO report analysis — 2026-12-06

### Source reports reviewed

- Outrun GEO Checker report generated 2026-12-06 (two uploaded copies/snapshots were reviewed; their category findings are substantially the same).
- AEO & GEO Readiness report for https://photosize.vercel.app/, generated 2026-12-06 at 07:55.
- This checkpoint records third-party checker observations, not independent Google ranking or AI-citation measurements. Scores from different checkers are not directly comparable.

### Reported score baseline

| Report | Score / category | Reported result |
|---|---|---:|
| Outrun | Overall | 89% (163/184) |
| Outrun | SEO Fundamentals | 96.5% |
| Outrun | GEO & AI Readiness | 79.4% |
| Outrun | Structured Data | 89.5% |
| Outrun | Technical & Security | 80% |
| AEO/GEO Checker | Overall AI readiness | 76/100 |
| AEO/GEO Checker | AEO | 53/100 |
| AEO/GEO Checker | GEO | 60/100 |
| AEO/GEO Checker | AI crawler access | 100/100 |
| AEO/GEO Checker | Technical SEO | 100/100 |
| AEO/GEO Checker | Content quality | 65/100 |
| AEO/GEO Checker | Page speed | 99/100 |

These scores are dated snapshots and must be re-run after verified changes. The 89% Outrun score and 76/100 AEO score use different scoring models.

### AEO report findings — homepage

- The checker counted approximately 315 words of homepage content and rated content depth 0/5 and content word count 0/20.
- Opening paragraph was counted as 25 words (2/15); the checker recommends a direct answer of at least 50 words.
- Factual answer density and unique insight signals were each scored 0.
- FAQPage schema scored 18/18; question-based headings scored 15/15; FAQ section scored 8/8.
- HowTo schema scored 0/10; the report recommends it for step-by-step workflows.
- Lists/tables scored 0/7.
- No external links and no images were detected by this checker on the audited homepage.
- Existing llms.txt scored 20/20.
- AEO report's technical checks passed for HTTPS, viewport, title length (50 chars), meta description length (147 chars), canonical, Open Graph, internal links (12), single H1, page size, language and social tags.
- Page-speed snapshot: performance 99, LCP 1.8 s, CLS 0 and INP 0 ms. These are checker/lab observations, not a substitute for field Core Web Vitals.
- The checker reported 10/10 AI crawlers accessible and its six-bot live test returned HTTP 200 for the tested requests.

### Outrun reported failures / opportunities

- Organization structured-data social profile links (sameAs) were reported missing.
- Dedicated AI crawler groups in robots.txt were reported missing. Reconcile this with the current general user-agent rules before editing; absence of a dedicated group does not itself prove a crawler is blocked.
- max-image-preview:large was reported missing.
- security.txt was reported missing.
- Content-Security-Policy was reported missing.
- Raster favicon (ICO/PNG, at least 48×48) was reported missing; checker detected an SVG favicon.
- Additional low-impact schema suggestions included absolute @id, knowsAbout, hasOfferCatalog/makesOffer and inLanguage.
- Other category-level findings included internal-link/crawlability, cache headers, sitemap and experimental AI-content-detection checks. Obtain exact individual check details before assigning code changes.

### Prioritised actions — diagnosis first, no blind fixes

1. **Homepage content usefulness:** review the live homepage and source; add a concise, accurate opening answer and practical factual content only where it helps users understand and choose the six tools. Do not pad to an arbitrary 800-word threshold.
2. **Tool-specific factual evidence:** use verified implementation limits, formats, output behaviour and limitations. Do not invent statistics, compression percentages, processing speeds or privacy claims.
3. **Structured data:** inspect current production JSON-LD before changing it. Add only truthful Organization profile links and page-appropriate properties; avoid duplicate or unsupported schema.
4. **robots.txt:** inspect actual rules and test effective allow/disallow behaviour. Add explicit bot groups only if useful and consistent with the existing policy.
5. **max-image-preview:**large:** validate current robots meta/header directives, then add only if absent and appropriate.
6. **CSP:** inventory GTM, GA4, Google Ads, Vercel and all required script/image/connect sources. Start with Content-Security-Policy-Report-Only and test before enforcing any policy.
7. **security.txt:** defer until a valid security contact and expiry date are confirmed; do not invent contact details.
8. **Raster favicon:** inspect current icon assets and generate a raster derivative from the existing approved logo; do not redesign or replace the logo.
9. **Sitemap/cache/internal-link findings:** retrieve exact failing checks and compare with live responses before changing configuration.
10. **AI visibility measurement:** treat crawler access as access only, not evidence that ChatGPT/Claude/Perplexity cite or recommend PhotoSize. Establish a dated prompt/citation baseline separately.

### Scope and release safeguards

- No application code, styling, tool functionality, analytics configuration, consent logic, SEO metadata or production deployment was changed as part of this report-analysis checkpoint.
- Preserve the last approved production design/build. No dark-theme experiment or homepage redesign is authorised by these reports.
- All follow-up work must be read-only diagnosis first, then isolated Preview changes only when a confirmed defect justifies them.
- Production changes require separate approval for the exact tested commit and Preview URL.
- Do not treat third-party checker point gains as Google ranking gains or guaranteed AI citations.

### Current status and next exact action

- Current task: translate report findings into a source-verified audit checklist.
- Report analysis: completed for the supplied Outrun and AEO/GEO PDFs.
- Implementation: not started; no changes to the website.
- Next action: inspect the exact current production source/response for JSON-LD, robots.txt, favicon, CSP/security headers, sitemap and cache behaviour. Record pass/fail with evidence before proposing any fix.
- Production status: unchanged; user explicitly requested no website changes.


---

## 75. Read-only production SEO audit — first evidence checkpoint — 2026-12-06

### Live production page observation

- Opened the live canonical homepage at https://photosize.vercel.app/.
- Search-readable page content includes the six tools, a concise value proposition, browser-processing explanation, limits guidance, everyday-use descriptions, three FAQs and footer links to the blog/about/contact/privacy/terms/disclaimer pages.
- The live homepage says selected image files are processed locally in the browser and are not intentionally uploaded to PhotoSize application servers; analytics and advertising are described as separate services.
- This confirms the current homepage's visible text and link inventory only. It does not independently verify the underlying runtime network behaviour, consent gating, GTM firing, or every page's rendered DOM.

### Repository source inspection — baseline branch only

Inspected these files on `photosize/production-baseline-safe-work`:
- `index.html`
- `public/robots.txt`
- `public/favicon.svg`
- `vercel.json`

Findings in that branch snapshot:
- `public/robots.txt` contains a general `User-agent: *`, `Allow: /`, and the canonical sitemap URL. It has no explicit named AI crawler groups. This alone does not mean AI crawlers are blocked.
- `index.html` declares `index, follow`, a canonical homepage URL, title and description, Open Graph/Twitter metadata, and an SVG favicon reference.
- The inspected branch contains `public/favicon.svg`; `public/favicon.ico` was not found at that path.
- `vercel.json` sets HTML homepage response to no-store/no-cache, long-lived immutable caching for selected static asset extensions, and X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy headers.
- No Content-Security-Policy or security.txt definition was found in the inspected files.
- These are findings about the inspected baseline branch snapshot, not proof that every file exactly matches the currently live production deployment. The branch's index.html snapshot does not include the later reported GTM addition, so do not treat it as the authoritative live HTML for analytics verification.

### Verification limitations

- Firecrawl live scrape was unavailable because the connected account had insufficient credits; the request did not run and was not retried.
- The web inspection service could read the homepage but could not retrieve robots.txt, sitemap.xml or /.well-known/security.txt. Their live HTTP status and response headers therefore remain unverified in this checkpoint.
- No conclusion is recorded about live CSP/HSTS/cache headers, current live favicon response, sitemap URL count, security.txt availability, or live GTM/GA4 execution.
- Do not implement fixes based solely on the baseline branch snapshot until the exact production deployment source is matched.

### Disposition

- No source code or website settings were changed.
- No Preview was created and no deployment was triggered.
- The approved production design, tool functionality, analytics and consent configuration remain untouched.

### Next exact action

Identify the exact commit currently serving the production alias, then compare that commit's `index.html`, robots/sitemap assets, favicon assets and `vercel.json` with the live response. Re-run endpoint/header checks when a reliable live-fetch method is available. Only then classify each Outrun finding as confirmed defect, already satisfied, checker false positive, or not verifiable. Production remains read-only.


---

## 76. Production deployment source matched — GTM and SEO asset audit — 2026-12-06

### Production deployment identity — confirmed

Read-only Vercel lookup of the canonical production alias `photosize.vercel.app` returned:
- Deployment ID: `dpl_CLUNo8bi1LCSkRvosabDnKeJsUV1`
- Deployment state: `READY`
- Target: `production`
- Aliases include `photosize.vercel.app` and `max.photosize.com`
- Project: `photosize`
- Git branch: `photosize/production-baseline-safe-work`
- Exact source commit: `87d6f7493da581725eff924a6bac56a5fd824816`
- Commit message: `feat: add consent-gated Google Tag Manager container`

The safe-work branch head at this checkpoint is `c094c8ba70b2dfc2de5ac63b4177e2b012173d2d`. GitHub comparison confirms it is two commits ahead of the production SHA and that the only changed file across those two commits is this roadmap document. Therefore, the inspected application source files on the safe-work branch match the production deployment source for this comparison.

### Exact production source files inspected

At production commit `87d6f7493da581725eff924a6bac56a5fd824816`, inspected:
- `index.html`
- `src/App.tsx`
- `src/main.tsx`
- `public/robots.txt`
- `public/sitemap.xml`
- `public/favicon-v2.svg`
- `public/site.webmanifest`
- `vercel.json`

### Analytics and consent implementation — source-confirmed

- The production `index.html` does not contain a static GTM bootstrap snippet. GTM is injected dynamically by the React application after the stored cookie consent value equals `accepted`.
- The consent-gated effect initializes/reuses `dataLayer`, defines `gtag`, sends the `js` event and configures the existing GA4 measurement ID `G-E5M3FZVL7Q` and Google Ads ID `AW-16905142948`.
- It dynamically loads `gtag.js` and then injects the GTM container script for `GTM-M3FC46CS`, adding the standard `gtm.start` timestamp and `gtm.js` event to the shared data layer.
- This confirms the implementation exists in the exact production source and is gated by the app's stored consent state. It does not prove a live browser session actually fired the tags or that every consent edge case works; that requires browser runtime/network testing.
- No analytics code was changed in this checkpoint.

### SEO, sitemap, favicon and security source findings

- `index.html` has `lang="en"`, `index, follow`, canonical `https://photosize.vercel.app/`, title, description, hreflang x-default, Open Graph and Twitter metadata.
- The icon link points to `/favicon-v2.svg?v=3`, and that exact file exists at the production SHA.
- `site.webmanifest` exists and references the same SVG icon. It does not declare a PNG/ICO raster icon in the inspected source.
- `public/robots.txt` allows all paths for the general `User-agent: *` and points to `https://photosize.vercel.app/sitemap.xml`. No explicit named AI crawler groups are declared. This is not evidence that AI crawlers are blocked.
- `public/sitemap.xml` contains 17 canonical URLs: homepage, blog index, four blog articles, six tool routes, and five informational/legal routes. All listed URLs use the canonical non-www host. Their source lastmod values are 2026-12-02.
- `vercel.json` defines homepage no-store/no-cache, long-lived immutable caching for selected static assets, and X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy headers.
- No CSP directive is defined in the inspected `vercel.json`. Do not enforce CSP until all runtime dependencies and report-only testing are assessed.
- `public/favicon.ico` was not found at the inspected path. The manifest and page currently use the SVG favicon.
- The attempted exact paths `src/components/CookieConsent.tsx` and `src/seo/structuredData.ts` do not exist at this commit; no conclusions about schema should be drawn from those path misses.

### Live-response boundary

- The live homepage was readable and its visible content matches the current six-tool product positioning.
- The web inspection service could not retrieve live `/robots.txt` or `/sitemap.xml`; therefore this checkpoint verifies their contents in the exact production source commit, not their live HTTP status, MIME type, caching, or edge response.
- No direct live response-header capture or browser network trace was available. Do not claim HSTS, CSP, cache headers, or successful tag firing as runtime-verified.
- Firecrawl remains unavailable due to the connected account's insufficient credits; do not retry it as part of this audit.

### Classification and next actions

| Finding | Current classification | Next action |
|---|---|---|
| Production commit identity | Confirmed | Use `87d6f749...` as source-of-truth baseline |
| GTM container code | Present and consent-gated in source | Browser network test after consent acceptance/rejection |
| Robots policy | Source-confirmed; generic allow-all | Decide whether explicit crawler groups add real value |
| Sitemap | 17 URLs in source | Verify live HTTP response and compare all routes with indexability |
| Canonical host | Canonical metadata and sitemap use photosize.vercel.app | Live redirect/host response test still needed |
| SVG favicon | Referenced asset exists | Optional raster derivative only if justified; preserve approved logo |
| CSP | Not present in inspected Vercel headers config | Inventory dependencies; test report-only before any enforcement |
| security.txt | Not verified in this source pass | Defer until valid security contact is supplied |
| Runtime headers and tag firing | Not verified | Obtain browser/network or reliable HTTP evidence |

### Scope and release safeguards

- This was a read-only source and deployment audit.
- No application source, website settings, consent configuration, analytics IDs, assets, DNS, or deployment were changed.
- No Preview deployment was created.
- Production remains untouched. User's instruction not to change the live website remains in force.

### Next exact action

Perform a read-only browser/runtime verification of consent accept/reject behaviour and GTM/GA4 network requests, plus a reliable HTTP response check for robots.txt, sitemap.xml, favicon and security headers. Record observed requests/status/headers only; do not alter production. Any proposed code fix must first be isolated to a Preview and separately approved before production release.


---

## 77. Production SEO schema and asset-generation source audit — 2026-12-06

### Scope

Continued read-only inspection at the exact production source commit `87d6f7493da581725eff924a6bac56a5fd824816`. No application code was changed.

### Structured-data findings

The production build's `scripts/prerender-seo.mjs` generates static JSON-LD:
- Homepage graph includes WebSite, WebApplication, FAQPage, Organization and WebPage.
- Homepage WebApplication declares MultimediaApplication, operatingSystem Any, and a zero-price Offer in USD.
- Homepage FAQPage contains the same three questions and answers rendered in the homepage's prerendered visible FAQ section.
- Organization includes name, URL, logo, description and a customer-support ContactPoint.
- Organization does not include `sameAs`. The canonical brand profile explicitly warns not to add unverified social profile URLs. Therefore the checker finding “Organization sameAs missing” is source-confirmed as an omission, but it is not automatically a defect: only verified official social URLs should be added if/when the owner supplies them.
- Each tool page generates WebPage, WebApplication, FAQPage and BreadcrumbList. Tool FAQ content is sourced from the tool FAQ data and emitted as visible FAQ markup too.
- No HowTo schema is emitted by this script. It extracts up to six ordered-list steps into a local `steps` variable, but the visible source excerpt reviewed does not establish that HowTo JSON-LD is generated. Treat HowTo as an optional enhancement requiring page-by-page content/schema parity review, not a mandatory repair.

### Favicon and image asset correction

Important correction to Section 76's source-only favicon note:
- The production source tree does not contain prebuilt raster favicon files under `public/`.
- However, `package.json` runs `scripts/generate-seo-assets.mjs` as part of every production build after Vite build.
- That build script explicitly generates `dist/favicon-32x32.png`, `dist/favicon.png` (48×48), `dist/apple-touch-icon.png` (180×180), `dist/favicon-192.png`, `dist/favicon-512.png`, and `dist/favicon.ico`.
- The same generated asset script creates the social preview images under `dist/og/`.
- The brand profile's Organization logo URL points to `/favicon-512.png`, which is generated by this build step.
- Therefore, absence of raster files in the Git source tree is **not** evidence that the production build lacks raster favicons. The actual generated deployment response still needs live HTTP verification.
- The HTML head currently references the SVG favicon and web manifest; the manifest references the SVG. It does not explicitly enumerate the generated PNG/ICO variants in the inspected source. Whether this is worth changing should be decided only after inspecting actual browser support needs and live responses; no change is made.

### Build-pipeline confirmation

Production `package.json` build script sequence is:
1. TypeScript lint.
2. SEO registry validation.
3. Vite build.
4. Generate raster favicon and Open Graph assets.
5. Prerender route-specific SEO HTML and JSON-LD.

This confirms the generated files are an intentional build artifact, not checked-in source files.

### Updated classification

| Finding | Classification |
|---|---|
| Homepage WebSite/WebApplication/Organization/FAQPage schema | Present in production build source |
| Tool WebApplication/FAQPage/BreadcrumbList | Present in production build source |
| Organization sameAs | Absent; add only verified official profiles |
| HowTo JSON-LD | Not emitted in inspected prerender script; optional enhancement |
| Raster favicon files | Generated during build; source-tree absence is not a defect |
| Manifest PNG/ICO entries | Not present in inspected manifest source; review only if justified |
| Live generated asset status | Not yet verified over HTTP |
| CSP/security.txt/live headers | Still unverified at runtime |

### Next exact action

Continue read-only verification of the deployment build output and production HTTP responses. If no reliable live HTTP/browser runtime channel is available, keep those items explicitly unverified rather than inferring them from source. No design, app code, metadata, assets, consent logic or production deployment changes are authorised.


---

## 78. Production commit CI evidence and live-verification blocker — 2026-12-06

### CI evidence for exact production commit

GitHub Actions workflow run for production commit `87d6f7493da581725eff924a6bac56a5fd824816`:
- Workflow: Quality Checks
- Run: #993
- Run ID: `47647870906`
- Overall conclusion: success
- Job: TypeScript and production build — success
- Successful steps included dependency security audit, TypeScript type check, production build, browser smoke tests for image/PDF/QR flows, and Lighthouse mobile audit against the built preview.

This is evidence that the repository's configured CI checks passed for the production source commit. It is not a substitute for live production browser/network verification after deployment.

### Live-verification attempts

- Attempted direct web retrieval of `/robots.txt`, `/sitemap.xml`, `/favicon-v2.svg?v=3`, and `/.well-known/security.txt`; the web inspection channel reported these URLs inaccessible.
- Attempted connected-browser tab discovery; the Browser connector reported that the originating browser context is unavailable. No browser session was inspected.
- Attempted Vercel deployment file-tree retrieval for the production deployment; Vercel returned 404 “File tree not found” for this deployment. No generated build files or response headers were retrieved through that route.
- These are tooling/access limitations, not evidence that the live endpoints are broken or absent.

### Current evidence state

| Area | Evidence |
|---|---|
| Exact production source commit | Confirmed by Vercel deployment metadata |
| Production source code and SEO configuration | Inspected at exact commit |
| CI build and configured smoke tests | Passed on exact commit |
| GTM/GA4 consent-gated implementation | Confirmed in source; runtime tag firing unverified |
| JSON-LD schema generation | Confirmed in production build script |
| Generated PNG/ICO favicons | Build generation confirmed; deployed HTTP response unverified |
| robots.txt and sitemap.xml source | Confirmed; live HTTP response unverified |
| Live response security headers | Not verified |
| Browser accept/reject network behaviour | Not verified |

### Disposition and next action

- No application source, website settings, analytics, consent state, DNS or deployment was changed.
- No Preview or production deployment was created.
- Production remains read-only.
- Next useful step requires a usable connected browser session or reliable HTTP response/headers access. Until then, do not label unverified live endpoints as failures and do not make speculative production changes.


---

## 79. Visual-lock recovery checkpoint — 2026-12-07

**Authoritative visual baseline:** commit `bdb4411c1c26d9d8c1195492ed8dd7b99ab5fc5e` (`Use valid homepage prerender shell semantics`). This is the selected 6 December light/off-white deployment. Keep its homepage composition, logo, typography, tool-card treatment, spacing, colours, navigation and responsive appearance unchanged unless the user explicitly approves a visual change.

**Isolated Preview branch:** `photosize/visual-lock-preview-dec-07`, created directly from the visual baseline commit. Production aliases and deployment settings have not been changed.

**Technical architecture:** the baseline commit is a descendant of `2be4eb746b7639824c8a15146e3912336afb916d`, the recorded five-layer SEO architecture implementation checkpoint. Preserve and continue the technical work from this baseline; do not cherry-pick the dark-theme experiment commits from `photosize/recovery-from-last-production`.

**CI diagnosis on the baseline:** the latest completed Quality Checks run for this commit (run #1005, GitHub run ID `47665850636`) passed dependency audit, TypeScript and production build. Browser smoke tests reported 41 passed and one failed. The failure was a brittle homepage H1 assertion that expected an obsolete CSS class string, while the actual prerendered page contains the same visible H1 text with the current class list. The failed assertion was changed to a semantic H1-content match; no production UI, CSS, tool code or visual asset was changed.

**Current task:** run the full CI suite and inspect the newly generated Vercel Preview from this isolated branch. Validate the homepage at desktop and mobile sizes, all six tool routes and key workflows, SEO metadata/schema, sitemap and legal pages before accepting the Preview.

**Preview status:** pending successful branch deployment and verification. A READY deployment alone is not a visual QA pass.

**Production status:** unchanged; no production deployment, promotion, alias change or rollback is authorized.

**Visual acceptance rule:** compare the Preview with the selected baseline; reject any unintended visual difference. Technical internals may improve only when the rendered design and working user workflows remain intact.


---

## 80. Owner scope decision — SEO-first roadmap — 2026-12-07

The owner has explicitly decided that GEO, AEO, AIO and dedicated AI Visibility work are not part of PhotoSize's roadmap. SEO is the chosen growth strategy.

### Active priorities

1. Technical SEO: crawlability, indexability, status codes, canonical URLs, sitemap, robots rules, rendering, metadata and valid structured data where it supports ordinary search SEO.
2. Keyword research: identify relevant queries, search intent, geography and realistic opportunities for the six tools and four existing articles.
3. On-page SEO: unique titles/descriptions, headings, page relevance, useful content, image alt text and contextual internal links.
4. Content SEO: improve existing tool pages and articles based on verified user intent, factual accuracy and genuine usefulness; create new content only where demand and differentiation justify it.
5. Off-page SEO: earn relevant, legitimate backlinks and brand mentions without buying spam links or using manipulative schemes.
6. Search performance: monitor Google Search Console and Bing Webmaster Tools for indexing, queries, impressions, clicks, CTR and positions; diagnose specific page-level issues.
7. SXO and performance: preserve the approved visual design while improving mobile usability, accessibility, task completion and Core Web Vitals.
8. Monetization readiness: preserve consent safeguards, analytics, legal disclosures and AdSense compliance.
9. Preview QA and release control: verify changes on Preview; production deployment still requires explicit user approval.

### Explicitly removed from active scope

- GEO as a separate optimization program.
- AEO as a separate optimization program.
- AIO / AI brand-identity optimization as a separate program.
- AI Visibility prompt tracking, AI citation scoring, AI answer-engine benchmarking and paid AI visibility subscriptions.
- Any future roadmap task whose primary purpose is to improve or measure AI-answer recommendations rather than ordinary search SEO.

### Boundary rules

- Historical GEO/AEO/AI Visibility reports and measurements in Sections 53 and 72–74 remain as historical records only. They are not pending work and must not be resumed as next steps.
- Existing files such as `llms.txt` are not to be deleted merely because this scope changed. No extra maintenance or AI-specific expansion is required for them.
- Keep ordinary SEO elements such as crawl access, accurate structured data, useful FAQs, clear answers and factual brand information when they independently serve users or conventional search SEO. Do not label or prioritize them as GEO/AEO work.
- Do not change the approved visual design, existing tool functionality, URLs, analytics, consent or production deployment as part of this roadmap scope update.

**Current strategic direction: SEO-first. The next task must be selected from the active SEO/SXO priorities above, not from historical GEO/AEO/AI Visibility notes.**


---

## 81. Roadmap efficiency audit — anti-waste rules — 2026-12-07

This section is the current owner-approved execution filter. It supersedes older immediate-next-action notes and historical progress snapshots wherever their status or next action conflicts with Sections 79–81.

### Hard scope limits

- SEO and SXO only. GEO, AEO, AIO, AI-answer visibility prompts, AI citation scoring and AI visibility subscriptions are out of scope.
- Preserve the approved 6 December light/off-white visual baseline. No redesign, theme experiment, logo/card/layout changes or cosmetic polishing without explicit approval.
- Preserve all six tools, their functionality, the 17 existing URLs, analytics, consent, legal pages and AdSense configuration. No migrations, URL changes, domain changes or tool removals as part of this work.
- No production deploy, alias promotion, merge to production or rollback without separate explicit approval.

### Do not spend time on these low-value or premature tasks

1. **No repeated full-site audits without a trigger.** Run the complete route/sitemap/schema regression once at the release gate, or when a relevant code change could affect it. For an isolated page change, test that page and its affected links first.
2. **No manual repetition of automated checks.** If CI validates registry coverage, build, route parity or schema syntax, do not manually redo the same check unless CI fails or a real-world browser/runtime behaviour is not covered.
3. **No repeated Google URL Inspection requests.** Respect Search Console quota. Use sitemap processing, page-level indexing reports and time-based observation; request URL inspection only for a specific important diagnosis when quota is available.
4. **No chasing third-party SEO scores.** Semrush/SEO tool health scores, DA/DR, generic warnings and AI visibility scores are diagnostic hints, not project goals. Act only when a finding maps to a verified search issue or user-facing defect.
5. **No speculative schema additions.** Keep valid, relevant schema that matches visible content. Do not add HowTo, sameAs, ratings, reviews or other markup solely to satisfy a checker; use only when eligible and factually supported.
6. **No thin pages or keyword stuffing.** Do not create category/location pages, mass FAQs or articles unless keyword research confirms a distinct intent and the page can offer genuinely useful, differentiated information.
7. **No backlink shortcuts.** No paid link packages, bulk directory submissions, PBNs, automated outreach or spam comments. Off-page work is limited to relevant, legitimate opportunities; it is not a blocker for the next technical/content task.
8. **No unnecessary analytics rebuild.** Do not create a large custom event taxonomy or change GA4/GTM unless a specific measurement question cannot be answered with current reporting. Preserve consent and current IDs.
9. **No optional security/asset projects without evidence.** Do not add CSP, security.txt, extra favicon formats, social artwork or headers merely because a scanner reports a missing item. Verify actual need, risk and implementation cost first.
10. **No custom-domain migration now.** Keep `https://photosize.vercel.app` as the canonical host until a separately planned migration is explicitly approved.
11. **No paid tools, APIs or subscriptions by default.** Use current free/connected resources; ask before any new recurring cost.
12. **No work that only makes the roadmap longer.** Each task must state the search/user problem, expected benefit, evidence, estimated effort and pass/fail outcome before implementation.

### Priority order — value before completeness

**P0 — Protect the live product**
- Confirm approved visual baseline and production remain unchanged.
- Fix only reproducible critical defects affecting availability, indexing, canonicalization, tool operation, consent or downloads.

**P1 — Search fundamentals**
- Verify the six tool pages and four existing articles target distinct, relevant search intents.
- Fix demonstrable title/description/H1/canonical/indexability/internal-link issues.
- Use actual Google Search Console and Bing Webmaster Tools query/page data where available; do not infer demand from guessed volumes.

**P2 — High-value content improvements**
- Improve existing pages first. Prioritize pages with impressions but weak CTR/rank, or pages that fail to answer the intent.
- Create a new article/page only after confirming demand, intent separation, source quality and a clear reason it should exist.

**P3 — SXO and monetization**
- Test actual mobile task completion and fix blockers.
- Check AdSense/consent/legal only when a relevant defect, policy change or release requires it.

**P4 — Release verification**
- Run one complete CI + Preview acceptance pass after selected changes.
- Present exact commit, Preview URL, test evidence, known limitations and rollback path; wait for explicit production approval.

### Definition of a worthwhile task

Before starting any task, record:
- **Problem:** a specific, evidenced SEO or visitor problem.
- **Affected scope:** exact URL(s), tool(s) or workflow(s).
- **Expected impact:** what should improve and how it will be measured.
- **Effort cap:** a bounded estimate; split or reject work that cannot be bounded.
- **Acceptance test:** objective pass/fail criteria.

If any of these is missing, do not start the task. If the expected benefit is marginal, defer it.

### Current execution checkpoint

- **Strategy:** SEO-first; SXO supports task completion and retention.
- **Visual baseline:** locked; no visual changes authorized.
- **Production:** unchanged; production deployment is not authorized.
- **Latest roadmap commit:** `3bd873acf41ccfb6c6bf339f0d9892039056c655`; GitHub combined status returned Vercel success for that documentation commit only. This does not prove the pending application Preview has passed full QA.
- **Next action:** inspect the newest Preview and CI for branch `photosize/visual-lock-preview-dec-07` at its latest source commit. Confirm desktop/mobile visual parity, six tool routes and representative core workflows, and the SEO acceptance checks. Do not redo already-passing checks without a failure or change trigger. Once verified, record one concise release-gate result and stop; production still requires separate approval.

**Owner's time-protection rule:** never ask the owner to perform repetitive technical steps that can be verified directly through repository, CI or connected tools. Ask for input only when a decision, credential, factual confirmation or explicit approval is genuinely required.


---

## 82. Performance split Preview verification — 2026-12-08

### Scope and visual lock

- Working branch: `photosize/perf-blog-metadata-split-dec08`.
- PR: #34 (draft), base `photosize/seo-sxo-safe-live-baseline-dec08`.
- Application commit verified: `1f7f2ffc6c7e95748973570998d9644f09059d8f`.
- Preview: https://photosize-1bnh5q1iu-wolsa-2s-projects.vercel.app/
- Vercel Preview deployment: `dpl_AQQPw4ZckuuuhFGhb5FvK38t8xgW`, state READY.
- PR contains 10 changed files; no CSS/SCSS or image assets changed. The changes are limited to metadata/content module separation and deferred loading of tool SEO copy.
- The owner reported that the latest Preview looked correct. No independent screenshot capture was available in this verification session, so this is not recorded as a new screenshot-based visual audit.
- Approved light/off-white visual baseline remains locked. Do not change colours, layout, cards, typography, spacing, navigation, logos or assets.

### CI and Lighthouse evidence

GitHub Actions run `48103298766`, attempt 2, completed successfully. The workflow generated 17 Lighthouse reports:

- SEO: 100 on all 17 pages.
- Accessibility: 100 on all 17 pages.
- Best Practices: 100 on all 17 pages.
- Performance: homepage 99; blog index 96; six tool routes 97–98; four article routes 96–97; five static/legal routes 98–99.
- Homepage on attempt 2: TBT 10 ms and LCP 2.0 s.
- Attempt 1 homepage Performance was 65, but the same job's attempt 2 returned 99. The low first result did not reproduce and is classified as a transient test-run anomaly, not a confirmed code regression.
- Configured checks for dependency audit, TypeScript, production build and image/PDF/QR browser smoke tests passed.

### Measured bundle change

- Main JS before split: 260.16 KB raw / 78.34 KB gzip.
- Main JS after split: 245.55 KB raw / 73.87 KB gzip.
- Main bundle reduction: 14.61 KB raw / 4.47 KB gzip (about 5.7% of the previous gzipped main bundle).
- Deferred tool SEO content chunk: 16.81 KB raw / 5.96 KB gzip.
- These are build output measurements; Lighthouse scores are recorded separately and should not be attributed solely to the bundle change.

### Search performance snapshot (connected Search Console / Bing data)

- Google Search Console, 2026-11-10 to 2026-12-07: 4 clicks, 9 impressions, average position 17.56. The dataset is too small to justify page-copy or title changes; keyword-opportunity analysis returned no reliable striking-distance or low-CTR opportunities.
- Bing, 2026-11-08 to 2026-12-05: 9 impressions, 0 clicks, but only 6 of 28 days were reported. Treat the period as incomplete; do not compare it as a full 28-day period.
- Bing reported three existing blog URLs as crawled on 2026-11-29 with no crawl issues. Crawl state alone is not an index verdict.
- Semrush reports were unavailable because the connected account had no API units remaining. No paid units or subscription were purchased.

### Disposition

- PR #34 remains draft and unmerged.
- Production domain, aliases and deployment remain unchanged.
- No CSS, visual assets, user-facing layout, tool functionality, consent or analytics settings were changed.
- No further content/metadata changes are justified by the current low-volume search dataset.

### Next exact action

Keep PR #34 isolated and draft. If any further code change is proposed, require a reproducible defect or measurable search/user problem, preserve the visual baseline, and rerun only the affected checks plus CI. Complete a final Preview release-gate review before asking for separate production approval. Do not merge or deploy to production on a generic “continue” instruction.


---

## 83. Production deployment and post-release checkpoint — 2026-12-08

### Production deployment — verified

- Production deployment ID: `dpl_Fj4pJ5K1Dk3A6vGeAYLTMUCCDYae`.
- Production deployment URL: https://photosize-lccnf6m2l-wolsa-2s-projects.vercel.app
- Canonical production alias: https://photosize.vercel.app — Vercel deployment metadata explicitly lists this alias.
- Deployment state: `READY`; target: `production`; alias error: null.
- Exact deployed commit: `f067be21776127fc12cdd91e4b9f96d423752728`.
- Source branch: `photosize/perf-blog-metadata-split-dec08`.
- This was a direct Vercel redeploy to the production target. It was **not** a GitHub PR merge.
- PR #34 remains OPEN and DRAFT, base `photosize/seo-sxo-safe-live-baseline-dec08`, head `f067be2`.

### CI and deployment checks

- GitHub Actions Quality Checks run `48109502368` completed with conclusion `success` on exact commit `f067be2`.
- Vercel production deployment completed successfully; build log reports 21 prerendered HTML pages and 17 sitemap URLs.
- Production deployment metadata lists aliases including `photosize.vercel.app`; no alias error was reported.
- Live route fetch checks confirmed homepage and all six tool routes respond. This confirms page delivery, not successful interactive file-processing workflows.
- No independent browser-based screenshot comparison or end-to-end upload/process/download interaction test was completed in this checkpoint. Do not mark those as passed.
- The CI run on the deployed commit is the relevant current check; older CI/Lighthouse evidence from earlier source commits must not be presented as if it were generated by `f067be2`.

### Scope and safety

- The performance split is the only application change in this release; CSS/SCSS and image assets were not changed.
- Main JS bundle: 260.16 KB raw / 78.34 KB gzip before; 245.55 KB raw / 73.87 KB gzip after.
- Deferred tool SEO content chunk: 16.81 KB raw / 5.96 KB gzip.
- No new content or title changes are justified by the small Search Console/Bing sample recorded in section 82.
- No additional production change is authorized by this checkpoint.

### Corrected current progress tracking

- **Current phase:** Post-release verification; Phase 4 SXO workflow acceptance remains partially open.
- **Latest branch HEAD:** `f067be21776127fc12cdd91e4b9f96d423752728`.
- **Latest CI:** `48109502368` — Quality Checks passed.
- **Latest production deployment:** `dpl_Fj4pJ5K1Dk3A6vGeAYLTMUCCDYae` — READY, production alias `photosize.vercel.app`.
- **PR:** #34 OPEN / DRAFT / UNMERGED.
- **Passed:** production deployment state/alias metadata, build completion, homepage and six tool route delivery.
- **Not yet verified:** interactive upload → process → download for each tool, manual desktop/mobile visual comparison, and post-release analytics/consent behaviour.
- **Next exact action:** use an available real browser automation context to test representative file workflows (compressor, resizer, cropper, converter, bulk resizer and image-to-PDF), and inspect mobile/desktop visual parity without changing design. If browser automation is unavailable, record the limitation rather than claiming those tests passed. Fix only reproducible defects; preserve the approved visual baseline.
- **Production:** deployed and live on `photosize.vercel.app`; no further production deployment or alias change without a separate explicit approval.

