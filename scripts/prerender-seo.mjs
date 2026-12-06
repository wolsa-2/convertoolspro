import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { TOOLS } from '../src/constants.ts';
import { BLOG_POSTS } from '../src/blogData.ts';
import { TOOL_SEO_META, TOOLS_SEO_CONTENT, TOOLS_FAQ } from '../src/toolContent.ts';
import { STATIC_PAGES_CONTENT } from '../src/content.ts';
import { PHOTOSIZE_BRAND_PROFILE } from '../src/seo/brandProfile.ts';
import {
  SITE_ORIGIN,
  BLOG_INDEX_META,
  createPageRegistry,
  findPageByRoute,
  slugifyArticleTitle,
  validatePageRegistry,
} from '../src/seo/pageRegistry.ts';

const root = process.cwd();
const dist = path.join(root, 'dist');
const baseUrl = SITE_ORIGIN;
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
const tools = TOOLS.map(({ id, name, description, category, image }) => ({ id, name, description, category, image }));
const posts = BLOG_POSTS;
const toolSeoContent = TOOLS_SEO_CONTENT;
const toolMeta = TOOL_SEO_META;
const toolFaqs = TOOLS_FAQ;
const staticPageContent = STATIC_PAGES_CONTENT;

if (tools.length === 0) throw new Error('Expected at least one tool route.');
if (posts.length < 1) throw new Error('Expected at least one blog post for SEO prerendering.');

const pageRegistry = createPageRegistry({ tools, toolSeoMeta: toolMeta, blogPosts: posts });
const registryErrors = validatePageRegistry(pageRegistry);
if (registryErrors.length) throw new Error('Page registry validation failed:\\n' + registryErrors.join('\\n'));

