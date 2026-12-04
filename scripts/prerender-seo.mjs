import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const baseUrl = 'https://photosize.vercel.app';
const indexPath = path.join(dist, 'index.html');
if (!fs.existsSync(indexPath)) throw new Error('dist/index.html is missing. Run Vite build first.');
const template = fs.readFileSync(indexPath, 'utf8');
const manifestPath = path.join(dist, '.vite', 'manifest.json');
if (!fs.existsSync(manifestPath)) throw new Error('Vite build manifest is missing.');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

function blogModulePreloads() {
  const entryKey = Object.keys(manifest).find((key) => key.endsWith('/components/Blog.tsx'));
  if (!entryKey) throw new Error('Could not locate Blog.tsx in the Vite build manifest.');
  const files = new Set();
  const visited = new Set();
  const visit = (key) => {
    if (visited.has(key)) return;
    visited.add(key);
    const item = manifest[key];
    if (!item) throw new Error('Missing manifest entry: ' + key);
    if (item.file && key !== entryKey && item.file.endsWith('.js')) files.add(item.file);
    for (const imported of item.imports || []) visit(imported);
  };
  visit(entryKey);
  files.add(manifest[entryKey].file);
  return [...files].map((file) => '<link rel="modulepreload" href="/' + esc(file) + '" />').join(newline);
}
const constants = fs.readFileSync(path.join(root, 'src/constants.ts'), 'utf8');
const blogSource = fs.readFileSync(path.join(root, 'src/blogData.ts'), 'utf8');
const contentSource = fs.readFileSync(path.join(root, 'src/toolContent.ts'), 'utf8');
const presetSource = fs.readFileSync(path.join(root, 'src/imageSizePresets.ts'), 'utf8');
const staticContentSource = fs.readFileSync(path.join(root, 'src/content.ts'), 'utf8');

