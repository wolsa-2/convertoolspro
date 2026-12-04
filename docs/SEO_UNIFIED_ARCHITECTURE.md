# PhotoSize Unified Optimization Architecture

Status: Phase 1 audit complete; implementation branch created; production unchanged.
Date: 2026-12-04

## 1. Scope

Build one reusable architecture for five optimization disciplines across the current PhotoSize site and every future page:

- SEO: crawlability, metadata, canonical URLs, sitemap, internal links, structured data.
- GEO: useful, attributable, well-structured information that can be discovered and cited by generative search systems.
- AIO: consistent, factual brand and product information; this is a working discipline, not a universally standardized ranking system.
- AEO: direct answers, useful FAQs, semantic headings, and eligible structured data.
- SXO: accessible, fast, mobile-first tool experiences and clear task completion.

This is not a promise of rankings, AI citations, or featured snippets.

## 2. Production baseline and source of truth

- Production project: Vercel project `photosize`.
- Repository: `wolsa-2/convertoolspro`.
- Live production deployment commit: `b08bddd707b1db04940182d1dd84610a16dd20e1`.
- Live deployment branch: `photosize/tool-card-grey-shadow-dec-2026`.
- The GitHub default `main` branch is 203 commits behind this production commit. Do not base PhotoSize work on `main` until its history is reconciled.
- Implementation branch created from the exact production commit: `seo/unified-five-layer-architecture`.
- Production deployment remains untouched. No production deployment is authorized by this work.

## 3. Current source architecture

Current sources inspected:

- `src/constants.ts`: six tool definitions and categories.
- `src/toolContent.ts`: per-tool SEO titles/descriptions, long-form HTML and FAQs.
- `src/blogData.ts`: blog article records.
- `src/content.ts`: legal/static page content.
- `src/App.tsx`: route selection and client-side metadata updates.
- `src/components/ToolLayout.tsx`: tool page shell, related tools, ads, SEO body and FAQs.
- `scripts/prerender-seo.mjs`: static route generation, metadata/schema and sitemap.
- `scripts/generate-seo-assets.mjs`: generated favicons and social preview images.
- `src/components/AdUnit.tsx`: consent-gated AdSense rendering.
- `.github/workflows/quality.yml`: TypeScript, build, npm audit, Playwright and Lighthouse checks.
- `vercel.json`: redirects and response headers.

The current sitemap count of 17 is consistent with the inspected production source: homepage, blog index, four articles, six tools and five static/legal pages. The previously discussed 18-tool inventory is not the current production registry and must not be reintroduced without confirming each tool exists and works.

## 4. Confirmed architectural risks

1. The prerender script parses TypeScript source with regular expressions rather than importing the same typed data used by the application. It also hard-fails unless exactly six tools are present. This makes future page additions brittle.
2. Route metadata is duplicated between `App.tsx`, tool metadata in `toolContent.ts`, and hard-coded static-page definitions in the prerender script.
3. Blog article metadata is managed by `Blog.tsx` while prerendering separately reconstructs article routes and schema.
4. About and Contact have separate client-side rich content and shorter hard-coded prerender bodies; parity needs to be deliberately maintained.
5. The current `main` branch is not a safe implementation base for the live deployment.
6. The SEO Rank Fixer site profile and AI answer/report tracking are not configured. This means AI visibility has not yet been measured; it is not evidence that visibility is poor.
7. Google Analytics and Google Ads tags load after the existing optional-consent choice. AdSense is separately gated by consent and numeric ad-slot validation. These flows must be regression-tested, not replaced casually.
8. The current sitemap is 17 URLs, not the previously discussed 18-tool set. Every sitemap URL must be checked against the deployed HTTP response and intended canonical URL.
9. `/tool/image-placeholder` returns an actual 404. It should remain a 404 unless Search Console/backlink evidence establishes a relevant previous URL and a genuine replacement exists.
10. The current Quality Checks workflow runs on selected branch patterns and pull requests targeting `main`; the new `seo/**` branch naming pattern is not currently included in the push filters.

