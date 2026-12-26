import { test } from '@playwright/test';

test('capture the browser LCP candidate for a live blog guide', async ({ page }) => {
  await page.addInitScript(() => {
    window.__photosizeLcpEntries = [];
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const element = entry.element;
          window.__photosizeLcpEntries.push({
            startTime: Math.round(entry.startTime),
            tagName: element?.tagName ?? null,
            id: element?.id ?? null,
            className: typeof element?.className === 'string' ? element.className : null,
            text: element?.textContent?.trim().slice(0, 120) ?? null,
            imageSrc: element instanceof HTMLImageElement ? element.currentSrc : null,
            html: element?.outerHTML?.slice(0, 400) ?? null,
          });
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (error) {
      window.__photosizeLcpObserverError = String(error);
    }
  });

  await page.goto('/blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide/', { waitUntil: 'load' });
  await page.waitForTimeout(3500);

  const diagnostic = await page.evaluate(() => ({
    candidates: window.__photosizeLcpEntries ?? [],
    observerError: window.__photosizeLcpObserverError ?? null,
  }));

  console.log('LCP_DIAGNOSTIC ' + JSON.stringify(diagnostic));
});
