import fs from 'node:fs';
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
const staticPageContent = parseTemplateMap(staticContentSource, 'STATIC_PAGES_CONTENT');

const tools = [...constants.matchAll(/\{ id: '([^']+)', name: '([^']+)', description: '([^']+)', category: '([^']+)'/g)]
  .map((m) => ({ id: m[1], name: m[2], description: m[3], category: m[4] }));
const blogArrayStart = blogSource.indexOf('= [', blogSource.indexOf('export const BLOG_POSTS')) + 2;
const blogArrayEnd = blogSource.lastIndexOf('];');
if (blogArrayStart < 0 || blogArrayEnd < blogArrayStart) throw new Error('Could not locate BLOG_POSTS array.');
const posts = JSON.parse(blogSource.slice(blogArrayStart, blogArrayEnd + 1).replace(/,\s*\]$/, ']'));

if (tools.length !== 6) throw new Error(`Expected 6 tool routes, found ${tools.length}`);
if (posts.length !== 10) throw new Error(`Expected 10 blog posts, found ${posts.length}`);

const slugify = (value) => value.toLowerCase().normalize('NFKD').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const imageDimensions = (src) => src.endsWith('.svg') ? { width: 1200, height: 675 } : src.endsWith('/jpg-to-pdf.jpg') ? { width: 998, height: 738 } : { width: 1321, height: 738 };
const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const jsonLd = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