## 5. Target architecture

Create a typed page registry as the single route-level contract. It should normalize existing data sources rather than duplicate the content:

- tool definitions from `src/constants.ts`
- tool SEO metadata, long content and FAQs from `src/toolContent.ts`
- articles from `src/blogData.ts`
- legal copy from `src/content.ts`
- About/Contact content from a shared static-page module, after reconciling the current client and prerender variants

Each registry record should declare:

- stable page ID and route
- page type: home, tool, category, blog-index, article, informational, legal
- title, meta description, canonical URL, robots policy and social image
- visible H1 and page summary
- content/FAQ references where applicable
- breadcrumb trail and related-page IDs
- schema eligibility and schema data source
- sitemap inclusion and priority
- analytics page type / event namespace
- review status for factual claims and last-reviewed date

The registry must validate duplicate routes, missing metadata, missing content references, invalid internal links, missing tool implementations, broken related-page references and sitemap/canonical mismatches.

## 6. Rendering and publishing pipeline

One registry should drive both client-side route metadata and build-time prerendering.

Target pipeline:

1. Validate page registry.
2. Build application assets.
3. Prerender all indexable pages from the same page definitions.
4. Generate unique title, description, canonical, robots, Open Graph and Twitter metadata.
5. Generate eligible JSON-LD using the same factual source as visible page content.
6. Generate sitemap and robots rules from the registry.
7. Generate/validate internal links and related tools.
8. Run HTML, schema, sitemap, accessibility, performance and route smoke tests.
9. Produce a Vercel Preview deployment only after local/CI validation.

Avoid parsing TS/TSX source with regex in the build pipeline. Use typed imports through the existing `tsx` dependency or a build-time JSON manifest generated from typed sources.

## 7. Page templates

- Homepage: brand description, tool discovery, category navigation, concise use-case explanations and clear tool entry points.
- Tool page: direct answer/introduction, working tool, steps, real capabilities/limits, examples, relevant long-form guide, FAQs and related tools. Preserve the existing “Related Tools You Might Find Useful” placement directly beneath the tool.
- Category page: only create when there is a genuine distinct category/search intent and enough useful content; do not create thin doorway pages.
- Article: author, publication/update dates, unique title/description, meaningful original visuals, useful examples, links to relevant tools and sources where claims need support.
- About/Contact: consistent client and prerender content, accurate identity/contact details.
- Legal pages: accurate policy copy and correct metadata; no keyword stuffing.
- Future page types: must register through the same contract and pass the same quality gates.

## 8. Five optimization layers

### SEO
- Crawlable HTML, unique metadata, canonical consistency, clean status codes, sitemap/robots correctness, descriptive internal links, image alt text, performance and accessible structure.
- Structured data only where the page qualifies and the markup matches visible content.
- No guarantees of indexing or ranking.

### GEO
- Original, specific, verifiable information; clear entity and product descriptions; useful examples; source attribution for factual claims; crawlable HTML.
- Measure discovery/citations with a repeatable set of questions and source checks.
- Do not create fake reviews, fabricated authority signals, or mass-produced AI pages.

### AIO
- Maintain one factual PhotoSize brand profile: what the product does, actual tools, supported formats, processing location, limitations, owner/contact details and policy URLs.
- Ensure About, tool pages, structured data and external profiles do not contradict each other.
- Treat llms.txt as optional documentation, not a ranking requirement.

### AEO
- Answer the page's main question early and accurately.
- Use semantic H1/H2/H3 hierarchy and concise, genuinely useful FAQs.
- Use FAQ/HowTo/SoftwareApplication schema only when current Google/schema eligibility and visible page content support it; do not promise rich results.
- Avoid artificial word-count or fixed 40–60 word answer rules.