const slugify = slugifyArticleTitle;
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
  const imageAlt = meta.imageAlt || meta.title;
  if (image.startsWith(baseUrl + '/og/')) {
    const imageFile = path.join(dist, image.slice(baseUrl.length + 1));
    if (!fs.existsSync(imageFile)) throw new Error('Missing generated OG image for ' + route + ': ' + image);
  }
  let html = template.replace(new RegExp('<title>[^<]*</title>', 'i'), '<title>' + esc(meta.title) + '</title>');
  // Geordy AI references are homepage-only. This file is the shared prerender
  // template, so never add the fixed index.* URLs to inner pages.
  if (route === '/') {
    const geordyTags = [
      '<meta name="geordy-site-verification" content="gsv_omJbzfQNSNCKQqmv9hsoLygWqNZO-R6P" />',
      '<link rel="alternate" type="application/yaml" href="https://files.geordy.ai/photosize.vercel.app/index.yaml" title="YAML" data-ai="true" />',
      '<link rel="alternate" type="text/markdown" href="https://files.geordy.ai/photosize.vercel.app/index.md" title="Markdown" data-ai="true" />',
      '<link rel="llms" type="text/plain" href="https://files.geordy.ai/photosize.vercel.app/llms.txt" title="LLMs.txt" data-ai="true" data-purpose="llm-policy" />',
      '<link rel="alternate" type="application/ld+json" href="https://files.geordy.ai/photosize.vercel.app/index.schema.json" title="Schema" data-ai="true" />',
      '<link rel="alternate" type="application/rss+xml" href="https://files.geordy.ai/photosize.vercel.app/index.xml" title="RSS" data-ai="true" />',
      '<link rel="alternate" type="application/json" href="https://files.geordy.ai/photosize.vercel.app/index.manifest.json" title="Manifest" data-ai="true" />',
      '<link rel="alternate" type="text/plain" href="https://files.geordy.ai/photosize.vercel.app/humans.txt" title="Humans.txt" data-ai="true" />',
      '<link rel="alternate" type="application/json" href="https://files.geordy.ai/photosize.vercel.app/index.og.json" title="Open Graph" data-ai="true" />',
    ].join(newline);
    html = html.replace('</head>', '  <!-- Geordy AI homepage references -->' + newline + '  ' + geordyTags + newline + '</head>');
  }
  html = setMeta(html, 'name="description"', { name: 'description', content: meta.description });
  html = setMeta(html, 'name="robots"', { name: 'robots', content: 'index, follow' });
  html = setMeta(html, 'property="og:type"', { property: 'og:type', content: meta.type || 'website' });
  html = setMeta(html, 'property="og:url"', { property: 'og:url', content: url });
  html = setMeta(html, 'property="og:title"', { property: 'og:title', content: meta.title });
  html = setMeta(html, 'property="og:description"', { property: 'og:description', content: meta.description });
  html = setMeta(html, 'property="og:image"', { property: 'og:image', content: image });
  html = setMeta(html, 'property="og:image:alt"', { property: 'og:image:alt', content: imageAlt });
  html = setMeta(html, 'property="og:image:type"', { property: 'og:image:type', content: image.endsWith('.jpg') ? 'image/jpeg' : 'image/png' });
  html = setMeta(html, 'property="og:image:width"', { property: 'og:image:width', content: '1277' });
  html = setMeta(html, 'property="og:image:height"', { property: 'og:image:height', content: '630' });
  html = setMeta(html, 'name="twitter:card"', { name: 'twitter:card', content: 'summary_large_image' });
  html = setMeta(html, 'name="twitter:title"', { name: 'twitter:title', content: meta.title });
  html = setMeta(html, 'name="twitter:description"', { name: 'twitter:description', content: meta.description });
  html = setMeta(html, 'name="twitter:image"', { name: 'twitter:image', content: image });
  html = setMeta(html, 'name="twitter:image:alt"', { name: 'twitter:image:alt', content: imageAlt });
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
const homeBody = '<main class="ps-home mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8"><section class="mx-auto max-w-4xl py-6 text-center"><p class="text-xs font-bold uppercase tracking-[.18em] text-blue-600">PHOTOSIZE IMAGE TOOLS</p><h1 class="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">The Right Size. Every Time.</h1><p class="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">Free online image compressor, resizer and converter for JPG, PNG and WebP. Crop images and process files in your browser for free, without signing up.</p></section><section id="all-tools" class="space-y-5"><div><h2 class="text-2xl font-bold tracking-tight text-slate-950">Choose an image tool</h2><p class="mt-2 text-sm leading-6 text-slate-600">Select the task you want to complete. Each tool has its own controls, format options and practical limits.</p></div><div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">' + tools.map((tool) => '<article class="ps-tool-card rounded-2xl border border-slate-200 bg-white p-5"><a href="/tool/' + esc(tool.id) + '" class="block no-underline"><h3 class="text-lg font-bold text-slate-900">' + esc(tool.name) + '</h3><p class="mt-2 text-sm leading-6 text-slate-600">' + esc(tool.description) + '</p><span class="mt-4 inline-flex text-sm font-semibold text-blue-700">Open ' + esc(tool.name) + ' →</span></a></article>').join('') + '</div></section><section class="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8"><h2 class="text-2xl font-bold text-slate-950">Why PhotoSize</h2><div class="mt-4 grid gap-5 sm:grid-cols-3"><div><h3 class="font-semibold text-slate-900">Browser-based processing</h3><p class="mt-2 text-sm leading-6 text-slate-600">The image tools process selected files locally in your browser rather than intentionally uploading them to PhotoSize application servers.</p></div><div><h3 class="font-semibold text-slate-900">Clear controls and limits</h3><p class="mt-2 text-sm leading-6 text-slate-600">Each tool explains supported formats, settings and file limits so you can choose the right workflow before downloading.</p></div><div><h3 class="font-semibold text-slate-900">Everyday image tasks</h3><p class="mt-2 text-sm leading-6 text-slate-600">Use separate tools for compression, dimensions, cropping, format conversion, batch resizing and JPG-to-PDF work.</p></div></div></section><section class="space-y-4"><h2 class="text-2xl font-bold text-slate-950">Frequently asked questions</h2><div><h3 class="font-semibold text-slate-900">Are PhotoSize image tools free?</h3><p class="mt-1 text-sm leading-6 text-slate-600">The six image tools are available to use without creating an account. Check each tool for its current file and processing limits.</p></div><div><h3 class="font-semibold text-slate-900">Are my images uploaded?</h3><p class="mt-1 text-sm leading-6 text-slate-600">The image-processing workflows run in your browser and do not intentionally upload selected image files to PhotoSize application servers. Optional site analytics and advertising are separate services.</p></div><div><h3 class="font-semibold text-slate-900">Which image formats are supported?</h3><p class="mt-1 text-sm leading-6 text-slate-600">The image tools support JPG/JPEG, PNG and WebP. The Image to PDF tool currently accepts JPG/JPEG files only.</p></div></section><p class="text-sm text-slate-600"><a href="/blog">Read image guides</a> · <a href="/about">About PhotoSize</a> · <a href="/contact">Contact support</a> · <a href="/privacy-policy">Privacy Policy</a> · <a href="/terms">Terms</a> · <a href="/disclaimer">Disclaimer</a></p></main>';
const homePage = findPageByRoute(pageRegistry, '/');
if (!homePage) throw new Error('Homepage is missing from the page registry.');
writeRoute('/', {
  title: homePage.title,
  description: homePage.description,
  image: homePage.ogImage
}, homeBody, {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: PHOTOSIZE_BRAND_PROFILE.name, url: PHOTOSIZE_BRAND_PROFILE.url, description: PHOTOSIZE_BRAND_PROFILE.description },
    { '@type': 'WebApplication', name: PHOTOSIZE_BRAND_PROFILE.name, url: PHOTOSIZE_BRAND_PROFILE.url, description: PHOTOSIZE_BRAND_PROFILE.description, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    {
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'Are PhotoSize image tools free?', acceptedAnswer: { '@type': 'Answer', text: 'The six image tools are available to use without creating an account. Check each tool for its current file and processing limits.' } },
        { '@type': 'Question', name: 'Are my images uploaded?', acceptedAnswer: { '@type': 'Answer', text: 'The image-processing workflows run in your browser and do not intentionally upload selected image files to PhotoSize application servers. Optional site analytics and advertising are separate services.' } },
        { '@type': 'Question', name: 'Which image formats are supported?', acceptedAnswer: { '@type': 'Answer', text: 'The image tools support JPG/JPEG, PNG and WebP. The Image to PDF tool currently accepts JPG/JPEG files only.' } }
      ]
    },
    {
      '@type': 'Organization',
      name: PHOTOSIZE_BRAND_PROFILE.name,
      url: PHOTOSIZE_BRAND_PROFILE.url,
      logo: PHOTOSIZE_BRAND_PROFILE.logo,
      description: PHOTOSIZE_BRAND_PROFILE.description,
      contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: PHOTOSIZE_BRAND_PROFILE.supportEmail }],
    },
    { '@type': 'WebPage', name: homePage.title, description: homePage.description, url: homePage.canonical, isPartOf: { '@type': 'WebSite', name: PHOTOSIZE_BRAND_PROFILE.name, url: PHOTOSIZE_BRAND_PROFILE.url } }
  ]
});

