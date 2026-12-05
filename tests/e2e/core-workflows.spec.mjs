import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('cookie-consent')) {
      localStorage.setItem('cookie-consent', 'rejected');
    }
  });
});

async function createImageBuffer(page, type) {
  const dataUrl = await page.evaluate((mimeType) => {
    const canvas = document.createElement('canvas');
    canvas.width = 8;
    canvas.height = 8;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable');
    context.fillStyle = '#2563eb';
    context.fillRect(0, 0, 8, 8);
    return canvas.toDataURL(mimeType);
  }, type);

  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

async function createPdfBuffer(pageLabel) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([300, 300]);
  page.drawText(pageLabel, { x: 30, y: 250 });
  return Buffer.from(await pdf.save());
}

test('image compressor processes a PNG and downloads WebP output', async ({ page }) => {
  await page.goto('/tool/image-compressor');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'smoke-image.png',
    mimeType: 'image/png',
    buffer: await createImageBuffer(page, 'image/png'),
  });

  await expect(page.getByText('1 image selected')).toBeVisible();
  await page.getByLabel('Output format').selectOption('image/webp');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Compress image' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('smoke-image-compressed.webp');
});

test('JPG upload converts to a downloadable PDF', async ({ page }) => {
  await page.goto('/tool/jpg-to-pdf');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'smoke-image.jpg',
    mimeType: 'image/jpeg',
    buffer: await createImageBuffer(page, 'image/jpeg'),
  });

  await expect(page.getByText('Selected Images (1)')).toBeVisible();
  await expect(page.getByText('8 × 8 px')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Convert to PDF', exact: true }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('converted-images.pdf');
  const filePath = await download.path();
  expect(filePath).not.toBeNull();
  const pdfBytes = await readFile(filePath);
  expect(pdfBytes.subarray(0, 5).toString()).toBe('%PDF-');
});


test('Image to PDF retains dimensions after releasing ImageBitmap and enforces cumulative batch pixels', async ({ page }) => {
  await page.addInitScript(() => {
    // Model the browser ImageBitmap contract: close() detaches the bitmap and zeroes dimensions.
    window.createImageBitmap = async () => {
      let width = 6000;
      let height = 6000;
      return {
        get width() { return width; },
        get height() { return height; },
        close() { width = 0; height = 0; },
      };
    };
  });

  await page.goto('/tool/jpg-to-pdf');
  const image = await createImageBuffer(page, 'image/jpeg');
  const input = page.locator('input[type="file"]');

  await input.setInputFiles({ name: 'first-batch.jpg', mimeType: 'image/jpeg', buffer: image });
  await expect(page.getByText('Selected Images (1)')).toBeVisible();
  await expect(page.getByText('6,000 × 6,000 px')).toBeVisible();

  await input.setInputFiles({ name: 'second-batch.jpg', mimeType: 'image/jpeg', buffer: image });
  await expect(page.getByRole('status')).toContainText('60-megapixel total processing limit');
  await expect(page.getByText('Selected Images (1)')).toBeVisible();
});

test('bulk image resizer accepts multiple files and creates resized downloads', async ({ page }) => {
  await page.goto('/tool/bulk-image-resizer');
  const image = await createImageBuffer(page, 'image/png');
  await page.locator('input[type="file"]').setInputFiles([
    { name: 'first.png', mimeType: 'image/png', buffer: image },
    { name: 'second.png', mimeType: 'image/png', buffer: image },
  ]);
  await expect(page.getByText('2 images selected')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Resize images' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('photosize-resized-images.zip');
  const filePath = await download.path();
  expect(filePath).not.toBeNull();
  const zipBytes = await readFile(filePath);
  expect(zipBytes.subarray(0, 2).toString()).toBe('PK');
  expect(zipBytes.length).toBeGreaterThan(100);
});

test('image converter exports a WebP image', async ({ page }) => {
  await page.goto('/tool/image-converter');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'convert-me.png',
    mimeType: 'image/png',
    buffer: await createImageBuffer(page, 'image/png'),
  });
  await expect(page.getByText('1 image selected')).toBeVisible();
  await page.getByLabel('Output format').selectOption('image/webp');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Convert image' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('convert-me-converted.webp');
});

test('image resizer and cropper create downloadable PNG outputs', async ({ page }) => {
  const buffer = await createImageBuffer(page, 'image/png');
  for (const item of [
    { route: '/tool/image-resizer', button: 'Resize image', name: 'resize-me-resized.png', format: 'image/png' },
    { route: '/tool/image-cropper', button: 'Crop image', name: 'crop-me-cropped.png' },
  ]) {
    await page.goto(item.route);
    await page.locator('input[type="file"]').setInputFiles({
      name: item.button === 'Crop image' ? 'crop-me.png' : 'resize-me.png',
      mimeType: 'image/png',
      buffer,
    });
    await expect(page.getByText('1 image selected')).toBeVisible();
    if (item.format) await page.locator('select').nth(1).selectOption(item.format);
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: item.button }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(item.name);
  }
});

