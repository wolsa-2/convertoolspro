# PhotoSize — Custom Domain and AdSense Launch Checklist

**Status:** Deferred until the website is complete and the user purchases a custom domain.  
**Current production URL:** https://photosize.vercel.app/  
**Working branch:** `seo/unified-five-layer-architecture`  
**Rule:** This checklist is preparation only. Do not buy a domain, create an account, change account settings, or deploy to production without the user's explicit instruction.

## 1. Before buying the domain

- [ ] Complete website functionality, content quality, SEO technical checks, mobile UX and accessibility review.
- [ ] Confirm all six current tools work end-to-end on desktop and mobile.
- [ ] Confirm legal pages accurately describe actual data, cookies, analytics and advertising behaviour.
- [ ] Confirm sitemap contains only intended canonical indexable pages.
- [ ] Confirm no unresolved critical/high-severity CI or Preview failures.
- [ ] Prepare a final production release report and obtain explicit approval before any production deployment.

## 2. Custom-domain setup

- [ ] User selects and purchases the domain.
- [ ] Add the domain to the existing Vercel project; do not create a duplicate project.
- [ ] Configure DNS records exactly as Vercel instructs.
- [ ] Verify domain ownership and TLS/HTTPS certificate readiness.
- [ ] Choose one canonical hostname (www or apex) and configure a single permanent redirect from the alternate hostname.
- [ ] Update the canonical origin centrally in the page registry and any site-wide metadata/configuration.
- [ ] Verify HTTP-to-HTTPS and hostname redirects, HSTS/security headers, canonical tags, Open Graph URLs, sitemap and robots.txt.
- [ ] Test every sitemap URL and all six tool workflows on the custom domain.
- [ ] Keep the Vercel URL behaviour deliberate; do not allow duplicate indexable copies.
- [ ] Submit the custom-domain property and sitemap in Google Search Console; verify Bing Webmaster Tools as appropriate.
- [ ] Inspect representative URLs and monitor indexing/canonical selection.

## 3. AdSense account and application

- [ ] User creates the AdSense account after the custom domain is active.
- [ ] Add and verify the exact custom domain in AdSense.
- [ ] Check site ownership, policy status and application requirements in the live account; do not assume approval.
- [ ] Verify the publisher ID and ad-unit/slot IDs against the account. Never invent or substitute IDs.
- [ ] Confirm `ads.txt` contains the exact account-provided publisher record and is served as HTTP 200 text/plain.
- [ ] Confirm ad placements do not obstruct upload, processing, progress, error or download controls.
- [ ] Apply only after the site is complete, navigable, useful, policy-compliant and available on the custom domain.
- [ ] Wait for Google's actual review result; do not claim approval before the account reports it.

## 4. Consent and privacy configuration

- [ ] Inspect AdSense **Privacy & messaging** after account creation.
- [ ] Determine applicable EEA/UK/Switzerland and US state privacy obligations for the site's actual traffic and ad serving.
- [ ] Configure a Google-certified CMP and TCF integration if required by Google's then-current policy for the site's serving regions.
- [ ] Publish and test the relevant privacy messages in the account.
- [ ] Reconcile the site's cookie banner, Cookie Settings UI and Privacy Policy with the actual published CMP and consent behaviour.
- [ ] Verify accept, reject, granular choice (if offered), withdrawal and consent-state persistence.
- [ ] Ensure analytics and advertising tags respect the actual consent state.
- [ ] Never weaken consent checks just to make ads appear in Preview or tests.

## 5. Live diagnostics and safety

- [ ] Verify GA4 receives expected page views without duplicate events.
- [ ] Verify privacy-safe tool events only; never transmit filenames, image bytes or private file content.
- [ ] Verify Google Ads tag configuration only if it is intentionally used.
- [ ] Verify AdSense requests/rendering through approved diagnostics.
- [ ] Never click the site's own ads, ask others to click, or generate artificial impressions/clicks.
- [ ] Check policy center, ads.txt status, consent diagnostics and account alerts.
- [ ] Record the date, evidence, exact domain and configuration tested.

## 6. Final launch acceptance

- [ ] Custom-domain DNS, TLS, canonical hostname and redirects pass.
- [ ] All canonical sitemap URLs return the intended status and canonical.
- [ ] Search Console and Bing properties are verified.
- [ ] AdSense account/site status is accurately recorded (pending, approved, or action required).
- [ ] CMP and privacy messages are published and tested where applicable.
- [ ] Analytics and ads respect consent.
- [ ] Legal copy matches the live implementation.
- [ ] User explicitly approves any production release or configuration change.

**Important:** AdSense approval, rankings, indexing, rich results and AI citations are not guaranteed by completing this checklist.