for (const tool of tools) {
  const route = '/tool/' + tool.id;
  const page = findPageByRoute(pageRegistry, route);
  if (!page) throw new Error('Tool route is missing from the page registry: ' + route);
  const faqs = toolFaqs[tool.id] || [];
  const title = page.title;
  const description = page.description;
  const detailedContent = toolSeoContent[tool.id] || '';
  const wordCount = detailedContent.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/gi, ' ').trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < 300) throw new Error('Tool SEO content is under 300 words for ' + tool.id + ': ' + wordCount);
  if (faqs.length !== 5) throw new Error('Expected five visible FAQs for ' + tool.id + ', found ' + faqs.length);
  const relatedTools = (page.relatedPageIds || [])
    .map((pageId) => tools.find((item) => 'tool:' + item.id === pageId))
    .filter(Boolean);
  const breadcrumb = '<nav aria-label="Breadcrumb" class="mb-5 text-sm text-slate-500"><ol class="flex flex-wrap items-center gap-2">' + page.breadcrumbs.map((crumb, index) => '<li>' + (index ? '<span aria-hidden="true">/</span> ' : '') + (index === page.breadcrumbs.length - 1 ? '<span aria-current="page">' + esc(crumb.name) + '</span>' : '<a href="' + esc(crumb.route) + '">' + esc(crumb.name) + '</a>') + '</li>').join('') + '</ol></nav>';
  const faqMarkup = '<section class="mt-10" aria-labelledby="tool-faq-heading"><h2 id="tool-faq-heading">Frequently asked questions</h2>' + faqs.map((faq) => '<div class="faq-item"><h3>' + esc(faq.question) + '</h3><p>' + esc(faq.answer) + '</p></div>').join('') + '</section>';
  const relatedSection = '<section class="rounded-3xl border-2 border-[#4B5563] bg-[#F3F4F6] p-5 shadow-[0_4px_10px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.12)] sm:p-7" aria-labelledby="related-tools-heading"><h2 id="related-tools-heading" class="mb-5 text-2xl font-black text-[#1A1A3A] sm:mb-6">Related Tools You Might Find Useful</h2><div class="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">' + relatedTools.map((item) => '<a href="/tool/' + esc(item.id) + '" class="group flex items-center gap-4 rounded-2xl border-2 border-[#4B5563] bg-[#F3F4F6] p-4 text-left shadow-[0_4px_10px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.12)] sm:p-5"><span class="w-12 h-12 overflow-hidden bg-white rounded-2xl flex items-center justify-center shadow-sm"><img src="' + esc(item.image || '/photosize-brand-icon.svg') + '" alt="" aria-hidden="true" width="48" height="48" loading="lazy" decoding="async" /></span><span class="text-lg font-extrabold leading-6 tracking-tight text-[#1A1A3A]">' + esc(item.name) + '</span></a>').join('') + '</div></section>';
  const toolBody = breadcrumb + '<article><header><h1>' + esc(tool.name) + '</h1><p>' + esc(tool.description) + '</p></header></article>' + relatedSection + '<section class="seo-content">' + detailedContent + '</section>' + faqMarkup;
  const steps = [...detailedContent.matchAll(/<ol[^>]*>([\s\S]*?)<\/ol>/gi)].flatMap((match) => [...match[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((step) => step[1].replace(/<[^>]*>/g, ' ').trim())).slice(0, 6);
  const schemaGraph = [
    { '@type': page.schemaType || 'WebPage', name: title, description, url: baseUrl + route, isPartOf: { '@type': 'WebSite', name: 'PhotoSize', url: baseUrl } },
    { '@type': 'WebApplication', name: tool.name, description, url: baseUrl + route, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@type': 'FAQPage', mainEntity: faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) },
    { '@type': 'BreadcrumbList', itemListElement: page.breadcrumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: baseUrl + crumb.route })) },
  ];
  writeRoute(route, { title, description, image: page.ogImage }, toolBody, { '@context': 'https://schema.org', '@graph': schemaGraph });
}

