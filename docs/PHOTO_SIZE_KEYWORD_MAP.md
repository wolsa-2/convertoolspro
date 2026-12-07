# PhotoSize SEO Keyword & Intent Map — v1

**Date:** 2026-12-07  
**Canonical site:** https://photosize.vercel.app  
**Scope:** Existing six tool URLs and four existing articles only.  
**Status:** Research hypothesis based on current page inventory, existing page metadata, and public search-result/competitor language. This is **not** a keyword-volume or difficulty report.

## Important data limitation

The connected SEO Rank Fixer workspace reports that keyword/competitor lookups are not included in its Free plan. Semrush keyword units are exhausted. Therefore this map deliberately does **not** invent monthly search volume, keyword difficulty, traffic estimates, or ranking positions. Search phrases below are candidate targets supported by visible search-result language and clear task intent. Validate them later against Google Search Console and Bing Webmaster Tools as data accumulates.

## Targeting rules

1. Each tool page targets a direct action (upload, process, download); articles target learning, comparison, or instructions.
2. One primary phrase per page, with close variants naturally included where relevant. Do not repeat every variation as a heading.
3. Do not create new pages from this list. Map only to the ten existing URLs.
4. Preserve all URLs, tool behaviour, approved visual design, analytics, consent, legal pages and AdSense setup.
5. Do not claim exact output quality, file privacy, file limits, batch limits, or supported formats unless the live implementation confirms them.
6. Search intent labels: **T** = transactional/tool use; **I** = informational; **C** = commercial investigation/comparison.

## Existing tool pages

| Existing URL | Primary target | Supporting candidate phrases | Intent | Priority / notes |
|---|---|---|---|---|
| `/tool/image-compressor` | **image compressor** | compress image online; compress image; reduce image file size; compress JPG; compress PNG; compress WebP; compress image to 100KB; reduce image size in KB; compress photo online; image size reducer | T | **High.** Search results repeatedly expose target-size workflows (20KB/50KB/100KB/200KB) and file-size reduction language. Use KB targets only if the current tool supports them. |
| `/tool/image-resizer` | **resize image online** | image resizer; resize photo online; resize image to pixels; resize image to exact dimensions; resize image in cm; resize image in inches; change image dimensions; photo resizer | T | **High.** Keep this about dimensions/physical print size. Only target KB/file-size phrasing if the actual resizer supports a target file-size control; otherwise leave that cluster to Compressor. |
| `/tool/image-cropper` | **crop image online** | online image cropper; crop photo online; crop JPG; crop PNG; crop picture; crop image to square; crop image to a specific aspect ratio; free image cropper | T | **Medium.** Keep copy centred on selecting and trimming an image area, not resizing or compressing. |
| `/tool/image-converter` | **image converter** | convert image online; JPG to PNG; PNG to JPG; JPG to WebP; WebP to JPG; convert PNG to WebP; convert photo format; convert image format | T | **High.** Current source describes one image per run and JPG/PNG/WebP conversion. Name only those formats; do not target batch conversion. |
| `/tool/bulk-image-resizer` | **bulk image resizer** | resize multiple images; batch image resizer; resize multiple photos online; bulk photo resize; resize images in batch; batch resize JPG; batch resize PNG; resize many images at once; bulk resize images online | T | **Medium–High.** The tool is batch-oriented and produces a ZIP. Source copy describes 100 MB / 50-megapixel batch ceilings, while the card description mentions up to 100 images; verify the actual file-count limit in the implementation before promoting “100 images” in SEO copy. Distinguish it from the single-image Resizer through the batch workflow. |
| `/tool/jpg-to-pdf` | **JPG to PDF** | image to PDF; convert image to PDF; JPG to PDF online; convert JPG to PDF; PNG to PDF; photos to PDF; multiple images to one PDF; pictures to PDF; combine images into PDF | T | **High.** Keep page focused on completing conversion. “JPG to PDF” remains the strongest exact task phrase; visible display name can remain “Image to PDF”. |

## Existing articles

| Existing article URL | Primary target | Supporting candidate phrases | Intent | Separation from tool page |
|---|---|---|---|---|
| `/blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide` | **how to convert JPG to PDF** | how to turn a picture into a PDF; how to combine images into one PDF; convert photos to PDF step by step; JPG to PDF instructions | I | Explain methods, ordering, page orientation and practical steps. Link to the Image to PDF tool for the action; do not turn the article into a duplicate tool landing page. |
| `/blog/how-to-reduce-image-size-without-losing-quality` | **how to reduce image file size without losing quality** | how to make an image file smaller; reduce photo file size; compress image without losing quality; reduce JPG size; image compression explained | I | Explain quality/file-size trade-offs and when resizing differs from compression. Link to Compressor for the task. Avoid promising literally zero quality loss for lossy compression. |
| `/blog/photo-and-signature-sizes-for-passport-aadhaar-pan-and-ssc-forms` | **photo and signature size for online forms** | passport photo size India; PAN photo size; PAN signature size; SSC photo size; SSC signature size; photo size in KB for form; signature size in KB | I | India-specific reference guide. Keep separate from the generic Resizer/Compressor tools. **Do not update numeric requirements until each is checked against the current official issuer/form instructions.** Aadhaar requirements need a reliable, current UIDAI source before any specific claim is added. |
| `/blog/jpg-vs-png-vs-webp-which-image-format-should-you-use` | **JPG vs PNG vs WebP** | JPEG vs PNG; PNG vs WebP; WebP vs JPG; best image format for website; image format comparison; JPG or PNG for photos; WebP advantages | I / C | Compare use cases, transparency, lossy/lossless behaviour, compatibility and file size. Link to Converter only as a next step; avoid competing with the converter page for “image converter”. |