const newline = String.fromCharCode(10);
const prerenderedPages = [];
const seoNavigation = '<nav aria-label="PhotoSize site links" class="mx-auto mt-10 flex max-w-7xl flex-wrap gap-x-5 gap-y-3 border-t border-slate-200 px-4 py-6 text-sm text-slate-500"><a href="/">Home</a><a href="/blog">Blog</a><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="/disclaimer">Disclaimer</a></nav>';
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
  const image = meta.image || baseUrl + '/og-image.svg';
  let html = template.replace(new RegExp('<title>[^<]*</title>', 'i'), '<title>' + esc(meta.title) + '</title>');
  html = setMeta(html, 'name="description"', { name: 'description', content: meta.description });
  html = setMeta(html, 'name="robots"', { name: 'robots', content: 'index, follow' });
  html = setMeta(html, 'property="og:type"', { property: 'og:type', content: meta.type || 'website' });
  html = setMeta(html, 'property="og:url"', { property: 'og:url', content: url });
  html = setMeta(html, 'property="og:title"', { property: 'og:title', content: meta.title });
  html = setMeta(html, 'property="og:description"', { property: 'og:description', content: meta.description });
  html = setMeta(html, 'property="og:image"', { property: 'og:image', content: image });
  html = setMeta(html, 'property="og:image:type"', { property: 'og:image:type', content: image.endsWith('.jpg') ? 'image/jpeg' : 'image/svg+xml' });
  html = setMeta(html, 'property="twitter:card"', { property: 'twitter:card', content: 'summary_large_image' });
  html = setMeta(html, 'property="twitter:title"', { property: 'twitter:title', content: meta.title });
  html = setMeta(html, 'property="twitter:description"', { property: 'twitter:description', content: meta.description });
  html = setMeta(html, 'property="twitter:image"', { property: 'twitter:image', content: image });
  html = setCanonical(html, url);
  const alternateTag = '<link rel="alternate" hreflang="x-default" href="' + esc(url) + '" />';
  const alternateMatcher = new RegExp('<link[^>]*rel="alternate"[^>]*hreflang="x-default"[^>]*>', 'i');
  html = alternateMatcher.test(html) ? html.replace(alternateMatcher, alternateTag) : html.replace('</head>', '  ' + alternateTag + newline + '</head>');
  html = setMeta(html, 'property="twitter:url"', { property: 'twitter:url', content: url });
  if (route === '/blog' || route.startsWith('/blog/')) {
    html = html.replace('</head>', '  ' + blogModulePreloads() + newline + '</head>');
  }
  if (meta.preloadImage) {
    const preload = '<link rel="preload" as="image" href="' + esc(meta.preloadImage) + '" fetchpriority="high" />';
    html = html.replace('</head>', '  ' + preload + newline + '</head>');
  }
  prerenderedPages.push({ route, html: body + seoNavigation });
  html = html.replace('<div id="root"></div>', '<div id="root"><main data-seo-prerender="true">' + body + seoNavigation + '</main></div>');
  html = html.replace('</head>', '  <script type="application/ld+json">' + jsonLd(schema) + '</script>' + newline + '</head>');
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
const homeBody = '<div class="space-y-12 pb-12"><section class="ps-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm"><div class="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-100/80 blur-3xl"></div><div class="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-violet-100/70 blur-3xl"></div><div class="relative grid items-center gap-10 px-6 py-12 sm:px-10 md:grid-cols-[1.15fr_.85fr] md:px-14 md:py-16"><div class="space-y-6"><div class="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"><span class="h-2 w-2 rounded-full bg-emerald-500"></span>Simple tools. Clear results.</div><div class="space-y-4"><h1 class="max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl md:text-[3.7rem]">Your everyday <span class="text-blue-600">image &amp; file tools.</span></h1><p class="max-w-xl text-base leading-7 text-slate-600 sm:text-lg">Resize, convert, organize and create with a growing collection of straightforward online utilities.</p></div><div class="flex flex-col gap-3 sm:flex-row"><a href="#all-tools" class="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white">Explore all tools</a><a href="#category-image" class="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700">Browse image tools</a></div><div class="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500"><span>No account required</span><span>Mobile friendly</span><span>Simple workflow</span></div></div><div class="mx-auto w-full max-w-md"><div class="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5"><div class="flex items-center justify-between border-b border-slate-100 pb-4"><div><p class="text-sm font-bold text-slate-900">PhotoSize workspace</p><p class="text-xs text-slate-500">Pick a tool to get started</p></div><span class="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">Ready</span></div><div class="my-5 rounded-2xl border border-dashed border-blue-200 bg-blue-50/70 px-5 py-8 text-center"><p class="text-sm font-semibold text-slate-800">A clean space for everyday tasks</p><p class="mt-1 text-xs text-slate-500">Choose from the tools available below</p></div><div class="grid grid-cols-2 gap-3"><div class="rounded-xl border border-slate-100 p-3"><p class="text-xs font-semibold text-slate-800">Image utilities</p><p class="mt-1 text-[11px] text-slate-500">Work with image files</p></div><div class="rounded-xl border border-slate-100 p-3"><p class="text-xs font-semibold text-slate-800">PDF utilities</p><p class="mt-1 text-[11px] text-slate-500">Manage documents</p></div></div></div></div></div></section><section id="all-tools" class="scroll-mt-36 space-y-6"><div><span class="text-xs font-bold uppercase tracking-widest text-blue-600">PhotoSize directory</span><h2 class="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Explore all image and PDF tools</h2><p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Compress, resize, crop and convert images, or combine JPG images into a PDF. All six tools are available in your browser.</p></div><div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">' + tools.map((tool) => '<a href="/tool/' + esc(tool.id) + '" class="ps-tool-card flex min-h-40 items-start gap-4 p-5 no-underline"><span class="min-w-0 flex-1"><span class="block text-base font-bold tracking-tight text-slate-900">' + esc(tool.name) + '</span><span class="mt-2 block text-sm leading-6 text-slate-500">' + esc(tool.description) + '</span><span class="mt-4 inline-flex text-xs font-bold text-blue-600">Open tool →</span></span></a>').join('') + '</div></section><p class="text-sm text-slate-500"><a href="/blog">Read practical guides</a> · <a href="/about">About PhotoSize</a> · <a href="/contact">Contact support</a></p></div>';
writeRoute('/', {
  title: 'PhotoSize | Free Online Image Tools',
  description: 'Free online image compressor, image resizer, image cropper, image converter, bulk image resizer and JPG to PDF tools. No account required.',
  preloadImage: '/photosize-brand-hero.svg'
}, homeBody, {
  '@context': 'https://schema.org', '@type': 'WebSite', name: 'PhotoSize', url: baseUrl,
  description: 'Free browser-based image tools for compression, resizing, cropping, conversion and JPG to PDF.'
});

