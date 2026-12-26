import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.setTimeout(150_000);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'rejected'));
});

async function createDetailedJpeg(page, width = 2400, height = 1600) {
  const dataUrl = await page.evaluate(({ width, height }) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable');

    const image = context.createImageData(width, height);
    let seed = 0x12345678;
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      image.data[i] = seed & 255;
      image.data[i + 1] = (seed >>> 8) & 255;
      image.data[i + 2] = (seed >>> 16) & 255;
      image.data[i + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.96);
  }, { width, height });

  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

async function inspectDownloadedImage(page, download) {
  const filePath = await download.path();
  expect(filePath, 'download should be available for byte-level inspection').not.toBeNull();
  const bytes = await readFile(filePath);
  const base64 = bytes.toString('base64');
  const mime = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    ? 'image/jpeg'
    : bytes.subarray(0, 4).toString() === 'RIFF'
      ? 'image/webp'
      : bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
        ? 'image/png'
        : 'application/octet-stream';
  const dimensions = await page.evaluate(async ({ encoded, mimeType }) => {
    const image = new Image();
    image.src = 'data:' + mimeType + ';base64,' + encoded;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  }, { encoded: base64, mimeType: mime });

  return { bytes: bytes.length, dimensions, header: [...bytes.subarray(0, 12)] };
}

async function runTargetSizeCase(page, { format, target, unit, filename }) {
  await page.goto('/tool/image-compressor');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'qa-detailed-source.jpg',
    mimeType: 'image/jpeg',
    buffer: await createDetailedJpeg(page),
  });
  await expect(page.getByText('1 image selected')).toBeVisible();

  await page.getByLabel('Output format').selectOption(format);
  const targetLabel = page.locator('label').filter({ hasText: 'Target File Size' }).last();
  await targetLabel.locator('input[type="number"]').fill(String(target));
  await page.getByLabel('Target file size unit').selectOption(unit);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Compress image' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(filename);

  const result = await inspectDownloadedImage(page, download);
  const status = await page.getByRole('status').innerText().catch(() => 'status not found');
  const targetBytes = target * (unit === 'MB' ? 1024 * 1024 : 1024);
  const tolerance = Math.max(1, Math.floor(targetBytes * 0.01));
  const diagnostic = `actual=${result.bytes}B; dimensions=${result.dimensions.width}x${result.dimensions.height}; UI status="${status}"`;

  expect(result.bytes, `actual output bytes should be within ±1% of target; ${diagnostic}`).toBeGreaterThanOrEqual(targetBytes - tolerance);
  expect(result.bytes, `actual output bytes should be within ±1% of target; ${diagnostic}`).toBeLessThanOrEqual(targetBytes + tolerance);
  expect(result.dimensions.width).toBeGreaterThan(0);
  expect(result.dimensions.height).toBeGreaterThan(0);
}

test('JPEG compressor reaches a 100KB target within ±1%', async ({ page }) => {
  await runTargetSizeCase(page, {
    format: 'image/jpeg',
    target: 100,
    unit: 'KB',
    filename: 'qa-detailed-source-compressed.jpg',
  });
});

test('WebP compressor reaches a 100KB target within ±1%', async ({ page }) => {
  await runTargetSizeCase(page, {
    format: 'image/webp',
    target: 100,
    unit: 'KB',
    filename: 'qa-detailed-source-compressed.webp',
  });
});

test('JPEG compressor reaches a 1MB target within ±1%', async ({ page }) => {
  await runTargetSizeCase(page, {
    format: 'image/jpeg',
    target: 1,
    unit: 'MB',
    filename: 'qa-detailed-source-compressed.jpg',
  });
});

test('JPEG compressor reaches a 2MB target within ±1%', async ({ page }) => {
  await runTargetSizeCase(page, {
    format: 'image/jpeg',
    target: 2,
    unit: 'MB',
    filename: 'qa-detailed-source-compressed.jpg',
  });
});

test('image resizer exports exactly 600px width with preserved 3:2 aspect ratio', async ({ page }) => {
  await page.goto('/tool/image-resizer');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'qa-resize-source.jpg',
    mimeType: 'image/jpeg',
    buffer: await createDetailedJpeg(page, 1600, 1200),
  });
  await expect(page.getByText('1 image selected')).toBeVisible();

  const widthInput = page.locator('label').filter({ hasText: /^Width/ }).locator('input[type="number"]');
  await widthInput.fill('600');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Resize image' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('qa-resize-source-resized.jpg');

  const result = await inspectDownloadedImage(page, download);
  expect(result.dimensions).toEqual({ width: 600, height: 450 });
});