### SXO
- Preserve working tool workflows and the current Mac OS Minimalist visual direction.
- Mobile-first upload, processing, error, progress and download states.
- Accessibility, keyboard support, clear validation and helpful empty/error states.
- Optimize Core Web Vitals without trading away image-processing reliability.
- Keep ads from obstructing the primary task or misleading users.

## 9. Monetization, analytics and legal safeguards

- Preserve AdSense publisher ID, real numeric slots, ads.txt and current lazy-loading behaviour unless tests prove a specific defect.
- Preserve existing optional-consent gating while auditing whether a certified CMP/TCF implementation is required for the site's EEA/UK advertising setup.
- Preserve GA4 and Google Ads IDs; add event measurement only after documenting consent requirements and avoiding duplicate page_view events.
- Define useful events: tool_open, file_selected, process_started, process_succeeded, process_failed, download_completed, related_tool_clicked and article_to_tool_click. Do not send filenames, image contents or other sensitive user file data.
- Keep Privacy Policy, Terms, Disclaimer and Contact routes available and consistent with actual technical behaviour.

## 10. Acceptance gates

A page may be released to Preview only when:

- it has a unique title, description and canonical;
- the prerendered HTML contains the expected H1 and primary content;
- its route returns the intended status;
- structured data parses and matches visible content;
- sitemap includes only intended canonical 200 URLs;
- internal and related links resolve;
- images have appropriate dimensions/alt/loading behaviour;
- mobile and keyboard checks pass;
- existing tool processing/download tests pass;
- AdSense, consent, GA4, legal routes and 404 behaviour regressions pass;
- Lighthouse and build checks are reviewed.

## 11. Rollout sequence

1. Reconcile production branch, deployment settings and CI triggers.
2. Introduce typed page registry and validation.
3. Make prerendering consume the registry rather than regex-parsed source.
4. Make client metadata, breadcrumbs, related links and sitemap consume the same registry.
5. Add category-page capability without generating thin pages.
6. Add content-quality and factual-review gates for GEO/AIO/AEO.
7. Add consent-safe analytics events and AI visibility measurement.
8. Run full Preview regression; request explicit approval before any production promotion.

## 12. Non-goals

- No production deployment without explicit approval.
- No deletion or renaming of existing tools, routes, legal pages, ads or analytics without evidence and a migration plan.
- No paid AI API dependency for core SEO/GEO/AEO functionality.
- No fabricated backlinks, fake author credentials, fake reviews, or guaranteed AI citations/rankings.
- No keyword stuffing or article length targets detached from user intent.

## 13. Initial implementation notes

The isolated implementation branch now contains:

- `src/seo/pageRegistry.ts`: typed route metadata, canonical URLs, robots policy, sitemap priorities, breadcrumbs and related-tool relationships.
- `src/seo/brandProfile.ts`: one fact-based PhotoSize identity profile used by the homepage Organization/WebSite structured data.
- `scripts/prerender-seo.mjs`: imports the typed sources through `tsx`; no longer regex-parses TypeScript files or assumes exactly six tools.
- `src/App.tsx`: client-side route metadata is read from the page registry.
- `src/components/ToolLayout.tsx`: tool breadcrumbs and related-tool relationships are registry-driven.
- `src/components/ToolLayout.tsx` and the prerenderer are being kept aligned so source HTML presents the related-tools block before long SEO content, matching the rendered page order.

The current source contains an older unused About copy in `src/content.ts` with claims about unrelated tools and WebAssembly. It must be reconciled or retired only after confirming all consumers; the live About route currently uses `StaticInfoPage` and a separate prerender body.

Initial preview verification before the latest follow-up commits confirmed all 17 sitemap URLs returned HTTP 200 with matching canonical URLs; the intentional unknown tool route returned HTTP 404. The first CI run passed dependency audit, TypeScript and production build, plus Playwright image/PDF/QR smoke tests. Its Lighthouse step was cancelled when a newer commit superseded the run; the latest branch commit must complete its own CI and Preview verification before this phase is considered accepted.
