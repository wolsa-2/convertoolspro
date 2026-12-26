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

test('360x800 mobile cookie state does not overlap or block Select Image controls', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });

  for (const item of [
    { route: '/tool/image-compressor', buttonName: 'Select Image' },
    { route: '/tool/jpg-to-pdf', buttonName: 'Select Images' },
  ]) {
    await page.goto(item.route);
    const selectButton = page.getByRole('button', { name: item.buttonName, exact: true }).or(
      page.locator('label.photosize-select-image-control', { hasText: item.buttonName })
    );
    await expect(selectButton).toBeVisible();

    const cookieBanner = page.getByRole('heading', { name: 'Cookie Policy' }).locator('xpath=ancestor::div[contains(@class,"fixed")]');
    await expect(cookieBanner).toBeVisible();

    const buttonBox = await selectButton.boundingBox();
    const bannerBox = await cookieBanner.boundingBox();
    expect(buttonBox).not.toBeNull();
    expect(bannerBox).not.toBeNull();
    expect(buttonBox.y + buttonBox.height).toBeLessThanOrEqual(bannerBox.y);

    const fileChooserPromise = page.waitForEvent('filechooser');
    await selectButton.click();
    await fileChooserPromise;
  }
});