function parseTemplateMap(source, exportName) {
  const declaration = 'export const ' + exportName;
  const start = source.indexOf(declaration);
  if (start < 0) throw new Error('Could not locate ' + exportName + ' in src/content.ts');
  const open = source.indexOf('{', start);
  const close = source.indexOf('\n};', open);
  if (open < 0 || close < 0) throw new Error('Could not parse ' + exportName + ' in src/content.ts');
  const block = source.slice(open + 1, close);
  const entries = [...block.matchAll(/^\s*[\"']?([a-z0-9-]+)[\"']?\s*:\s*\x60([\s\S]*?)\x60\s*,?/gm)];
  return Object.fromEntries(entries.map((match) => [match[1], match[2].trim()]));
}

const toolSeoContent = parseTemplateMap(contentSource, 'TOOLS_SEO_CONTENT');
const toolMetaBlock = contentSource.slice(contentSource.indexOf('export const TOOL_SEO_META'), contentSource.indexOf('export const TOOLS_SEO_CONTENT'));
const toolMeta = Object.fromEntries([...toolMetaBlock.matchAll(/"([^"]+)":\s*\{\s*title:\s*"([^"]+)",\s*description:\s*"([^"]+)"\s*\}/g)].map((m) => [m[1], { title: m[2], description: m[3] }]));
const faqBlock = contentSource.slice(contentSource.indexOf('export const TOOLS_FAQ'));
const toolFaqs = Object.fromEntries([...faqBlock.matchAll(/"([^"]+)":\s*\[([\s\S]*?)\n\s*\]/g)].map((entry) => [entry[1], [...entry[2].matchAll(/\{\s*question:\s*"([^"]+)",\s*answer:\s*"([^"]+)"\s*\}/g)].map((m) => ({ question: m[1], answer: m[2] }))]));

const staticPageContent = parseTemplateMap(staticContentSource, 'STATIC_PAGES_CONTENT');

const tools = [...constants.matchAll(/\{ id: '([^']+)', name: '([^']+)', description: '([^']+)', category: '([^']+)'/g)]
  .map((m) => ({ id: m[1], name: m[2], description: m[3], category: m[4] }));
const presets = [...presetSource.matchAll(/\{ slug: '([^']+)', width: (\d+), height: (\d+), dpi: (\d+), label: '([^']+)', title: '([^']+)', description: '([^']+)' \}/g)]
  .map((m) => ({ slug: m[1], width: Number(m[2]), height: Number(m[3]), dpi: Number(m[4]), label: m[5], title: m[6], description: m[7] }));
if (presets.length !== 4) throw new Error('Expected 4 image size presets, found ' + presets.length);
const blogArrayStart = blogSource.indexOf('= [', blogSource.indexOf('export const BLOG_POSTS')) + 2;
const blogArrayEnd = blogSource.lastIndexOf('];');
if (blogArrayStart < 0 || blogArrayEnd < blogArrayStart) throw new Error('Could not locate BLOG_POSTS array.');
const posts = JSON.parse(blogSource.slice(blogArrayStart, blogArrayEnd + 1).replace(/,\s*\]$/, ']'));

if (tools.length !== 6) throw new Error(`Expected 6 tool routes, found ${tools.length}`);
if (posts.length < 1) throw new Error('Expected at least 1 blog post for SEO prerendering.');

const slugify = (value) => value.toLowerCase().normalize('NFKD').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const imageDimensions = (src) => src.endsWith('.svg') ? { width: 1200, height: 675 } : src.endsWith('/jpg-to-pdf.jpg') ? { width: 998, height: 738 } : { width: 1321, height: 738 };
const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const jsonLd = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

const newline = String.fromCharCode(10);
function setMeta(html, selector, attrs) {
  const matcher = new RegExp('<meta[^>]*' + selector + '[^>]*>', 'i');
  const tag = '<meta ' + Object.entries(attrs).map(([key, value]) => key + '="' + esc(value) + '"').join(' ') + ' />';
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', '  ' + tag + newline + '</head>');
}
function setCanonical(html, url) {
  const tag = '<link rel="canonical" href="' + esc(url) + '" />';
  const matcher = new RegExp('<link[^>]*rel="canonical"[^>]*>', 'i');
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', '  ' + tag + newline + '</head>');
}
function writeRoute(route, meta, body, schema) {
  const url = baseUrl + route;
  const image = meta.image || baseUrl + '/og/photosize-home.png';
  let html = template.replace(new RegExp('<title>[^<]*</title>', 'i'), '<title>' + esc(meta.title) + '</title>');
  html = setMeta(html, 'name="description"', { name: 'description', content: meta.description });
  html = setMeta(html, 'name="robots"', { name: 'robots', content: 'index, follow' });
  html = setMeta(html, 'property="og:type"', { property: 'og:type', content: meta.type || 'website' });
  html = setMeta(html, 'property="og:url"', { property: 'og:url', content: url });
  html = setMeta(html, 'property="og:title"', { property: 'og:title', content: meta.title });
  html = setMeta(html, 'property="og:description"', { property: 'og:description', content: meta.description });
  html = setMeta(html, 'property="og:image"', { property: 'og:image', content: image });
  html = setMeta(html, 'property="og:image:type"', { property: 'og:image:type', content: image.endsWith('.jpg') ? 'image/jpeg' : 'image/png' });
  html = setMeta(html, 'property="og:image:width"', { property: 'og:image:width', content: '1200' });
  html = setMeta(html, 'property="og:image:height"', { property: 'og:image:height', content: '630' });
  html = setMeta(html, 'name="twitter:card"', { name: 'twitter:card', content: 'summary_large_image' });
  html = setMeta(html, 'name="twitter:title"', { name: 'twitter:title', content: meta.title });
  html = setMeta(html, 'name="twitter:description"', { name: 'twitter:description', content: meta.description });
  html = setMeta(html, 'name="twitter:image"', { name: 'twitter:image', content: image });
  html = setCanonical(html, url);
  const alternateTag = '<link rel="alternate" hreflang="x-default" href="' + esc(url) + '" />';
  const alternateMatcher = new RegExp('<link[^>]*rel="alternate"[^>]*hreflang="x-default"[^>]*>', 'i');
  html = alternateMatcher.test(html) ? html.replace(alternateMatcher, alternateTag) : html.replace('</head>', '  ' + alternateTag + newline + '</head>');
  html = setMeta(html, 'name="twitter:url"', { name: 'twitter:url', content: url });
  if (route === '/blog' || route.startsWith('/blog/')) {
    html = html.replace('</head>', '  ' + blogModulePreloads() + newline + '</head>');
  }
  if (meta.preloadImage) {
    const preload = '<link rel="preload" as="image" href="' + esc(meta.preloadImage) + '" fetchpriority="high" />';
    html = html.replace('</head>', '  ' + preload + newline + '</head>');
  }
  html = html.replace('<div id="root"></div>', '<div id="root"><main data-seo-prerender="true">' + body + '</main></div>');
  html = html.replace('</head>', '  <script id="photosize-static-schema" type="application/ld+json">' + jsonLd(schema) + '</script>' + newline + '</head>');
  const output = route === '/' ? indexPath : path.join(dist, route.substring(1), 'index.html');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, html);
}

const categories = [...new Set(tools.map((tool) => tool.category))];
const toolDirectory = categories.map((category) => {
  const categoryTools = tools.filter((tool) => tool.category === category);
  return '<section><h2 id="category-' + slugify(category) + '">' + esc(category) + ' Tools</h2><ul>' + categoryTools.map((tool) => '<li><a href="/tool/' + esc(tool.id) + '">' + esc(tool.name) + '</a> — ' + esc(tool.description) + '</li>').join('') + '</ul></section>';
}).join(newline);
const categoryNavigation = '<nav aria-label="Tool categories"><h2>Browse tool categories</h2><ul>' + categories.map((category) => '<li><a href="#category-' + slugify(category) + '">' + esc(category) + ' Tools</a></li>').join('') + '</ul></nav>';
const homeBody = '<main class="ps-home mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8"><section class="mx-auto max-w-4xl py-6 text-center"><p class="text-xs font-bold uppercase tracking-[.18em] text-blue-600">PHOTOSIZE IMAGE TOOLS</p><h1 class="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">The Right Size. Every Time.</h1><p class="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">Free online image compressor, resizer and converter for JPG, PNG and WebP. Crop images and process files in your browser for free, without signing up.</p></section><section id="all-tools" class="space-y-5"><div><h2 class="text-2xl font-bold tracking-tight text-slate-950">Choose an image tool</h2><p class="mt-2 text-sm leading-6 text-slate-600">Select the task you want to complete. Each tool has its own controls, format options and practical limits.</p></div><div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">' + tools.map((tool) => '<article class="ps-tool-card rounded-2xl border border-slate-200 bg-white p-5"><a href="/tool/' + esc(tool.id) + '" class="block no-underline"><h3 class="text-lg font-bold text-slate-900">' + esc(tool.name) + '</h3><p class="mt-2 text-sm leading-6 text-slate-600">' + esc(tool.description) + '</p><span class="mt-4 inline-flex text-sm font-semibold text-blue-700">Open ' + esc(tool.name) + ' →</span></a></article>').join('') + '</div></section><section class="space-y-4 rounded-3xl border border-slate-200 bg-white p-6"><h2 class="text-2xl font-bold text-slate-950">Popular photo size presets</h2><p>Start with common print and upload dimensions. Each preset opens the resizer with the target size loaded.</p><ul><li><a href="/tool/resize-3.5x4.5-cm">3.5 × 4.5 cm photo resizer</a> — 413 × 531 pixels at 300 DPI</li><li><a href="/tool/resize-2x2-inch">2 × 2 inch photo resizer</a> — 600 × 600 pixels at 300 DPI</li><li><a href="/tool/resize-600x600">600 × 600 pixel image resizer</a></li><li><a href="/tool/resize-4x6-inch">4 × 6 inch photo resizer</a> — 1200 × 1800 pixels at 300 DPI</li></ul></section><section class="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8"><h2 class="text-2xl font-bold text-slate-950">Why PhotoSize</h2><div class="mt-4 grid gap-5 sm:grid-cols-3"><div><h3 class="font-semibold text-slate-900">Browser-based processing</h3><p class="mt-2 text-sm leading-6 text-slate-600">The image tools process selected files locally in your browser rather than intentionally uploading them to PhotoSize application servers.</p></div><div><h3 class="font-semibold text-slate-900">Clear controls and limits</h3><p class="mt-2 text-sm leading-6 text-slate-600">Each tool explains supported formats, settings and file limits so you can choose the right workflow before downloading.</p></div><div><h3 class="font-semibold text-slate-900">Everyday image tasks</h3><p class="mt-2 text-sm leading-6 text-slate-600">Use separate tools for compression, dimensions, cropping, format conversion, batch resizing and JPG-to-PDF work.</p></div></div></section><section class="space-y-4"><h2 class="text-2xl font-bold text-slate-950">Frequently asked questions</h2><div><h3 class="font-semibold text-slate-900">Are PhotoSize image tools free?</h3><p class="mt-1 text-sm leading-6 text-slate-600">The six image tools are available to use without creating an account. Check each tool for its current file and processing limits.</p></div><div><h3 class="font-semibold text-slate-900">Are my images uploaded?</h3><p class="mt-1 text-sm leading-6 text-slate-600">The image-processing workflows run in your browser and do not intentionally upload selected image files to PhotoSize application servers. Optional site analytics and advertising are separate services.</p></div><div><h3 class="font-semibold text-slate-900">Which image formats are supported?</h3><p class="mt-1 text-sm leading-6 text-slate-600">The image tools support JPG/JPEG, PNG and WebP. The Image to PDF tool currently accepts JPG/JPEG files only.</p></div></section><p class="text-sm text-slate-600"><a href="/blog">Read image guides</a> · <a href="/about">About PhotoSize</a> · <a href="/contact">Contact support</a> · <a href="/privacy-policy">Privacy Policy</a> · <a href="/terms">Terms</a> · <a href="/disclaimer">Disclaimer</a></p></main>';
writeRoute('/', {
  title: 'Free Online Image Tools for Every Task | PhotoSize',
  description: 'Use free online image tools to compress, resize, crop and convert JPG, PNG and WebP files. Process images in your browser with no account required.',
  image: baseUrl + '/og/photosize-home.png'
}, homeBody, {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'PhotoSize', url: baseUrl, description: 'Free browser-based image tools for compression, resizing, cropping, conversion and JPG to PDF.' },
    { '@type': 'Organization', name: 'PhotoSize', url: baseUrl, logo: baseUrl + '/favicon-512.png' },
    { '@type': 'WebPage', name: 'Free Online Image Tools for Every Task | PhotoSize', description: 'Use free online image tools to compress, resize, crop and convert JPG, PNG and WebP files. Process images in your browser with no account required.', url: baseUrl + '/', isPartOf: { '@type': 'WebSite', name: 'PhotoSize', url: baseUrl } }
  ]
});

for (const tool of tools) {
  const route = '/tool/' + tool.id;
  const metadata = toolMeta[tool.id];
  const faqs = toolFaqs[tool.id] || [];
  const title = metadata?.title || (tool.name + ' Online Tool | PhotoSize');
  const description = metadata?.description || tool.description;
  const detailedContent = toolSeoContent[tool.id] || '';
  const wordCount = detailedContent.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/gi, ' ').trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < 300) throw new Error('Tool SEO content is under 300 words for ' + tool.id + ': ' + wordCount);
  if (faqs.length !== 5) throw new Error('Expected five visible FAQs for ' + tool.id + ', found ' + faqs.length);
  const relatedTools = tools.filter((item) => item.id !== tool.id).slice(0, 3);
  const breadcrumb = '<nav aria-label="Breadcrumb" class="mb-5 text-sm text-slate-500"><ol class="flex flex-wrap items-center gap-2"><li><a href="/">Home</a></li><li aria-hidden="true">/</li><li><a href="/#all-tools">Image tools</a></li><li aria-hidden="true">/</li><li aria-current="page">' + esc(tool.name) + '</li></ol></nav>';
  const faqMarkup = '<div class="photosize-faq-card"><section class="mt-10" aria-labelledby="tool-faq-heading"><h2 id="tool-faq-heading">Frequently asked questions</h2>' + faqs.map((faq) => '<div class="faq-item"><h3>' + esc(faq.question) + '</h3><p>' + esc(faq.answer) + '</p></div>').join('') + '</section></div>';
  const relatedSection = '<section class="photosize-related-tools mt-10"><h2>Related PhotoSize tools</h2><ul>' + relatedTools.map((item) => '<li><a href="/tool/' + esc(item.id) + '">' + esc(item.name) + '</a> — ' + esc(item.description) + '</li>').join('') + '</ul><p><a href="/">Browse all PhotoSize tools</a> · <a href="/blog">Read practical image guides</a></p></section>';
  const toolBody = breadcrumb + relatedSection + '<article class="photosize-editorial-card"><header><h1>' + esc(tool.name) + '</h1><p>' + esc(tool.description) + '</p></header><section class="photosize-editorial-content seo-content">' + detailedContent + '</section></article>' + faqMarkup;
  const steps = [...detailedContent.matchAll(/<ol[^>]*>([\s\S]*?)<\/ol>/gi)].flatMap((match) => [...match[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((step) => step[1].replace(/<[^>]*>/g, ' ').trim())).slice(0, 6);
  const schemaGraph = [
    { '@type': 'WebPage', name: title, description, url: baseUrl + route, isPartOf: { '@type': 'WebSite', name: 'PhotoSize', url: baseUrl } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + '/' }, { '@type': 'ListItem', position: 2, name: 'Image tools', item: baseUrl + '/#all-tools' }, { '@type': 'ListItem', position: 3, name: tool.name, item: baseUrl + route }] },
  ];
  writeRoute(route, { title, description, image: baseUrl + '/og/' + tool.id + '.png' }, toolBody, { '@context': 'https://schema.org', '@graph': schemaGraph });
}


