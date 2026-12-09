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
