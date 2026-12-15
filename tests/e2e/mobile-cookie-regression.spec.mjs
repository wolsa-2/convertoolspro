import { expect, test } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  screen: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test('390x844 mobile cookie state does not obstruct Select Image on the compressor', async ({ page }) => {
  await page.goto('/tool/image-compressor');

  const selectImage = page.getByRole('button', { name: 'Select Image', exact: true });
  await expect(selectImage).toBeVisible();

  const fileChooserPromise = page.waitForEvent('filechooser');
  await selectImage.click();
  const fileChooser = await fileChooserPromise;
  expect(fileChooser.isMultiple()).toBe(false);

  const viewport = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
  }));
  expect(viewport.width).toBe(390);
  expect(viewport.height).toBe(844);
  expect(viewport.documentWidth).toBeLessThanOrEqual(viewport.width + 1);
  expect(viewport.bodyWidth).toBeLessThanOrEqual(viewport.width + 1);
});