test('blog article prerender emits its hero image and preload in the built HTML', async () => {
  const articlePath = path.join(process.cwd(), 'dist', 'blog', 'how-to-convert-jpg-to-pdf-a-step-by-step-guide', 'index.html');
  const html = await readFile(articlePath, 'utf8');

  expect(html).toContain('<title>JPG to PDF: Step-by-Step Guide for Photos | PhotoSize</title>');
  expect(html).toMatch(/<link rel="preload" as="image" href="\/blog\/jpg-to-pdf-guide\.svg"[^>]*fetchpriority="high"\s*\/?\s*>/i);
  expect(html).toMatch(/<img[^>]*src="\/blog\/jpg-to-pdf-guide\.svg"[^>]*>/i);
  expect(html).toContain('data-seo-prerender="true"');
});


test('blog routes preload the lazy Blog module without adding it to non-blog routes', async () => {
  const manifest = JSON.parse(await readFile(path.join(process.cwd(), 'dist', '.vite', 'manifest.json'), 'utf8'));
  const blogKey = Object.keys(manifest).find((key) => key.endsWith('/components/Blog.tsx'));
  expect(blogKey).toBeTruthy();
  const blogFile = '/' + manifest[blogKey].file;
  const articlePath = path.join(process.cwd(), 'dist', 'blog', 'how-to-convert-jpg-to-pdf-a-step-by-step-guide', 'index.html');
  const articleHtml = await readFile(articlePath, 'utf8');
  expect(articleHtml).toContain('<link rel="modulepreload" href="' + blogFile + '" />');

  const homeHtml = await readFile(path.join(process.cwd(), 'dist', 'index.html'), 'utf8');
  expect(homeHtml).not.toContain('<link rel="modulepreload" href="' + blogFile + '" />');
});

test('prerendered article remains visible while the lazy Blog module loads', async ({ page }) => {
  const manifest = JSON.parse(await readFile(path.join(process.cwd(), 'dist', '.vite', 'manifest.json'), 'utf8'));
  const blogKey = Object.keys(manifest).find((key) => key.endsWith('/components/Blog.tsx'));
  expect(blogKey).toBeTruthy();
  const blogFile = '/' + manifest[blogKey].file;

  await page.route('**' + blogFile, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });

  await page.goto('/blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide/', { waitUntil: 'commit' });
  await expect(page.locator('[data-seo-prerender="true"] h1')).toContainText('How to Convert JPG to PDF: A Step-by-Step Guide');
  await expect(page.locator('[data-seo-prerender="true"]')).toBeVisible();

  await expect(page.locator('[data-seo-prerender="true"]')).toHaveCount(0);
  await expect(page.locator('#app-root h1')).toContainText('How to Convert JPG to PDF: A Step-by-Step Guide');
});

test('direct article navigation requests its hero image from the prerendered document', async ({ page }) => {
  const heroUrl = new URL('/blog/jpg-to-pdf-guide.svg', 'http://127.0.0.1:4173').href;
  const heroRequestPromise = page.waitForRequest((request) =>
    request.url() === heroUrl && request.resourceType() === 'image'
  );
  const articleResponse = await page.goto('/blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide/', {
    waitUntil: 'domcontentloaded',
  });

  expect(articleResponse).not.toBeNull();
  expect(articleResponse.ok()).toBeTruthy();
  const documentHtml = await articleResponse.text();
  expect(documentHtml).toMatch(/<link rel="preload" as="image" href="\/blog\/jpg-to-pdf-guide\.svg"[^>]*fetchpriority="high"\s*\/?\s*>/i);
  expect(documentHtml).toContain('data-seo-prerender="true"');

  const heroRequest = await heroRequestPromise;
  const heroResponse = await heroRequest.response();
  expect(heroResponse).not.toBeNull();
  expect(heroResponse.ok()).toBeTruthy();

  await expect(page.locator('h1')).toContainText('How to Convert JPG to PDF: A Step-by-Step Guide');
  const resourceTiming = await page.evaluate((url) => {
    const entry = performance.getEntriesByName(url, 'resource').at(-1);
    return entry ? {
      initiatorType: entry.initiatorType,
      startTime: entry.startTime,
      responseEnd: entry.responseEnd,
    } : null;
  }, heroUrl);

  expect(resourceTiming).not.toBeNull();
  expect(resourceTiming.responseEnd).toBeGreaterThan(resourceTiming.startTime);
});