for (const tool of tools) {
  const route = '/tool/' + tool.id;
  const title = tool.name + ' | PhotoSize';
  const description = 'Use the ' + tool.name + ' tool on PhotoSize. ' + tool.description + ' Review this tool’s details for supported formats and processing behavior.';
  const detailedContent = toolSeoContent[tool.id] || '';
  const relatedTools = tools.filter((item) => item.category === tool.category && item.id !== tool.id).slice(0, 3);
  const fallbackContent = '<section><h2>About ' + esc(tool.name) + '</h2><p>' + esc(tool.description) + '</p><p>Open the tool interface above to use this PhotoSize utility. Review the available controls and output before downloading or copying your result.</p></section>';
  const seoSection = detailedContent ? '<section class="seo-content">' + detailedContent + '</section>' : fallbackContent;
  const relatedSection = '<section><h2>Related ' + esc(tool.category) + ' Tools</h2><ul>' + relatedTools.map((item) => '<li><a href="/tool/' + esc(item.id) + '">' + esc(item.name) + '</a> — ' + esc(item.description) + '</li>').join('') + '</ul><p><a href="/">Browse all PhotoSize tools</a> · <a href="/blog">Read practical guides</a></p></section>';
  const toolBody = '<article><header><h1>' + esc(tool.name) + ' Online Tool</h1><p>' + esc(tool.description) + '</p></header>' + seoSection + relatedSection + '</article>';
  writeRoute(route, { title, description }, toolBody, {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: tool.name, applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any', description, url: baseUrl + route, isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: 'PhotoSize' }
  });
}

const blogDescription = 'Practical guides for image resizing, photo formats, image optimization, PDF workflows, privacy and useful online tools.';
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
writeRoute('/blog', { title: 'PhotoSize Journal | Image, PDF & Digital Workflow Guides', description: blogDescription }, blogBody, {
  '@context': 'https://schema.org', '@type': 'Blog', name: 'PhotoSize Journal', description: blogDescription,
  url: baseUrl + '/blog', blogPost: posts.map((post) => ({ '@type': 'BlogPosting', headline: post.title, url: baseUrl + '/blog/' + slugify(post.title) }))
});

for (const post of posts) {
  const route = '/blog/' + slugify(post.title);
  const image = baseUrl + post.image;
  const articleTitle = post.title + ' | PhotoSize Journal';
  const date = new Date(post.date);
  if (Number.isNaN(date.getTime())) throw new Error('Invalid publication date for article: ' + post.title);
  const datePublished = date.toISOString();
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
  writeRoute(route, { title: articleTitle, description: post.metaDescription, image, type: 'article', preloadImage: post.image === '/blog/strong-password-generator.jpg' ? '/blog/strong-password-guide.svg' : post.image }, articleBody, {
    '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.metaDescription,
    image, datePublished, dateModified: datePublished, author: { '@type': 'Organization', name: post.author },
    publisher: { '@type': 'Organization', name: 'PhotoSize' }, articleSection: post.category, keywords: post.keywords,
    mainEntityOfPage: baseUrl + route
  });
}
const pages = [
  {
    slug: 'about',
    title: 'About PhotoSize',
    description: 'Learn about PhotoSize, its image, PDF and everyday digital tools, and the project’s focus on simple, useful online workflows.',
    body: '<article><h1>About PhotoSize</h1><p>PhotoSize brings useful image, PDF and everyday digital tools into one straightforward workspace. It is designed to help people complete common file tasks without having to search across several different websites or learn a new interface for every small job. The tools are available online without requiring an account.</p><h2>Why PhotoSize exists</h2><p>Everyday digital work often involves preparing images, changing file formats, reducing file sizes or combining pictures into a document. These tasks should be clear and accessible. PhotoSize brings its current set of six utilities together in one place: Image Compressor, Image Resizer, Image Cropper, Image Converter, Bulk Image Resizer and JPG to PDF. Each tool has its own page with details about its controls, supported formats and output.</p><h2>Useful tools with a simple workflow</h2><p>The goal is to make each task easier to understand. Choose the relevant tool, select an image or supported file, adjust the available settings and review the result before downloading it. The interface is intended for creators, students, developers and everyday users who need practical utilities for regular digital work. You can start from the homepage directory or open a tool directly from its dedicated page.</p><h2>Privacy and file handling</h2><p>PhotoSize favours browser-based processing wherever a tool supports it. Processing behaviour can vary by feature and browser support, so the description on each tool page should be checked before using sensitive files. The privacy policy explains the site’s approach to local processing, advertising cookies, analytics and third-party services.</p><h2>Guides and continued improvement</h2><p>The PhotoSize Journal publishes practical guides about image formats, image optimisation, PDF workflows and other digital tasks. These articles explain common choices and link readers to relevant tools where useful. PhotoSize continues to refine its existing tools and site experience based on practical needs and feedback. The aim is not simply to offer a long list of features, but to make the available tools reliable, understandable and useful.</p><p>Explore the <a href="/">PhotoSize homepage</a>, browse the <a href="/blog">PhotoSize Journal</a> or <a href="/contact">contact the team</a> with a question or suggestion.</p></article>'
  },
  {
    slug: 'contact',
    title: 'Contact PhotoSize',
    description: 'Contact PhotoSize for questions, technical support, bug reports, feedback or suggestions for new online tools.',
    body: '<article><h1>Contact PhotoSize</h1><p>Have a question, found a bug, or want to suggest a useful tool? Choose the contact option below and tell us how we can help.</p><h2>Email support</h2><p>For general questions, technical support, feedback or new tool suggestions, send a message to <a href="mailto:b605649@gmail.com">b605649@gmail.com</a>. Include the tool name and enough detail to help us understand your request.</p><h2>Response time</h2><p>PhotoSize operates on India Standard Time (IST). We typically respond to inquiries within 24–48 hours.</p><h2>Report a problem</h2><p>When reporting a bug, mention the tool you used, what you were trying to do and what happened.</p></article>'
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    description: 'Read the PhotoSize Privacy Policy about local browser processing, advertising cookies, log files and third-party privacy practices.',
    body: staticPageContent.privacy
  },
  {
    slug: 'terms',
    title: 'Terms of Service',
    description: 'Review the PhotoSize Terms of Service, including acceptable use, user content, warranties and liability limitations.',
    body: staticPageContent.terms
  },
  {
    slug: 'disclaimer',
    title: 'Disclaimer',
    description: 'Read the PhotoSize disclaimer about tool accuracy, general information, external links and use of the website at your own risk.',
    body: staticPageContent.disclaimer
  }
];
for (const page of pages) {
  const { slug, title, description, body } = page;
  if (!body) throw new Error('Missing page content for /' + slug);
  writeRoute('/' + slug, { title: title + ' | PhotoSize', description }, body,
    { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: baseUrl + '/' + slug, isPartOf: { '@type': 'WebSite', name: 'PhotoSize', url: baseUrl } }
  );
}