const blogDescription = BLOG_INDEX_META.description;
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
const blogIndexPage = findPageByRoute(pageRegistry, '/blog');
if (!blogIndexPage) throw new Error('Blog index is missing from the page registry.');
writeRoute('/blog', { title: blogIndexPage.title, description: blogIndexPage.description, image: blogIndexPage.ogImage }, blogBody, {
  '@context': 'https://schema.org', '@type': 'Blog', name: 'PhotoSize Journal', description: blogDescription,
  url: baseUrl + '/blog', blogPost: posts.map((post) => ({ '@type': 'BlogPosting', headline: post.title, url: baseUrl + '/blog/' + slugify(post.title) }))
});

for (const post of posts) {
  const route = '/blog/' + slugify(post.title);
  const page = findPageByRoute(pageRegistry, route);
  if (!page) throw new Error('Article route is missing from the page registry: ' + route);
  const image = page.ogImage;
  const articleTitle = page.title;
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
  // Keep prerendered related-guide links identical to the client article view.
  const relatedGuideIds = { 1: [3, 5], 3: [5, 4], 4: [3, 5], 5: [3, 4] };
  const relatedPosts = (relatedGuideIds[post.id] || []).flatMap((id) => {
    const match = posts.find((item) => item.id === id);
    return match ? [match] : [];
  });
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
  writeRoute(route, { title: articleTitle, description: post.metaDescription, image, imageAlt: post.title, type: 'article', preloadImage: post.image }, articleBody, {
    '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.metaDescription,
    image, datePublished, dateModified, author: { '@type': 'Organization', name: post.author },
    publisher: { '@type': 'Organization', name: 'PhotoSize' }, articleSection: post.category, keywords: post.keywords,
    mainEntityOfPage: baseUrl + route
  });
}
const pageDefinitions = [
  {
    slug: 'about',
    title: 'About PhotoSize: Our Tools and Approach | PhotoSize',
    description: 'Learn what PhotoSize does, how its image and PDF tools work, and why the project focuses on clear controls, browser processing and practical help.',
    body: '<article><h1>A little less digital clutter. A lot more done.</h1><p>PhotoSize brings useful image, PDF and everyday digital tools into one straightforward workspace—so common tasks take fewer steps.</p><h2>Why PhotoSize exists</h2><p>Helpful digital utilities should be easy to find, straightforward to use and accessible without unnecessary complexity. PhotoSize brings common tasks into one consistent place for creators, students, developers and everyday users.</p><h2>Privacy matters</h2><p>We favour browser-based processing wherever a tool supports it. Processing behaviour can vary by tool, so check each tool’s details before using sensitive files or information.</p><h2>Our story</h2><p>PhotoSize began as an independent project to make common digital tasks feel more organised, approachable and less scattered across the web. We continue improving the experience and refining tools based on practical needs and user feedback.</p><h2>The creator</h2><p>PhotoSize was created by Shivam Kumar, with a focus on clean design, intuitive user experiences and practical technical solutions.</p><p><a href="/">Explore PhotoSize tools</a> · <a href="/contact">Share feedback</a></p></article>'
  },
  {
    slug: 'contact',
    title: 'Contact PhotoSize Support: Help and Feedback | PhotoSize',
    description: 'Contact PhotoSize for tool questions, technical support, bug reports or feature suggestions. Find the support email and details for useful reports.',
    body: '<article><h1>Let’s make your experience better.</h1><p>Have a question, found a bug, or want to suggest a useful tool? We’d like to hear from you. Choose the contact option below and tell us how we can help.</p><h2>Email support</h2><p>For general questions, technical support, feedback or new tool suggestions, send a message to <a href="mailto:b605649@gmail.com">b605649@gmail.com</a>. Include the tool name and enough detail to help us understand your request.</p><h2>Response time</h2><p>PhotoSize operates on India Standard Time (IST). We typically respond to inquiries within 24–48 hours.</p><h2>Report a problem</h2><p>When reporting a bug, mention the tool you used, what you were trying to do and what happened.</p></article>'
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
const pages = pageDefinitions.map((definition) => {
  const route = '/' + definition.slug;
  const page = findPageByRoute(pageRegistry, route);
  if (!page) throw new Error('Static page is missing from the page registry: ' + route);
  return { ...definition, title: page.title, description: page.description, canonical: page.canonical, priority: page.sitemap.priority ?? 0.5 };
});

for (const page of pages) {
  const { slug, title, description, body } = page;
  if (!body) throw new Error('Missing page content for /' + slug);
  writeRoute('/' + slug, { title, description, image: baseUrl + '/og/photosize-home.png' }, body,
    { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: baseUrl + '/' + slug, isPartOf: { '@type': 'WebSite', name: 'PhotoSize', url: baseUrl } }
  );
}

const sitemapUrls = pageRegistry
  .filter((page) => page.sitemap.include)
  .map((page) => ({
    loc: page.canonical,
    priority: (page.sitemap.priority ?? 0.5).toFixed(1),
  }));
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

console.log('SEO route prerender complete: homepage, blog index, ' + tools.length + ' tools, ' + posts.length + ' full articles and ' + pages.length + ' static pages. Sitemap URLs: ' + sitemapUrls.length + '.');