test('cropper preserves aspect ratio on handle keyboard resize and ignores accidental single click outside', async ({ page }) => {
  await page.goto('/tool/image-cropper');
  const pngBuffer = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1000; c.height = 500;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 0, 1000, 500);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: 'crop-ratio.png',
    mimeType: 'image/png',
    buffer: Buffer.from(pngBuffer, 'base64'),
  });
  await expect(page.getByText('1 image selected')).toBeVisible();

  const widthInput = page.locator('label').filter({ hasText: /^Width/ }).locator('input[type="number"]');
  const heightInput = page.locator('label').filter({ hasText: /^Height/ }).locator('input[type="number"]');
  expect(await widthInput.inputValue()).toBe('800');
  expect(await heightInput.inputValue()).toBe('400');

  // Keyboard resize on East handle with Aspect ratio: Preserve must keep 2:1 proportions.
  await page.locator('[data-crop-handle="e"]').focus();
  await page.keyboard.press('Shift+ArrowLeft');
  expect(await widthInput.inputValue()).toBe('750');
  expect(await heightInput.inputValue()).toBe('375');

  // Single click outside selection must not collapse crop to 1x1 px.
  const preview = page.locator('[data-crop-handle="e"]').locator('xpath=ancestor::div[contains(@class,"touch-none")]');
  const box = await preview.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box.x + box.width * 0.02, box.y + box.height * 0.02);
  expect(await widthInput.inputValue()).toBe('750');
  expect(await heightInput.inputValue()).toBe('375');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Crop image' }).click();
  const download = await downloadPromise;
  const result = await inspectDownloadedImage(page, download);
  expect(result.dimensions).toEqual({ width: 750, height: 375 });
});

test('navigating between image tools resets uploaded files and dimensions', async ({ page }) => {
  await page.goto('/tool/image-resizer');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'reset-check.jpg',
    mimeType: 'image/jpeg',
    buffer: await createDetailedJpeg(page, 400, 300),
  });
  await expect(page.getByText('1 image selected')).toBeVisible();
  await page.locator('a[href="/tool/image-cropper"]').first().click();
  await expect(page.getByRole('heading', { name: 'Crop Image', exact: true })).toBeVisible();
  await expect(page.getByText('1 image selected')).toHaveCount(0);
});

test('small noisy JPEG upscales safely to reach a 2MB target within ±1%', async ({ page }) => {
  await page.goto('/tool/image-compressor');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'tiny-noisy.jpg',
    mimeType: 'image/jpeg',
    buffer: await createDetailedJpeg(page, 320, 240),
  });
  await expect(page.getByText('1 image selected')).toBeVisible();
  await page.getByLabel('Output format').selectOption('image/jpeg');
  const targetLabel = page.locator('label').filter({ hasText: 'Target File Size' }).last();
  await targetLabel.locator('input[type="number"]').fill('2');
  await page.getByLabel('Target file size unit').selectOption('MB');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Compress image' }).click();
  const download = await downloadPromise;
  const result = await inspectDownloadedImage(page, download);
  const targetBytes = 2 * 1024 * 1024;
  const tolerance = Math.floor(targetBytes * 0.01);
  expect(result.bytes).toBeGreaterThanOrEqual(targetBytes - tolerance);
  expect(result.bytes).toBeLessThanOrEqual(targetBytes + tolerance);
  await expect(page.getByRole('status')).toContainText('target reached');
});

test('bulk image resizer isolates corrupt files and packs remaining valid images', async ({ page }) => {
  await page.goto('/tool/bulk-image-resizer');
  await page.locator('input[type="file"]').setInputFiles([
    { name: 'valid.jpg', mimeType: 'image/jpeg', buffer: await createDetailedJpeg(page, 400, 300) },
    { name: 'corrupt.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not-a-valid-jpeg') },
  ]);
  await expect(page.getByText('1 image selected')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Resize images' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('photosize-resized-images.zip');
  await expect(page.getByRole('status')).toContainText('corrupt.jpg');
});

test('bulk image resizer preserves each file format in mixed batches when format override is not chosen', async ({ page }) => {
  await page.goto('/tool/bulk-image-resizer');
  const pngBuffer = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, 160, 120);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await page.locator('input[type="file"]').setInputFiles([
    { name: 'first.jpg', mimeType: 'image/jpeg', buffer: await createDetailedJpeg(page, 200, 150) },
    { name: 'second.png', mimeType: '', buffer: Buffer.from(pngBuffer) },
  ]);
  await expect(page.getByText('2 images selected')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Resize images' }).click();
  const download = await downloadPromise;
  const zipBytes = await readFile(await download.path());
  const zipText = zipBytes.toString('latin1');
  expect(zipText).toContain('first-resized.jpg');
  expect(zipText).toContain('second-resized.png');
});
