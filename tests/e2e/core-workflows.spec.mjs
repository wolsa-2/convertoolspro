import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('cookie-consent', 'rejected');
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

test('image upload converts a PNG into a Base64 data URL', async ({ page }) => {
  await page.goto('/tool/image-to-base64');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'smoke-image.png',
    mimeType: 'image/png',
    buffer: await createImageBuffer(page, 'image/png'),
  });

  await expect(page.getByText('smoke-image.png')).toBeVisible();
  await expect(page.locator('textarea[readonly]')).toHaveValue(/^data:image\/png;base64,/);
});

test('JPG upload converts to a downloadable PDF', async ({ page }) => {
  await page.goto('/tool/jpg-to-pdf');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'smoke-image.jpg',
    mimeType: 'image/jpeg',
    buffer: await createImageBuffer(page, 'image/jpeg'),
  });

  await expect(page.getByText('Selected Images (1)')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Convert to PDF' }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('converted-images.pdf');
  const filePath = await download.path();
  expect(filePath).not.toBeNull();
  const pdfBytes = await readFile(filePath);
  expect(pdfBytes.subarray(0, 5).toString()).toBe('%PDF-');
});

test('two PDFs merge into a valid two-page PDF', async ({ page }) => {
  await page.goto('/tool/merge-pdf');
  await page.locator('input[type="file"]').first().setInputFiles([
    { name: 'first.pdf', mimeType: 'application/pdf', buffer: await createPdfBuffer('First page') },
    { name: 'second.pdf', mimeType: 'application/pdf', buffer: await createPdfBuffer('Second page') },
  ]);

  await expect(page.getByText('first.pdf')).toBeVisible();
  await expect(page.getByText('second.pdf')).toBeVisible();
  await page.getByRole('button', { name: 'Process Now' }).click();
  await expect(page.getByText('Successfully Processed!')).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download Result' }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('merged_photosize.pdf');
  const filePath = await download.path();
  expect(filePath).not.toBeNull();
  const bytes = await readFile(filePath);
  const merged = await PDFDocument.load(bytes);
  expect(merged.getPageCount()).toBe(2);
});

test('QR code exports a PNG download', async ({ page }) => {
  await page.goto('/tool/qr-generator');
  await page.getByLabel('QR code URL or text').fill('https://example.com/photosize-smoke');
  const qrCode = page.locator('div.aspect-square > svg');
  await expect(qrCode).toHaveCount(1);
  await expect(qrCode).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('photosize-qr.png');
  const filePath = await download.path();
  expect(filePath).not.toBeNull();
  const pngBytes = await readFile(filePath);
  expect(pngBytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
});

test('blog article prerender emits its hero image and preload in the built HTML', async () => {
  const articlePath = path.join(process.cwd(), 'dist', 'blog', 'how-to-create-a-strong-random-password', 'index.html');
  const html = await readFile(articlePath, 'utf8');

  expect(html).toContain('<title>How to Create a Strong Random Password | PhotoSize Journal</title>');
  expect(html).toMatch(/<link rel="preload" as="image" href="\/blog\/strong-password-generator\.jpg"[^>]*fetchpriority="high"\s*\/?\s*>/i);
  expect(html).toMatch(/<img[^>]*src="\/blog\/strong-password-generator\.jpg"[^>]*>/i);
  expect(html).toContain('data-seo-prerender="true"');
});


test('blog routes preload the lazy Blog module without adding it to non-blog routes', async () => {
  const manifest = JSON.parse(await readFile(path.join(process.cwd(), 'dist', '.vite', 'manifest.json'), 'utf8'));
  const blogKey = Object.keys(manifest).find((key) => key.endsWith('/components/Blog.tsx'));
  expect(blogKey).toBeTruthy();
  const blogFile = '/' + manifest[blogKey].file;
  const articlePath = path.join(process.cwd(), 'dist', 'blog', 'how-to-create-a-strong-random-password', 'index.html');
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

  await page.goto('/blog/how-to-create-a-strong-random-password/', { waitUntil: 'commit' });
  await expect(page.locator('[data-seo-prerender="true"] h1')).toContainText('How to Create a Strong Random Password');
  await expect(page.locator('[data-seo-prerender="true"]')).toBeVisible();

  await expect(page.locator('[data-seo-prerender="true"]')).toHaveCount(0);
  await expect(page.locator('#app-root h1')).toContainText('How to Create a Strong Random Password');
});

test('direct article navigation requests its hero image from the prerendered document', async ({ page }) => {
  const heroUrl = new URL('/blog/strong-password-generator.jpg', 'http://127.0.0.1:4173').href;
  const heroRequestPromise = page.waitForRequest((request) =>
    request.url() === heroUrl && request.resourceType() === 'image'
  );
  const articleResponse = await page.goto('/blog/how-to-create-a-strong-random-password/', {
    waitUntil: 'domcontentloaded',
  });

  expect(articleResponse).not.toBeNull();
  expect(articleResponse.ok()).toBeTruthy();
  const documentHtml = await articleResponse.text();
  expect(documentHtml).toMatch(/<link rel="preload" as="image" href="\/blog\/strong-password-generator\.jpg"[^>]*fetchpriority="high"\s*\/?\s*>/i);
  expect(documentHtml).toContain('data-seo-prerender="true"');

  const heroRequest = await heroRequestPromise;
  const heroResponse = await heroRequest.response();
  expect(heroResponse).not.toBeNull();
  expect(heroResponse.ok()).toBeTruthy();

  await expect(page.locator('h1')).toContainText('How to Create a Strong Random Password');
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

  expect(articleDirectories).toHaveLength(10);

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

test('prerendered routes keep canonical, hreflang, Twitter URL and image preloads route-specific', async () => {
  const root = path.join(process.cwd(), 'dist');
  const cases = [
    { file: 'tool/jpg-to-pdf/index.html', route: '/tool/jpg-to-pdf' },
    { file: 'blog/how-to-create-a-strong-random-password/index.html', route: '/blog/how-to-create-a-strong-random-password' },
    { file: 'privacy/index.html', route: '/privacy' },
  ];

  for (const item of cases) {
    const html = await readFile(path.join(root, item.file), 'utf8');
    const expectedUrl = 'https://photosize.vercel.app' + item.route;
    expect(html).toContain('<link rel="canonical" href="' + expectedUrl + '" />');
    expect(html).toContain('<link rel="alternate" hreflang="x-default" href="' + expectedUrl + '" />');
    expect(html).toContain('<meta property="twitter:url" content="' + expectedUrl + '" />');

    if (item.route !== '/blog/how-to-create-a-strong-random-password') {
      expect(html).not.toContain('href="/photosize-brand-hero.svg"');
    }
  }

  const homeHtml = await readFile(path.join(root, 'index.html'), 'utf8');
  expect(homeHtml).toContain('href="/photosize-brand-hero.svg"');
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