test('all prerendered blog articles preload their matching hero image', async () => {
  const blogRoot = path.join(process.cwd(), 'dist', 'blog');
  const entries = await readdir(blogRoot, { withFileTypes: true });
  const articleDirectories = entries.filter((entry) => entry.isDirectory());

  expect(articleDirectories).toHaveLength(4);

  for (const directory of articleDirectories) {
    const htmlPath = path.join(blogRoot, directory.name, 'index.html');
    const html = await readFile(htmlPath, 'utf8');
    const preloadTags = [...html.matchAll(/<link[^>]*rel="preload"[^>]*>/gi)].map((match) => match[0]);
    const heroTags = [...html.matchAll(/<img[^>]*>/gi)].map((match) => match[0]);
    const normalizedImagePath = (value) => new URL(value, 'https://photosize.vercel.app').pathname;
    const heroTag = heroTags.find((tag) => {
      const source = tag.match(/src="([^"]+)"/)?.[1];
      return source && preloadTags.some((preload) => {
        if (!/\bas="image"/i.test(preload)) return false;
        const href = preload.match(/href="([^"]+)"/)?.[1];
        return href && normalizedImagePath(href) === normalizedImagePath(source);
      });
    });
    const preloadTag = preloadTags.find((preload) => {
      if (!/\bas="image"/i.test(preload)) return false;
      const href = preload.match(/href="([^"]+)"/)?.[1];
      const source = heroTag?.match(/src="([^"]+)"/)?.[1];
      return href && source && normalizedImagePath(href) === normalizedImagePath(source);
    });

    expect(preloadTag, directory.name + ' should preload its hero image').toBeTruthy();
    expect(preloadTag).toContain('as="image"');
    expect(preloadTag).toContain('fetchpriority="high"');
    expect(heroTag, directory.name + ' should include the preloaded hero image').toBeTruthy();
    expect(heroTag).toMatch(/width="[0-9]+"/);
    expect(heroTag).toMatch(/height="[0-9]+"/);
    expect(heroTag).toContain('fetchpriority="high"');
  }
});

test('prerendered routes keep canonical, hreflang, Open Graph URL and image preloads route-specific', async () => {
  const root = path.join(process.cwd(), 'dist');
  const cases = [
    { file: 'tool/jpg-to-pdf/index.html', route: '/tool/jpg-to-pdf' },
    { file: 'blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide/index.html', route: '/blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide' },
    { file: 'privacy-policy/index.html', route: '/privacy-policy' },
  ];

  for (const item of cases) {
    const html = await readFile(path.join(root, item.file), 'utf8');
    const expectedUrl = 'https://photosize.vercel.app' + item.route;
    expect(html).toContain('<link rel="canonical" href="' + expectedUrl + '" />');
    expect(html).toContain('<link rel="alternate" hreflang="x-default" href="' + expectedUrl + '" />');
    expect(html).toContain('<meta property="og:url" content="' + expectedUrl + '" />');
    expect(html).toContain('<meta property="og:image:width" content="1277" />');
    expect(html).toContain('<meta property="og:image:height" content="630" />');

    if (item.route !== '/blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide') {
      expect(html).not.toContain('href="/photosize-brand-hero.svg"');
    }
  }

  const homeHtml = await readFile(path.join(root, 'index.html'), 'utf8');
  expect(homeHtml).toContain('<h1 class="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">The Right Size. Every Time.</h1>');
  expect(homeHtml).not.toContain('href="/photosize-brand-hero.svg"');
  expect(homeHtml).toContain('<meta property="og:image:width" content="1277" />');
  expect(homeHtml).toContain('<meta property="og:image:height" content="630" />');

  const socialImages = [
    'photosize-home.png',
    'image-compressor.png',
    'image-resizer.png',
    'image-cropper.png',
    'image-converter.png',
    'bulk-image-resizer.png',
    'jpg-to-pdf.png',
  ];
  for (const filename of socialImages) {
    const png = await readFile(path.join(root, 'og', filename));
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16), filename + ' width').toBe(1277);
    expect(png.readUInt32BE(20), filename + ' height').toBe(630);
  }
});


test('legal pages load their content through the lazy route chunk', async ({ page }) => {
  const cases = [
    { route: '/privacy', heading: 'Privacy Policy' },
    { route: '/terms', heading: 'Terms of Service' },
    { route: '/disclaimer', heading: 'Disclaimer' },
  ];

  for (const item of cases) {
    await page.goto(item.route);
    await expect(page.locator('main h1').first()).toHaveText(item.heading);
  }
});

