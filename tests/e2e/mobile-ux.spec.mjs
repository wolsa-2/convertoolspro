import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('cookie-consent')) {
      localStorage.setItem('cookie-consent', 'rejected');
    }
  });
});

async function createImageBuffer(page) {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 72;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable');
    context.fillStyle = '#2563eb';
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  });
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

test('mobile homepage and all tool routes fit a 360px viewport without horizontal overflow', async ({ page }) => {
  const routes = [
    '/',
    '/tool/image-compressor',
    '/tool/image-resizer',
    '/tool/image-cropper',
    '/tool/image-converter',
    '/tool/bulk-image-resizer',
    '/tool/jpg-to-pdf',
  ];

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('main h1').first()).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(dimensions.document, route + ' document overflow').toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(dimensions.body, route + ' body overflow').toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});

test('mobile cropper supports touch drag and downloads the cropped image', async ({ page }) => {
  await page.goto('/tool/image-cropper');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'mobile-crop.png',
    mimeType: 'image/png',
    buffer: await createImageBuffer(page),
  });

  await expect(page.getByText('1 image selected')).toBeVisible();
  const cropArea = page.locator('[aria-label^="Selected crop area"]');
  await expect(cropArea).toBeVisible();
  await cropArea.scrollIntoViewIfNeeded();
  const before = await cropArea.evaluate((element) => element.style.left);
  const bounds = await cropArea.boundingBox();
  expect(bounds).not.toBeNull();

  const client = await page.context().newCDPSession(page);
  const x = Math.round(bounds.x + bounds.width / 2);
  const y = Math.round(bounds.y + bounds.height / 2);
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y, id: 1 }],
  });
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: x + 24, y: y + 16, id: 1 }],
  });
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await client.detach();

  await expect.poll(() => cropArea.evaluate((element) => element.style.left)).not.toBe(before);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Crop image' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('mobile-crop-cropped.png');
});

test('mobile homepage tool cards navigate through the lazy-loaded tool shell', async ({ page }) => {
  const tools = [
    ['Image Compressor', '/tool/image-compressor'],
    ['Image Resizer', '/tool/image-resizer'],
    ['Image Cropper', '/tool/image-cropper'],
    ['Image Converter', '/tool/image-converter'],
    ['Bulk Image Resizer', '/tool/bulk-image-resizer'],
    ['Image to PDF', '/tool/jpg-to-pdf'],
  ];

  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  for (const [name, route] of tools) {
    await page.goto('/');
    const toolCard = page.locator(`a[href="${route}"]`).first();
    await expect(toolCard).toBeVisible();
    await toolCard.click();
    await expect(page).toHaveURL(new RegExp(route.replaceAll('/', '\\/') + '$'));
    await expect(page.locator('main h1').first()).toBeVisible();
    await expect(page.locator('main')).not.toContainText('Loading');
  }

  expect(pageErrors, 'JavaScript errors during client-side tool navigation').toEqual([]);
});

test('tool navigation keeps SEO content specific and avoids layout shifts', async ({ page }) => {
  await page.addInitScript(() => {
    window.__photosizeLayoutShifts = [];
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__photosizeLayoutShifts.push({
            value: entry.value,
            hadRecentInput: entry.hadRecentInput,
          });
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch {
      // Unsupported browsers simply skip the optional layout-shift diagnostic.
    }
  });

  const tools = [
    ['Image Compressor', '/tool/image-compressor'],
    ['Image Resizer', '/tool/image-resizer'],
    ['Image Cropper', '/tool/image-cropper'],
    ['Image Converter', '/tool/image-converter'],
    ['Bulk Image Resizer', '/tool/bulk-image-resizer'],
    ['Image to PDF', '/tool/jpg-to-pdf'],
  ];
  const seoContentByRoute = new Map();

  for (const [name, route] of tools) {
    await page.goto('/');
    await page.evaluate(() => { window.__photosizeLayoutShifts = []; });
    await page.locator(`a[href="${route}"]`).first().click();
    await expect(page.locator('main h1').first()).toHaveText(name);

    const seoContent = page.locator('.seo-content');
    await expect.poll(() => seoContent.evaluate((element) => element.textContent?.trim().length ?? 0), {
      message: name + ' SEO article should load for its own route',
      timeout: 10000,
    }).toBeGreaterThan(150);

    const articleText = (await seoContent.innerText()).replace(/\\s+/g, ' ').trim();
    expect(articleText.length, name + ' SEO article should not be empty').toBeGreaterThan(150);
    seoContentByRoute.set(route, articleText);

    await page.waitForTimeout(700);
    const layoutShiftScore = await page.evaluate(() =>
      (window.__photosizeLayoutShifts || [])
        .filter((entry) => !entry.hadRecentInput)
        .reduce((total, entry) => total + entry.value, 0)
    );
    expect(layoutShiftScore, name + ' post-navigation CLS').toBeLessThan(0.1);
  }

  expect(new Set(seoContentByRoute.values()).size, 'Each tool must render its own SEO article').toBe(tools.length);
});