for (const preset of presets) {
  const route = '/tool/' + preset.slug;
  const pxLabel = preset.width + ' × ' + preset.height + ' pixels';
  const physicalLabel = preset.slug === 'resize-3.5x4.5-cm' ? '3.5 × 4.5 cm' : preset.slug === 'resize-2x2-inch' ? '2 × 2 inches' : preset.slug === 'resize-4x6-inch' ? '4 × 6 inches' : pxLabel;
  const faqItems = [
    ['What output dimensions will I get?', 'The exported image is exactly ' + pxLabel + '. The source image is centre-cropped to match the target shape.'],
    ['How do I resize a photo to ' + physicalLabel + '?', 'Upload a JPG, PNG or WebP image. This preset loads the target dimensions automatically; process the image and download the result.'],
    ['Does 300 DPI get embedded in the image?', 'No. DPI is used to calculate print pixel dimensions. PhotoSize does not currently write print-DPI metadata into the exported image.'],
    ['Are my images uploaded?', 'No. Image decoding, cropping and export run in your browser. Selected image files are not intentionally uploaded to PhotoSize application servers.'],
    ['Can I change the crop?', 'This preset uses a centred crop to fill the requested dimensions without stretching the subject. Check the preview and keep your original if you need a different crop.']
  ];
  const intro = 'Use this PhotoSize preset when an upload form, photo requirement or design asks for ' + physicalLabel + '. The preset starts with ' + pxLabel + ' at ' + preset.dpi + ' DPI. Upload a JPG, PNG or WebP image and the shared image-resizer engine will create a new file with the exact pixel dimensions shown above. Processing happens locally in your browser, so the selected image is not intentionally sent to PhotoSize application servers.';
  const content = '<h2>Resize to ' + esc(physicalLabel) + '</h2><p>' + esc(intro) + '</p>' +
    '<h2>How to use this preset</h2><ol><li>Choose a JPG, PNG or WebP image from your device.</li><li>Review the automatically loaded target size of ' + esc(pxLabel) + '.</li><li>Check the centre-cropped preview and choose an output format.</li><li>Run the resize operation and download the generated image.</li><li>Open the downloaded file and confirm that it meets the destination requirements.</li></ol>' +
    '<h2>Pixel dimensions and print size</h2><p>Print dimensions are calculated from pixel dimensions and resolution. At 300 pixels per inch, one inch corresponds to 300 pixels. Centimetres are converted using 2.54 centimetres per inch. Rounding to whole pixels means a physical size can be approximate even when the exported pixel dimensions are exact. Different application workflows may interpret print resolution differently, so verify the final file in the destination application.</p>' +
    '<h2>How the crop works</h2><p>When the source image has a different shape from the target, the preset removes excess area from the centre to fill the output frame. It does not stretch the image, which helps preserve the proportions of faces and objects. A centre crop can remove details near the edges, so inspect the preview before downloading. If the important subject is off-centre, use the standard PhotoSize Crop Image tool to prepare a more suitable crop before using this preset.</p>' +
    '<h2>Quality, formats and limitations</h2><p>JPG is a practical choice for photographs and broad compatibility. PNG is useful when lossless graphics or transparency matter, while WebP can reduce file size where the receiving service supports it. Resizing cannot restore detail that is absent from a small source image. The preset controls pixel dimensions; it does not guarantee a particular file size, improve source quality or embed print-DPI metadata. Keep the original file until the downloaded result has been checked.</p>' +
    '<h2>Related image tools</h2><p>Use the <a href="/tool/image-resizer">standard Image Resizer</a> for custom dimensions, the <a href="/tool/image-cropper">Image Cropper</a> to adjust a composition manually, or the <a href="/tool/image-compressor">Image Compressor</a> when a destination also specifies a file-size limit.</p>';
  const faqMarkup = '<div class="photosize-faq-card"><section class="mt-10"><h2>Frequently asked questions</h2>' + faqItems.map(([q,a]) => '<div class="faq-item"><h3>' + esc(q) + '</h3><p>' + esc(a) + '</p></div>').join('') + '</section></div>';
  const presetRelated = '<section class="photosize-related-tools mt-10"><h2>Related Tools You Might Find Useful</h2><ul><li><a href="/tool/image-resizer">Image Resizer</a></li><li><a href="/tool/passport-size-photo">Passport Size Photo</a></li><li><a href="/tool/image-compressor">Image Compressor</a></li></ul><p><a href="/">Browse all PhotoSize tools</a></p></section>';
  const body = '<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/#all-tools">Image tools</a> / <span>' + esc(preset.label) + '</span></nav>' + presetRelated + '<article class="photosize-editorial-card"><header><h1>' + esc(preset.label) + '</h1><p>' + esc(preset.description) + '</p></header><section class="photosize-editorial-content seo-content">' + content + '</section></article>' + faqMarkup;
  const graph = [
    { '@type': 'WebPage', name: preset.title, description: preset.description, url: baseUrl + route, isPartOf: { '@type': 'WebSite', name: 'PhotoSize', url: baseUrl } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + '/' }, { '@type': 'ListItem', position: 2, name: 'Image tools', item: baseUrl + '/#all-tools' }, { '@type': 'ListItem', position: 3, name: preset.label, item: baseUrl + route }] }
  ];
  writeRoute(route, { title: preset.title, description: preset.description, image: baseUrl + '/og/image-resizer.png' }, body, { '@context': 'https://schema.org', '@graph': graph });
}

