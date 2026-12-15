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