test('About and Contact pages load through the lazy info-page chunk', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('main h1').first()).toContainText('A little less digital clutter.');
  await page.getByRole('button', { name: 'Get in touch' }).click();
  await expect(page).toHaveURL(url => url.pathname.endsWith('/contact'));
  await expect(page.locator('main h1').first()).toContainText('experience better.');

  await page.goto('/contact');
  await expect(page.locator('main h1').first()).toContainText('experience better.');
  await expect(page.locator('a[href^="mailto:"]').first()).toHaveAttribute('href', 'mailto:b605649@gmail.com');
});


test('rejecting optional cookies keeps GA4 and Google Ads tags unloaded', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Cookie Policy' })).toHaveCount(0);
  await expect(page.locator('#photosize-gtag-loader')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('cookie-consent'))).toBe('rejected');

  await page.getByRole('button', { name: 'Cookie Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Cookie Policy' })).toBeVisible();
  await page.getByRole('button', { name: 'Reject Optional' }).click();

  await expect.poll(() => page.evaluate(() => localStorage.getItem('cookie-consent'))).toBe('rejected');
  await expect(page.locator('#photosize-gtag-loader')).toHaveCount(0);
  await expect(page.locator('script[src*="googletagmanager.com/gtag/js"]')).toHaveCount(0);
});

test('accepting optional cookies loads the configured GA4 and Google Ads destinations', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/gtag/js**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* consent test stub */' })
  );

  await page.goto('/');
  await page.getByRole('button', { name: 'Cookie Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Cookie Policy' })).toBeVisible();
  await page.getByRole('button', { name: 'Accept All' }).click();

  await expect.poll(() => page.evaluate(() => localStorage.getItem('cookie-consent'))).toBe('accepted');
  await expect(page.locator('#photosize-gtag-loader')).toHaveAttribute(
    'src',
    'https://www.googletagmanager.com/gtag/js?id=G-E5M3FZVL7Q'
  );
  await expect.poll(() => page.evaluate(() => JSON.stringify(window.dataLayer || []))).toContain('G-E5M3FZVL7Q');
  await expect.poll(() => page.evaluate(() => JSON.stringify(window.dataLayer || []))).toContain('AW-16905142948');
});

test('a visitor can withdraw previously accepted optional consent from Cookie Settings', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/gtag/js**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* consent test stub */' })
  );

  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('cookie-consent', 'accepted'));
  await page.reload();
  await expect(page.locator('#photosize-gtag-loader')).toHaveCount(1);
  await page.getByRole('button', { name: 'Cookie Settings' }).click();
  await page.getByRole('button', { name: 'Reject Optional' }).click();

  await expect.poll(() => page.evaluate(() => localStorage.getItem('cookie-consent'))).toBe('rejected');
  await expect(page.locator('#photosize-gtag-loader')).toHaveCount(0);
  await expect(page.locator('script[src*="googletagmanager.com/gtag/js"]')).toHaveCount(0);
});


test('homepage and tool pages emit valid WebApplication and FAQPage structured data', async () => {
  const routes = [
    '/tool/image-compressor',
    '/tool/image-resizer',
    '/tool/image-cropper',
    '/tool/image-converter',
    '/tool/bulk-image-resizer',
    '/tool/jpg-to-pdf',
  ];
  const homeHtml = await readFile(path.join(process.cwd(), 'dist', 'index.html'), 'utf8');
  const homeSchemaMatch = homeHtml.match(/<script id="photosize-static-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  expect(homeSchemaMatch).toBeTruthy();
  const homeSchema = JSON.parse(homeSchemaMatch[1]);
  expect(homeSchema['@graph'].some((item) => item['@type'] === 'WebApplication')).toBe(true);
  const homeFaq = homeSchema['@graph'].find((item) => item['@type'] === 'FAQPage');
  expect(homeFaq).toBeTruthy();
  expect(homeFaq.mainEntity).toHaveLength(3);

  for (const route of routes) {
    const html = await readFile(path.join(process.cwd(), 'dist', route.slice(1), 'index.html'), 'utf8');
    const schemaMatch = html.match(/<script id="photosize-static-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    expect(schemaMatch, 'Missing JSON-LD on ' + route).toBeTruthy();
    const schema = JSON.parse(schemaMatch[1]);
    const graph = schema['@graph'];
    expect(graph.some((item) => item['@type'] === 'WebApplication'), 'Missing WebApplication on ' + route).toBe(true);
    const faq = graph.find((item) => item['@type'] === 'FAQPage');
    expect(faq, 'Missing FAQPage on ' + route).toBeTruthy();
    expect(faq.mainEntity).toHaveLength(5);
    expect(html).toContain('Frequently asked questions');
  }
});