const blogDescription = 'Practical guides for image resizing, photo formats, image optimisation, PDF workflows, online forms and everyday file basics for everyday users.';
const blogCategories = ['All', ...new Set(posts.map((post) => post.category))];
const blogCategoryMarkup = blogCategories.map((category, index) =>
  '<span aria-current="' + (index === 0 ? 'true' : 'false') + '" class="shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold ' +
  (index === 0 ? 'bg-[#20242B] text-white' : 'border border-[#E5E1DB] bg-white text-[#666D76]') + '">' + esc(category) + '</span>'
).join('');
const blogCardMarkup = (post) => {
  const route = '/blog/' + slugify(post.title);
  const dimensions = imageDimensions(post.image);
  return '<article class="group flex flex-col overflow-hidden rounded-[24px] border border-[#E8E2DA] bg-white">' +
    '<a href="' + route + '" class="relative block aspect-[16/9] overflow-hidden bg-[#EEEAE5]" aria-label="Read ' + esc(post.title) + '">' +
    '<img src="' + esc(post.image) + '" alt="' + esc(post.title) + '" width="' + dimensions.width + '" height="' + dimensions.height + '" loading="lazy" decoding="async" class="absolute inset-0 h-full w-full object-cover" />' +
    '</a><div class="flex flex-1 flex-col p-5"><div class="flex items-center justify-between gap-2 text-[11px] font-bold uppercase text-[#626870]">' +
    '<span class="rounded-full bg-[#FFF0EB] px-2.5 py-1.5 text-[#B83D26]">' + esc(post.category) + '</span>' +
    '<span>' + Math.max(1, Math.ceil(post.content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length / 200)) + ' min</span></div><h3 class="mt-4 text-lg font-bold leading-snug text-[#20242B]">' + esc(post.title) + '</h3>' +
    '<p class="mt-3 flex-1 text-sm leading-6 text-[#626870]">' + esc(post.excerpt) + '</p>' +
    '<a href="' + route + '" class="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#B83D26]">Read guide</a></div></article>';
};
const featuredPost = posts[0];
const featuredDimensions = imageDimensions(featuredPost.image);
const blogBody = '<main class="ps-journal mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">' +
  '<section class="relative isolate overflow-hidden rounded-[30px] border border-[#E8E2DA] bg-[#FAF8F5] px-6 py-10 sm:px-10 lg:px-14 lg:py-16"><div class="max-w-3xl">' +
  '<div class="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E8E2DA] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#5B626B]">PhotoSize Journal</div>' +
  '<h1 class="text-4xl font-bold leading-[1.04] tracking-[-.05em] text-[#20242B] sm:text-5xl lg:text-6xl">Make more of your<br/><span class="text-[#B83D26]">digital workflow.</span></h1>' +
  '<p class="mt-5 max-w-2xl text-base leading-7 text-[#666D76] sm:text-lg">Straightforward guides for working with images, PDFs and everyday digital files. Learn the right format, improve quality and get more from simple tools.</p>' +
  '<div class="mt-7 flex flex-wrap gap-3 text-xs font-semibold text-[#626870]"><span class="rounded-full bg-[#20242B] px-3 py-1.5 text-white">' + posts.length + ' guides</span><span>Practical how-tos</span><span>Clear explanations</span></div></div></section>' +
  '<section class="space-y-5"><div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><div><p class="text-xs font-bold uppercase tracking-widest text-[#B83D26]">Browse the library</p>' +
  '<h2 class="mt-1 text-2xl font-bold text-[#20242B] sm:text-3xl">Find your next useful read</h2></div>' +
  '<div class="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-[#E5E1DB] bg-white px-4 text-sm text-[#A0A5AC] md:max-w-sm">Search guides and topics...</div></div>' +
  '<div class="flex gap-2 overflow-x-auto pb-2" aria-label="Filter by category">' + blogCategoryMarkup + '</div></section>' +
  '<section class="grid overflow-hidden rounded-[28px] border border-[#E8E2DA] bg-white shadow-sm lg:grid-cols-2">' +
  '<div class="relative aspect-[16/9] overflow-hidden bg-[#EEEAE5]"><img src="' + esc(featuredPost.image) + '" alt="' + esc(featuredPost.title) + '" width="' + featuredDimensions.width + '" height="' + featuredDimensions.height + '" loading="eager" fetchpriority="high" decoding="async" class="absolute inset-0 h-full w-full object-cover" /></div>' +
  '<div class="flex flex-col justify-center p-6 sm:p-10"><span class="text-xs font-bold uppercase tracking-wider text-[#B83D26]">Featured guide · ' + esc(featuredPost.category) + '</span>' +
  '<h2 class="mt-4 text-2xl font-bold leading-tight text-[#20242B] sm:text-3xl">' + esc(featuredPost.title) + '</h2>' +
  '<p class="mt-4 text-sm leading-7 text-[#6B727B]">' + esc(featuredPost.excerpt) + '</p>' +
  '<a href="/blog/' + slugify(featuredPost.title) + '" class="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-[#C7432A] px-5 py-3 text-sm font-bold text-white">Read featured guide</a></div></section>' +
  '<section><div class="mb-5 flex items-end justify-between"><div><p class="text-xs font-bold uppercase tracking-widest text-[#626870]">The library</p>' +
  '<h2 class="mt-1 text-2xl font-bold text-[#20242B]">Explore all guides</h2></div><span class="text-sm text-[#626870]">' + posts.length + ' articles</span></div>' +
  '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">' + posts.map(blogCardMarkup).join('') + '</div></section>' +
  '<section class="rounded-[24px] bg-[#20242B] px-6 py-8 text-white sm:px-9"><p class="text-xs font-bold uppercase tracking-widest text-[#FF9A83]">Explore PhotoSize</p>' +
  '<div class="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 class="text-xl font-bold sm:text-2xl">Put the guides into practice.</h2>' +
  '<p class="mt-2 text-sm text-white/65">Open the free tools and work with your images and files in one place.</p></div>' +
  '<a href="/" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#C7432A] px-5 py-3 text-sm font-bold text-white">Explore tools</a></div></section></main>';
