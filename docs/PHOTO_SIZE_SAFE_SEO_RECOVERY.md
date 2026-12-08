# PhotoSize — Live Production Design Baseline and Safe SEO/SXO Recovery

**Date:** 2026-12-08

## Authoritative visual baseline (corrected)

The authoritative baseline is the exact source currently attached to the production alias `https://photosize.vercel.app`, not the older `photosize/tool-card-grey-shadow-dec-2026` branch tip.

Verified from Vercel:
- Production alias: `photosize.vercel.app`
- Production deployment: `dpl_GsF2KLbLGpTidDKp2M9btf8Kxkn8`
- Deployment state: `READY`
- Production Git branch: `photosize/visual-lock-preview-dec-07`
- Exact deployed commit: `5ee85f500df8836bed1c2b3f0e1e5ff579c49509`
- Deployment alias mapping includes `photosize.vercel.app`.

The previous recovery branch `photosize/seo-sxo-safe-light-baseline-dec08` was incorrectly created from the older commit `b08bddd707b1db04940182d1dd84610a16dd20e1`. That source is older than the live production commit and must NOT be used as the current design baseline.

## Correct recovery branch

- Branch: `photosize/seo-sxo-safe-live-baseline-dec08`
- Starting commit: `5ee85f500df8836bed1c2b3f0e1e5ff579c49509`
- This branch starts from the exact production source and therefore preserves the current deployed design and code state at branch creation.

## Confirmed theme behavior in the live source

- `index.html` applies the `dark` class only when `localStorage.getItem('theme') === 'dark'`.
- `index.html` declares `theme-color` as `#FFFFFF`.
- `src/App.tsx` initializes dark mode only when `readStorage('theme') === 'dark'`.
- The app therefore defaults to light mode unless the visitor explicitly has dark mode saved.
- Existing CSS contains explicit dark-mode selectors for users who select dark mode; preserve them and do not force a global dark default.

## Scope and non-negotiable rules

- Keep the exact live production design as source of truth: layout, colors, typography, logo, cards, icons, shadows, spacing, responsive behavior and tool interfaces.
- No visual redesign, dark-theme default, CSS override sweep, or broad component rewrite.
- SEO and SXO only. GEO/AEO/AIO and AI-visibility work are out of scope.
- Do not change the six working tools, upload/download, cropper interaction, or mobile behavior unless a specific verified defect requires it.
- Keep analytics and ad scripts consent-gated. Never duplicate tags or bypass consent for an audit crawler.
- Preserve visible contact/support functionality.
- Do not deploy to production without separate explicit approval.

## Audit evidence and implementation gates

The user's audit screenshot reports failed checks for Image ALT, Responsive Images, Google Analytics detection, Favicon, Modern Image Format, Render-Blocking Resources and Plaintext Emails. It separately marks Meta Descriptions and Heading Tags as passed. The summary and detailed test sections do not fully agree, so verify exact live requests/elements before changing code.

Verified live source observations:
- Favicon SVG `/favicon-v2.svg?v=3` is referenced; web manifest is referenced.
- Inter font is preloaded from Google Fonts; do not alter until exact render-blocking resource evidence is available.
- Existing analytics are consent-gated; preserve consent behavior.
- Contact email is intentional visible support information; do not remove it solely to silence a scanner.
- Six homepage tool images use JPEG assets with `.png.jpg` names; inspect actual dimensions and delivery before creating responsive/WebP variants. Preserve original artwork and visual appearance.
- Decorative tool icons with empty ALT and `aria-hidden=true` should remain decorative; meaningful images need descriptive ALT.

## Execution sequence

1. Build a Preview from this branch and compare its desktop/mobile rendering with the current production site. Since it starts from the exact production commit, any difference must be explained before proceeding.
2. Verify each failed audit item against the production source and live network behavior.
3. Implement only evidence-backed, low-risk SEO/SXO changes.
4. Run CI and full regression tests for all six tools and responsive layouts.
5. Recheck Preview visual parity against production.
6. Present exact evidence and wait for explicit production approval.

**Production remains unchanged by this recovery branch creation.**