const sitemapUrls = [
  { loc: baseUrl + '/', priority: '1.0' },
  { loc: baseUrl + '/blog', priority: '0.9' },
  ...posts.map((post) => ({ loc: baseUrl + '/blog/' + slugify(post.title), priority: '0.8' })),
  ...tools.map((tool) => ({ loc: baseUrl + '/tool/' + tool.id, priority: '0.8' })),
  ...pages.map((page) => ({ loc: baseUrl + '/' + page.slug, priority: page.slug === 'privacy' || page.slug === 'terms' ? '0.3' : '0.5' }))
];
const sitemapPaths = sitemapUrls.map((item) => new URL(item.loc).pathname);
if (new Set(sitemapPaths).size !== sitemapPaths.length) throw new Error('Duplicate URL found in sitemap.');
const incomingLinks = new Map(sitemapPaths.map((route) => [route, new Set()]));
for (const page of prerenderedPages) {
  for (const match of page.html.matchAll(/href=["'](\/[^"'#?]*)["']/g)) {
    const target = match[1].replace(/\/+$/, '') || '/';
    if (incomingLinks.has(target) && target !== page.route) incomingLinks.get(target).add(page.route);
  }
}
const orphanedRoutes = [...incomingLinks.entries()].filter(([, sources]) => sources.size === 0).map(([route]) => route);
if (orphanedRoutes.length) throw new Error('Sitemap URLs without internal links: ' + orphanedRoutes.join(', '));
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>' + newline +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + newline +
  sitemapUrls.map((item) => '  <url><loc>' + item.loc + '</loc></url>').join(newline) +
  newline + '</urlset>' + newline;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

console.log('SEO route prerender complete: homepage, blog index, ' + tools.length + ' tools, ' + posts.length + ' full articles and ' + pages.length + ' static pages. Sitemap URLs: ' + sitemapUrls.length + '.');
