# PhotoSize — Safe SEO/SXO Recovery

**Date:** 2026-12-08  
**Purpose:** Continue SEO/SXO work without changing the approved PhotoSize visual design.

## Source of truth

- Approved visual and functional baseline: `photosize/tool-card-grey-shadow-dec-2026`
- Baseline commit: `b08bddd707b1db04940182d1dd84610a16dd20e1`
- Recovery branch: `photosize/seo-sxo-safe-light-baseline-dec08`
- Recovery branch was created directly from the exact approved baseline commit above.
- Production domain: `https://photosize.vercel.app`; no production deployment is authorized by this work.

## Root cause of the dark design regression

The SEO working branch `seo/unified-five-layer-architecture` was compared with the approved baseline. Its changes explicitly changed the default theme in two places:

1. `index.html`: changed the early theme script from `localStorage.getItem('theme') === 'dark'` to `localStorage.getItem('theme') !== 'light'`, causing dark mode for visitors with no saved theme.
2. `src/App.tsx`: changed initial `isDarkMode` state from `readStorage('theme') === 'dark'` to `readStorage('theme') !== 'light'`, also causing dark mode by default.
3. `index.html`: changed theme-color from white to `#0F172A`.
4. `src/index.css`: added a large dark-mode visual override section (227 changed lines), affecting backgrounds, navigation, footer, cards, tool panels, typography and buttons.

These are confirmed source differences, not assumptions. Do not copy these changes into the recovery branch.

## Recovery rules

- Preserve the approved light appearance, royal-blue accents, grey tool cards, borders, shadows, typography, spacing and responsive layout.
- Do not copy the SEO branch's `index.html` theme changes, dark-mode default in `src/App.tsx`, or dark visual override additions in `src/index.css`.
- Do not replace the approved branch wholesale with the SEO branch.
- Do not alter the six working tools, upload/download flows, cropper interaction, or mobile layout as part of SEO work.
- Port only individually reviewed SEO/SXO changes with a demonstrated benefit and no visual/function regression.
- Keep existing cookie-consent gating for GA4/Google Ads; never duplicate tags or weaken consent just to satisfy an audit crawler.
- Keep intentional decorative images with `alt=""` and `aria-hidden="true"`; add descriptive ALT only to meaningful content images.
- Keep visible contact/support functionality; do not remove email links merely to silence an audit warning.
- Do not deploy to production without a separate explicit user approval.

## Verified audit and asset notes

- The supplied audit screenshot marks Meta Descriptions and Heading Tags as passed. Do not rewrite these without new evidence.
- The detailed failed checks shown include Image ALT, Responsive Images, Google Analytics detection, Favicon, Modern Image Format, Render-Blocking Resources and Plaintext Emails. Verify each against exact current routes and live requests before coding.
- Approved baseline `index.html` references `/favicon-v2.svg?v=3`; the file exists in `public`. A conventional `favicon.ico` and `favicon-32x32.png` were not present in the inspected baseline. Verify actual live HTTP responses and crawler support before adding formats.
- Six homepage tool images use existing JPEG assets with `.png.jpg` filenames. Inspect actual dimensions and rendered sizes before generating responsive variants; preserve originals and existing visual appearance.
- The baseline preloads the Inter font and uses a stylesheet. Obtain the audit's exact render-blocking resource list before changing font/CSS loading.
- Analytics tags in the inspected SEO branch are consent-gated. Audit detection may differ when the crawler does not accept consent; inspect network behaviour before modifying.

## Next steps

1. Build a Preview from this recovery branch and compare it against the approved baseline; no visual source changes should be present.
2. Verify the seven audit findings individually against the current production and baseline Preview.
3. Implement one low-risk, evidence-backed SEO fix at a time on this recovery branch.
4. Run CI and inspect desktop/mobile Preview screenshots and all six tool workflows after each implementation batch.
5. Record only verified fixes and measured results in the roadmap.
6. Obtain explicit approval before any production deployment.
