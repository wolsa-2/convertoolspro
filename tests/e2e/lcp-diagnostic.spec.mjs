import { test } from '@playwright/test';

test('capture the browser LCP candidate for the password guide', async ({ page }) => {
  await page.goto('/blog/how-to-create-a-strong-random-password/', { waitUntil: 'load' });
  await page.waitForTimeout(3500);

  const candidates = await page.evaluate(() =>
    performance.getEntriesByType('largest-contentful-paint').map((entry) => {
      const element = entry.element;
      return {
        startTime: Math.round(entry.startTime),
        tagName: element?.tagName ?? null,
        id: element?.id ?? null,
        className: typeof element?.className === 'string' ? element.className : null,
        text: element?.textContent?.trim().slice(0, 120) ?? null,
        imageSrc: element instanceof HTMLImageElement ? element.currentSrc : null,
        html: element?.outerHTML?.slice(0, 400) ?? null,
      };
    })
  );

  console.log('LCP_DIAGNOSTIC ' + JSON.stringify(candidates));
});