writeRoute('/blog', { title: 'PhotoSize Journal: Image and PDF Guides | PhotoSize', description: blogDescription, image: baseUrl + '/og/photosize-home.png' }, blogBody, {
  '@context': 'https://schema.org', '@type': 'Blog', name: 'PhotoSize Journal', description: blogDescription,
  url: baseUrl + '/blog', blogPost: posts.map((post) => ({ '@type': 'BlogPosting', headline: post.title, url: baseUrl + '/blog/' + slugify(post.title) }))
});

for (const post of posts) {
  const route = '/blog/' + slugify(post.title);
  const image = baseUrl + '/og/photosize-home.png';
  const articleTitle = post.metaTitle || (post.title.slice(0, 38).trim() + ' | PhotoSize');
  const date = new Date(post.date);
  if (Number.isNaN(date.getTime())) throw new Error('Invalid publication date for article: ' + post.title);
  const datePublished = date.toISOString();
  const modified = post.dateModified ? new Date(post.dateModified) : date;
  if (Number.isNaN(modified.getTime()) || modified < date) throw new Error('Invalid modification date for article: ' + post.title);
  const dateModified = modified.toISOString();
  const toc = [...post.content.matchAll(/<h2[^>]*>(.*?)<\/h2>/gis)].map((match) => match[1].replace(/<[^>]*>/g, '').trim());
  const tocMarkup = toc.length > 2
    ? '<nav aria-label="Article contents" class="my-8 rounded-2xl border border-[#EEEAE5] bg-[#FAF8F5] p-5"><p class="mb-3 text-xs font-bold uppercase tracking-widest text-[#6B625A]">In this guide</p><ol class="grid gap-2 sm:grid-cols-2">' +
      toc.map((heading, index) => '<li class="text-sm text-[#555B63]"><b class="mr-2 text-[#C7432A]">' + String(index + 1).padStart(2, '0') + '</b>' + esc(heading) + '</li>').join('') +
      '</ol></nav>'
    : '';
  const relatedPosts = posts.filter((item) => item.id !== post.id && item.category === post.category).slice(0, 2);
  const relatedMarkup = relatedPosts.length
    ? '<section class="mt-12"><h2 class="mb-5 text-2xl font-bold text-[#20242B]">Related guides</h2><div class="grid gap-4 sm:grid-cols-2">' +
      relatedPosts.map((item) => '<a href="/blog/' + slugify(item.title) + '" class="rounded-2xl border border-[#E8E2DA] bg-white p-5"><b class="text-lg text-[#20242B]">' + esc(item.title) + '</b><p class="mt-2 text-sm leading-6 text-[#626870]">' + esc(item.excerpt) + '</p></a>').join('') +
      '</div></section>'
    : '';
  const articleBody = '<main class="ps-journal mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><div class="mb-7"><a href="/blog" class="inline-flex items-center gap-2 rounded-full border border-[#E8E2DA] bg-white px-4 py-2.5 text-sm font-semibold text-[#555B63]">← All articles</a></div>' +
    '<article class="overflow-hidden rounded-[30px] border border-[#E8E2DA] bg-white shadow-sm"><img src="' + esc(post.image === '/blog/strong-password-generator.jpg' ? '/blog/strong-password-guide.svg' : post.image) + '" alt="' + esc(post.title) + '" width="' + imageDimensions(post.image).width + '" height="' + imageDimensions(post.image).height + '" class="aspect-[16/7] max-h-[520px] w-full object-cover" loading="eager" fetchpriority="high" decoding="async" />' +
    '<div class="mx-auto max-w-4xl px-5 py-8 sm:px-10 lg:px-14 lg:py-12"><div class="mb-6 flex flex-wrap gap-4 text-xs font-semibold text-[#626870]"><span class="rounded-full bg-[#FFF0EB] px-3 py-1.5 text-[#B83D26]">' + esc(post.category) + '</span><span>' + esc(post.date) + '</span><span>' + Math.max(1, Math.ceil(post.content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length / 200)) + ' min read</span></div>' +
    '<h1 class="text-3xl font-bold leading-tight tracking-[-.04em] text-[#20242B] sm:text-5xl">' + esc(post.title) + '</h1><p class="mt-6 text-lg leading-8 text-[#666D76]">' + esc(post.excerpt) + '</p><div class="my-7 border-y border-[#EEEAE5] py-4 text-sm text-[#666D76]"><strong class="text-[#20242B]">' + esc(post.author) + '</strong> · PhotoSize Journal</div>' +
    tocMarkup + '<div class="ps-blog-content">' + post.content + '</div><div class="mt-10 border-t border-[#EEEAE5] pt-6 text-sm text-[#626870]">Filed under <strong class="text-[#20242B]">' + esc(post.category) + '</strong></div></div></article>' + relatedMarkup + '</main>';
  writeRoute(route, { title: articleTitle, description: post.metaDescription, image, type: 'article', preloadImage: post.image }, articleBody, {
    '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.metaDescription,
    image, datePublished, dateModified: datePublished, author: { '@type': 'Organization', name: post.author },
    publisher: { '@type': 'Organization', name: 'PhotoSize' }, articleSection: post.category, keywords: post.keywords,
    mainEntityOfPage: baseUrl + route
  });
}
const pages = [
  {
    slug: 'about',
    title: 'About PhotoSize: Our Tools and Approach | PhotoSize',
    description: 'Learn what PhotoSize does, how its image and PDF tools work, and why the project focuses on clear controls, browser processing and practical help.',
    body: '<article><h1>About PhotoSize</h1><p>PhotoSize brings useful image, PDF and everyday digital tools into one straightforward workspace—so common tasks take fewer steps.</p><h2>Why PhotoSize exists</h2><p>Helpful digital utilities should be easy to find, straightforward to use and accessible without unnecessary complexity. PhotoSize brings common tasks into one consistent place for creators, students, developers and everyday users.</p><h2>Privacy matters</h2><p>We favour browser-based processing wherever a tool supports it. Processing behaviour can vary by tool, so check each tool’s details before using sensitive files or information.</p><h2>Our story</h2><p>PhotoSize began as an independent project to make common digital tasks feel more organised, approachable and less scattered across the web. We continue improving the experience and refining tools based on practical needs and user feedback.</p><h2>The creator</h2><p>PhotoSize was created by Shivam Kumar, with a focus on clean design, intuitive user experiences and practical technical solutions.</p><p><a href="/">Explore PhotoSize tools</a> · <a href="/contact">Share feedback</a></p></article>'
  },
  {
    slug: 'contact',
    title: 'Contact PhotoSize Support: Help and Feedback | PhotoSize',
    description: 'Contact PhotoSize for tool questions, technical support, bug reports or feature suggestions. Find the support email and details for useful reports.',
    body: '<article><h1>Contact PhotoSize</h1><p>Have a question, found a bug, or want to suggest a useful tool? Choose the contact option below and tell us how we can help.</p><h2>Email support</h2><p>For general questions, technical support, feedback or new tool suggestions, send a message to <a href="mailto:b605649@gmail.com">b605649@gmail.com</a>. Include the tool name and enough detail to help us understand your request.</p><h2>Response time</h2><p>PhotoSize operates on India Standard Time (IST). We typically respond to inquiries within 24–48 hours.</p><h2>Report a problem</h2><p>When reporting a bug, mention the tool you used, what you were trying to do and what happened.</p></article>'
  },
  {
    slug: 'privacy-policy',
    title: 'PhotoSize Privacy Policy: Cookies, Data and Advertising',
    description: 'Read how PhotoSize handles browser-based image processing, storage, analytics, Google AdSense, third-party ad cookies and privacy choices on this site.',
    body: staticPageContent.privacy
  },
  {
    slug: 'terms',
    title: 'PhotoSize Terms of Service: User Rights and Site Rules',
    description: 'Review the PhotoSize terms for acceptable use, processed content, intellectual property, service availability, warranties and liability limitations.',
    body: staticPageContent.terms
  },
  {
    slug: 'disclaimer',
    title: 'PhotoSize Disclaimer: Tool Accuracy, Safety and Use',
    description: 'Read the PhotoSize disclaimer about tool output, general information, external websites, availability and your responsibility to check downloaded files.',
    body: staticPageContent.disclaimer
  }
];
for (const page of pages) {
  const { slug, title, description, body } = page;
  if (!body) throw new Error('Missing page content for /' + slug);
  writeRoute('/' + slug, { title, description, image: baseUrl + '/og/photosize-home.png' }, body,
    { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: baseUrl + '/' + slug, isPartOf: { '@type': 'WebSite', name: 'PhotoSize', url: baseUrl } }
  );
}

