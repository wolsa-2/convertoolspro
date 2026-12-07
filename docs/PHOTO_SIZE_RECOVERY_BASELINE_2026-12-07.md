# PhotoSize recovery baseline — 2026-12-07

## Verified baseline

- Repository: wolsa-2/convertoolspro
- Recovery branch: photosize/recovery-from-last-production
- Branch created directly from the last successful Production deployment commit:
  - Commit: bdb4411c1c26d9d8c1195492ed8dd7b99ab5fc5e
  - Deployment: dpl_DiwkaGDNYCiXuvxzVbGRFKP8yoQ6
  - Deployment URL: https://photosize-h4ihjlfgq-wolsa-2s-projects.vercel.app/
  - Production alias at deployment time: https://photosize.vercel.app/
  - Deployment state: READY
  - Deployment created: 2026-12-06T15:20:12.469Z

## Why recovery is required

The user identified the previous day's successful Production deployment as the correct starting point. A later experimental Preview at commit deef30774b6960338fdb4da8a7b693501995c84 was incorrectly used as a baseline in prior assistance.

GitHub comparison confirms the experimental Preview history and Production baseline have diverged. Do not merge the experimental Preview branch into this recovery branch. The recovery branch must remain based on bdb4411 unless a later change is independently reviewed and deliberately cherry-picked.

## Verified code-level observation

The Production deployment's prerendered homepage HTML contains light-surface classes. The client application reads the saved theme preference from localStorage and applies the dark class. The initial HTML and hydrated React output therefore need explicit parity testing, including first-paint behaviour with both light and dark saved preferences.

The homepage tool cards are anchor elements, not buttons. Dark-mode CSS selectors that target only `.grid > button` do not cover those cards. Any future card contrast correction must target the actual anchor markup and must be tested against the rendered page.

## Safety rules

- Do not change production or promote a deployment without explicit user approval.
- Preserve the existing PhotoSize brand mark, routes, six tools, tool processing, SEO metadata, consent, AdSense, analytics and legal pages.
- Do not redesign the site. Fix only verified regressions.
- Test the exact recovery branch Preview on mobile and desktop before proposing any release.

## Next actions

1. Confirm the recovery branch Preview deployment and its exact commit.
2. Compare its first paint and hydrated homepage with the user's last-known-good Production appearance.
3. Audit all six tool workflows and mobile layout.
4. Make a single, scoped fix batch only after the visual regression is reproduced.
5. Run CI, sitemap/canonical/schema checks and browser regression tests.
6. Provide a Preview and wait for explicit production approval.
