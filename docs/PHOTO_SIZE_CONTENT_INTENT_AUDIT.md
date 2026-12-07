# PhotoSize Content-to-Keyword Audit — 2026-12-07

**Branch:** `photosize/visual-lock-preview-dec-07`  
**Canonical host:** `https://photosize.vercel.app`  
**Scope:** Existing homepage, six tool pages and four articles.  
**Method:** Read-only review of source-controlled metadata, visible H1/intro rendering, tool-page content, article content and internal links. This is not a live Google/Bing ranking audit.

## Executive result

**No broad rewrite is justified.** The ten target pages have distinct primary intents, titles and descriptions are already within the project's existing length targets, and the article-to-tool internal links are relevant. Do not change page titles, H1s, URLs, design or tool functionality just to force exact-match phrases.

One content detail was verified against the implementation: Bulk Image Resizer has a target file-size control, applied per image for JPG/WebP; PNG target-size matching is unavailable. The earlier keyword map correctly keeps file-size reduction as a secondary capability, not the bulk page's primary intent.

## Page-by-page audit

| Page | Visible H1 / first content | Intent match | Internal linking | Decision |
|---|---|---|---|---|
| Home `/` | H1 “The Right Size. Every Time.”; intro explicitly says “Free online image compressor, resizer and converter for JPG, PNG and WebP” and mentions cropping/browser processing | Good broad discovery page; H1 is brand-led, but supporting intro states the tool category and tasks | Six tool cards link directly to the six tool routes | **Keep.** No evidence that changing the approved hero headline is worth the risk. |
| `/tool/image-compressor` | H1 “Compress Image”; first SEO H2 “Compress images online” | Strong match for image compressor / compress image online / reduce image file size | Related tool links plus contextual link to JPG/PNG/WebP format guide | **Keep.** Body accurately explains best-effort JPG/WebP target size and PNG limitation. |
| `/tool/image-resizer` | H1 “Resize Image”; first SEO H2 “Resize images online” | Strong match for resize image online, dimensions, pixels, CM/inches and DPI | Related tool links | **Keep.** Correctly distinguishes dimension changes from compression and notes DPI is not embedded as metadata. |
| `/tool/image-cropper` | H1 “Crop Image”; first SEO H2 “Crop images online” | Strong match for crop image online and manual selection | Related tool links | **Keep.** Clear crop-vs-resize explanation; no keyword stuffing needed. |
| `/tool/image-converter` | H1 “Convert Image”; first SEO H2 “Convert image formats online” | Strong match for image converter and JPG/PNG/WebP format conversion | Related tool links plus contextual format-comparison article link | **Keep.** Accurately says one image per run and names supported formats. |
| `/tool/bulk-image-resizer` | H1 “Bulk Resize Images”; first SEO H2 “Resize multiple images in bulk” | Strong match for bulk image resizer / resize multiple images / batch resize | Related tool links | **Keep.** Batch workflow and ZIP output differentiate it from the single-image Resizer. The implementation includes per-image target size for JPG/WebP; avoid suggesting a combined ZIP target size. |
| `/tool/jpg-to-pdf` | H1 “Image to PDF”; first SEO H2 “About Image to PDF” | Good task match; metadata retains the exact “JPG to PDF” phrase while visible label is Image to PDF | Related tool links | **Keep.** Existing article supports informational intent and links to this tool. |
| `/blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide` | H1 matches article title; intro explains combining photos/scans into a single PDF | Clear informational “how to” intent, distinct from the converter tool | Links to Image to PDF, file-size guide, cropper, resizer and compressor | **Keep.** Strong tool/article separation and useful practical steps. |
| `/blog/how-to-reduce-image-size-without-losing-quality` | H1 matches article title; intro frames upload/email/web use cases | Clear informational intent about dimensions, formats and compression trade-offs | Links to format comparison guide, cropper, resizer, compressor and bulk resizer | **Keep.** Distinct from the Compressor's task-completion intent. |
| `/blog/photo-and-signature-sizes-for-passport-aadhaar-pan-and-ssc-forms` | H1 matches article title; intro immediately warns requirements differ by service and route | Clear India-specific informational intent | Links to image-size guide, cropper, resizer and compressor | **Keep with factual maintenance.** Exact government requirements are time-sensitive and must be checked against the relevant official portal/notice before edits or new claims. |
| `/blog/jpg-vs-png-vs-webp-which-image-format-should-you-use` | H1 matches article title; intro directly compares format trade-offs | Clear comparison/informational intent | Links to file-size guide, Image Converter, Resizer and Compressor | **Keep.** The article explains format choice; the Converter performs the task. |

## Verified intent boundaries

- **Compressor:** encoded file size, compression trade-offs and best-effort KB/MB target for JPG/WebP.
- **Resizer:** pixel/physical dimensions and DPI-based unit conversion.
- **Cropper:** framing and selecting the image area.
- **Converter:** encoding an image into JPG, PNG or WebP.
- **Bulk Resizer:** applying shared dimension settings to multiple images and downloading a ZIP; optional target file size applies per eligible image, not to the ZIP as a whole.
- **Image to PDF:** create one PDF from multiple JPG/JPEG images.
- **Articles:** explain methods, trade-offs or route-specific requirements; tool pages complete the action.

## Findings and action decisions

### P0 — Critical
No source-level H1/metadata/internal-link blocker found in this scoped review.

### P1 — Important
No forced metadata rewrite recommended. The current tool titles and descriptions were already checked against the project's title/description length rules in the previous audit. Keep them unless actual search query/page data demonstrates a mismatch.

### P2 — Content quality
- Keep the government-form guide conservative and route-specific. Do not simplify its distinctions into one universal photo-size chart.
- Recheck official source links and dates when the guide is next materially updated.
- Do not add new articles or mass FAQs from secondary keyword variants.
- Keep contextual links already present; no extra repeated exact-match links are needed.

### P3 — Homepage H1
The homepage H1 is brand-led rather than an exact “free online image tools” phrase, but the immediately following visible paragraph explicitly covers free online image compressor, resizer, converter and crop tasks. Six direct tool cards follow. **No change recommended** without evidence from actual search queries showing a homepage relevance problem.

## Acceptance result

- Ten existing page intents reviewed: **pass**.
- Tool/article intent separation: **pass**.
- Contextual internal links to relevant tools/guides: **pass**.
- Unsupported bulk target-size statement: **not found**; source confirms per-image target matching for eligible formats.
- New URLs, design changes, tool changes, analytics/consent changes or production deployment: **none**.

## Remaining evidence gap

Search-volume and keyword-difficulty metrics remain unavailable in the connected free SEO workspace. Search Console/Bing query performance should be used when enough page/query data accumulates. Do not invent volumes or treat third-party score changes as proof of improvement.