const sitemapUrls = [
  { loc: baseUrl + '/', priority: '1.0' },
  { loc: baseUrl + '/blog', priority: '0.9' },
  ...posts.map((post) => ({ loc: baseUrl + '/blog/' + slugify(post.title), priority: '0.8' })),
  ...tools.map((tool) => ({ loc: baseUrl + '/tool/' + tool.id, priority: '0.8' })),
  ...presets.map((preset) => ({ loc: baseUrl + '/tool/' + preset.slug, priority: '0.8' })),
  ...pages.map((page) => ({ loc: baseUrl + '/' + page.slug, priority: page.slug === 'privacy-policy' || page.slug === 'terms' ? '0.3' : '0.5' }))
];
// Use the last Git commit that changed the source content for each route.
// If Git history is unavailable in the build environment, omit lastmod rather than
// publishing a misleading build date for content that did not change.
function sourceLastmod(sourcePaths) {
  try {
    const dates = sourcePaths.map((sourcePath) =>
      execFileSync('git', ['log', '-1', '--format=%cs', '--', sourcePath], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
    ).filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value));
    return dates.sort().at(-1) || null;
  } catch {
    return null;
  }
}
const routeSources = new Map([
  [baseUrl + '/', ['src/App.tsx', 'src/constants.ts', 'scripts/prerender-seo.mjs']],
  [baseUrl + '/blog', ['src/blogData.ts', 'src/components/Blog.tsx']],
  ...posts.map((post) => [baseUrl + '/blog/' + slugify(post.title), ['src/blogData.ts']]),
  ...tools.map((tool) => [baseUrl + '/tool/' + tool.id, ['src/toolContent.ts', 'src/constants.ts', 'src/components/ToolLayout.tsx']]),
  ...presets.map((preset) => [baseUrl + '/tool/' + preset.slug, ['src/imageSizePresets.ts', 'src/components/tools/ImageTools.tsx', 'scripts/prerender-seo.mjs']]),
  ...pages.map((page) => [baseUrl + '/' + page.slug, page.slug === 'about' || page.slug === 'contact'
    ? ['src/components/StaticInfoPage.tsx', 'scripts/prerender-seo.mjs']
    : ['src/content.ts', 'src/components/StaticLegalPage.tsx']])
]);
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>' + newline +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + newline +
  sitemapUrls.map((item) => {
    const lastmod = sourceLastmod(routeSources.get(item.loc) || []);
    return '  <url><loc>' + item.loc + '</loc>' +
      (lastmod ? '<lastmod>' + lastmod + '</lastmod>' : '') +
      '<priority>' + item.priority + '</priority></url>';
  }).join(newline) +
  newline + '</urlset>' + newline;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

console.log('SEO route prerender complete: homepage, blog index, ' + tools.length + ' tools, ' + presets.length + ' size presets, ' + posts.length + ' full articles and ' + pages.length + ' static pages. Sitemap URLs: ' + sitemapUrls.length + '.');
