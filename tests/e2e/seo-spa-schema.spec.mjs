import { expect, test } from '@playwright/test';

const articleRoute = '/blog/photo-and-signature-sizes-for-passport-aadhaar-pan-and-ssc-forms';

async function readSchemas(page) {
  return page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || '{}'))
  );
}

async function expectOneRouteSchema(page, expectedType, expectedUrl) {
  await expect.poll(async () => {
    const schemas = await readSchemas(page);
    if (schemas.length !== 1) return 'schema-count:' + schemas.length;
    const schema = schemas[0];
    const nodes = Array.isArray(schema['@graph']) ? schema['@graph'] : [schema];
    const hasType = nodes.some((node) => node['@type'] === expectedType);
    const routeUrl = schema.mainEntityOfPage || schema.url
      || nodes.find((node) => node['@type'] === 'WebPage')?.url;
    return hasType && routeUrl === expectedUrl ? 'ok' : JSON.stringify({ types: nodes.map((node) => node['@type']), routeUrl });
  }).toBe('ok');
}

async function dispatchRoute(page, route) {
  await page.evaluate((nextRoute) => {
    history.pushState({}, '', nextRoute);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, route);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'rejected'));
});

test('SPA navigation replaces route JSON-LD for home, tools, blog and articles', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-seo-prerender="true"]')).toHaveCount(0);
  await expectOneRouteSchema(page, 'WebSite', 'https://photosize.vercel.app/');

  await dispatchRoute(page, '/tool/image-resizer');
  await expectOneRouteSchema(page, 'WebApplication', 'https://photosize.vercel.app/tool/image-resizer');

  await dispatchRoute(page, '/tool/image-cropper');
  await expectOneRouteSchema(page, 'WebApplication', 'https://photosize.vercel.app/tool/image-cropper');

  await dispatchRoute(page, '/blog');
  await expectOneRouteSchema(page, 'Blog', 'https://photosize.vercel.app/blog');

  await dispatchRoute(page, articleRoute);
  await expectOneRouteSchema(page, 'Article', 'https://photosize.vercel.app' + articleRoute);

  await dispatchRoute(page, '/tool/jpg-to-pdf');
  await expectOneRouteSchema(page, 'WebApplication', 'https://photosize.vercel.app/tool/jpg-to-pdf');

  await page.goBack();
  await expectOneRouteSchema(page, 'Article', 'https://photosize.vercel.app' + articleRoute);

  await page.goBack();
  await expectOneRouteSchema(page, 'Blog', 'https://photosize.vercel.app/blog');

  await page.goForward();
  await expectOneRouteSchema(page, 'Article', 'https://photosize.vercel.app' + articleRoute);

  await page.goForward();
  await expectOneRouteSchema(page, 'WebApplication', 'https://photosize.vercel.app/tool/jpg-to-pdf');
});