## Homepage role

**URL:** `/`  
**Role:** Broad discovery/navigation page, not the primary ranking target for all six tool keywords.

Candidate theme: **free online image tools** / **online image tools**.  
Support the six task pages with clear, crawlable internal links and descriptive card labels. Avoid stuffing all tool keyword variants into the homepage title or H1.

## Intent and cannibalization guardrails

- **Compressor vs Resizer:** Compressor owns file-size reduction and KB/MB limits; Resizer owns pixel/physical dimensions and DPI. If the Resizer has a target-KB feature, treat it as secondary functionality, not the page's primary topic.
- **Resizer vs Bulk Resizer:** single-image dimension editing vs multi-image batch workflow. The bulk page should explain its batch-specific value.
- **Cropper vs Resizer:** crop = select/remove image area; resize = change output dimensions. Explain the distinction in plain language.
- **Converter vs JPG-vs-PNG-vs-WebP article:** Converter performs the conversion; article helps choose a format.
- **Image-to-PDF tool vs JPG-to-PDF article:** tool performs the task; article explains the process.
- **Compressor tool vs image-size article:** tool performs compression; article explains trade-offs and methods.

## Evidence reviewed

Public search-result pages were reviewed for current competitor terminology and feature framing. These are **SERP/competitor observations, not proof of search volume or ranking difficulty**:

- iLoveIMG help documentation describes Compress Image, Resize Image, Crop Image and Convert Image as separate task workflows: https://www.iloveimg.com/help/documentation
- iLoveIMG tool/pricing listing confirms the same established image-tool labels: https://www.iloveimg.com/pricing
- Image compression results repeatedly use “image compressor”, “reduce image size”, and explicit KB targets: https://www.pixelthinks.com/ ; https://imagesizefit.com/reduce-image-size-in-kb-online
- Image cropper result uses the direct “image cropper” / “crop an image” wording: https://snappa.com/tools/image-cropper
- Bulk-resize results consistently use “bulk image resizer”, “resize multiple images” and “batch resize”: https://www.imagebulk.com/bulk-image-resizer ; https://picsart.com/batch-photo-editor/bulk-resizer/
- Converter results use “image converter” and explicit format pairs: https://pixformat.com/ ; https://pixquartz.com/convert-image
- JPG/PNG/WebP comparison result uses the comparison phrase directly: https://www.pixkit.in/guides/image-formats-jpeg-png-webp

### Official-source caution for the India forms article

The following sources show why requirements must be verified per form and application route; do not combine their values into one universal “passport/PAN/Aadhaar size” claim:

- Passport Seva instructions state that a photo may not be required for applications submitted at PSK/POPSK, while other collection routes can have separate requirements: https://portal4.passportindia.gov.in/Online/pdf/ApplicationformInstructionBooklet-V3.0.pdf
- Passport Seva has a separate FAQ for Diplomatic/Official applications: https://www.passportindia.gov.in/psp/FaqApplicationForm
- Protean's online PAN instructions describe scanned photo/signature requirements for a specific DSC-based process: https://tin.tin.proteantech.in/pan/InstructionDSC.html
- The Income Tax Department's current PAN page now refers to newer application forms, so older Form 49A instructions must not automatically be presented as current universal rules: https://www.incometaxindia.gov.in/en/pan

## What to implement (bounded)

**No implementation change is authorized by this research alone.** First use this map to inspect the visible copy and internal links of the ten existing pages.

1. Compare each page's visible H1, intro, title and meta description against its assigned intent.
2. Flag only clear mismatches or overlap. Existing title/description lengths already pass the project's current 50–60 / 140–155 character targets; do not rewrite them just to change wording.
3. Check that each article links contextually to its matching tool and that related-tool links do not blur the page's main intent.
4. Keep the current four articles; do not create more content from speculative keyword variants.

**Acceptance criteria:** all ten pages have one clear primary intent; tool/article pairs are differentiated; no unsupported claims or invented search metrics; no URL, design, tool, analytics, consent or production changes.

## Next measurement step

When Search Console/Bing reports accumulate enough data, compare query and page performance by page group. Prioritize queries with impressions and weak CTR/position, and diagnose the actual landing page before changing copy. Do not use a paid lookup or subscription unless separately approved.
