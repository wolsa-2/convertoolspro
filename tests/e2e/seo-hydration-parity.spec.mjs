import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const routes = [
  { path: '/', title: 'Free Online Image Tools for Every Task | PhotoSize', heading: /The Right Size\. Every Time\./ },
  { path: '/blog', title: 'PhotoSize Journal: Image and PDF Guides | PhotoSize', heading: /Make more of your\s*digital workflow\./ },
  { path: '/tool/image-compressor', title: 'Compress Image Online Free in Your Browser | PhotoSize', heading: /^Compress Image$/ },
  { path: '/tool/image-resizer', title: 'Resize Image Online in Pixels, CM and Inches | PhotoSize', heading: /^Resize Image$/ },
  { path: '/tool/image-cropper', title: 'Crop Image Online Free with Manual Selection | PhotoSize', heading: /^Crop Image$/ },
  { path: '/tool/image-converter', title: 'Convert JPG, PNG and WebP Images Online | PhotoSize', heading: /^Convert Image$/ },
  { path: '/tool/bulk-image-resizer', title: 'Bulk Image Resizer Online for Multiple Photos | PhotoSize', heading: /^Bulk Resize Images$/ },
  { path: '/tool/jpg-to-pdf', title: 'Image to PDF Converter Online for JPG Photos | PhotoSize', heading: /^Image to PDF$/ },
  { path: '/blog/how-to-convert-jpg-to-pdf-a-step-by-step-guide', title: 'JPG to PDF: Step-by-Step Guide for Photos | PhotoSize', heading: /^How to Convert JPG to PDF: A Step-by-Step Guide$/ },
  { path: '/blog/how-to-reduce-image-size-without-losing-quality', title: 'Reduce Image File Size While Preserving Detail | PhotoSize', heading: /^How to Reduce Image Size Without Losing Quality$/ },
  { path: '/blog/photo-and-signature-sizes-for-passport-aadhaar-pan-and-ssc-forms', title: 'Passport, Aadhaar, PAN & SSC Photo Rules | PhotoSize', heading: /^Photo and Signature Sizes for Passport, Aadhaar, PAN and SSC Forms$/ },
  { path: '/blog/jpg-vs-png-vs-webp-which-image-format-should-you-use', title: 'JPG vs PNG vs WebP: Image Format Guide | PhotoSize', heading: /^JPG vs PNG vs WebP: Which Image Format Should You Use\?$/ },
  { path: '/about', title: 'About PhotoSize: Our Tools and Approach | PhotoSize', heading: /^A little less digital clutter\. A lot more done\.$/ },
  { path: '/contact', title: 'Contact PhotoSize Support: Help and Feedback | PhotoSize', heading: /^Let’s make your experience better\.$/ },
  { path: '/privacy-policy', title: 'PhotoSize Privacy Policy: Cookies, Data and Advertising', heading: /^Privacy Policy$/ },
  { path: '/terms', title: 'PhotoSize Terms of Service: User Rights and Site Rules', heading: /^Terms of Service$/ },
  { path: '/disclaimer', title: 'PhotoSize Disclaimer: Tool Accuracy, Safety and Use', heading: /^Disclaimer$/ },
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'rejected'));
});

for (const route of routes) {
  test('hydration preserves prerendered SEO state: ' + route.path, async ({ page }) => {
    const response = await page.goto(route.path);
    expect(response?.ok()).toBeTruthy();
    // Vite preview uses SPA fallback for nested routes; read the route-specific prerender artifact directly.
    const prerenderPath = route.path === '/'
      ? path.join(process.cwd(), 'dist', 'index.html')
      : path.join(process.cwd(), 'dist', route.path.slice(1), 'index.html');
    const responseHtml = await readFile(prerenderPath, 'utf8');
    const before = await page.evaluate((html) => {
      const parsed = new DOMParser().parseFromString(html, 'text/html');
      const sourceHeading = parsed.querySelector('[data-seo-prerender="true"] h1');
      const headingText = document.createElement('div');
      headingText.innerHTML = (sourceHeading?.innerHTML || '').replace(/<br\s*\/?>/gi, '');
      const intro = sourceHeading?.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim() || '';
      const schema = parsed.querySelector('script[type="application/ld+json"]')?.textContent || '';
      let schemaType = '';
      try {
        const data = JSON.parse(schema);
        schemaType = data['@type'] || data['@graph']?.[0]?.['@type'] || '';
      } catch {}
      const breadcrumbNav = parsed.querySelector('nav[aria-label="Breadcrumb"]');
      const breadcrumbs = breadcrumbNav ? {
        links: [...breadcrumbNav.querySelectorAll('a')].map((link) => ({
          text: link.textContent?.replace(/\s+/g, ' ').trim() || '',
          href: link.getAttribute('href') || '',
        })),
        current: breadcrumbNav.querySelector('[aria-current="page"]')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      } : null;
      return {
        title: parsed.title,
        heading: headingText.textContent?.replace(/\s+/g, ' ').trim() || '',
        intro,
        breadcrumbs,
        seoText: parsed.querySelector('.seo-content')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        articleText: parsed.querySelector('.ps-blog-content')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        canonical: parsed.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
        description: parsed.querySelector('meta[name="description"]')?.getAttribute('content') || '',
        ogTitle: parsed.querySelector('meta[property="og:title"]')?.getAttribute('content') || '',
        ogUrl: parsed.querySelector('meta[property="og:url"]')?.getAttribute('content') || '',
        ogImage: parsed.querySelector('meta[property="og:image"]')?.getAttribute('content') || '',
        twitterImage: parsed.querySelector('meta[name="twitter:image"]')?.getAttribute('content') || '',
        schemaType,
      };
    }, responseHtml);

    await expect(page.locator('[data-seo-prerender="true"]')).toHaveCount(0);
    await expect(page.locator('#app-root')).toBeVisible();
    const hydratedHeading = page.locator('#app-root h1').first();
    await expect(hydratedHeading).toBeVisible();
    await expect(hydratedHeading).toHaveText(before.heading);
    await expect(hydratedHeading).toContainText(route.heading);
    const hydratedContent = await page.evaluate(() => {
      const heading = document.querySelector('#app-root h1');
      const breadcrumbNav = document.querySelector('#app-root nav[aria-label="Breadcrumb"]');
      return {
        intro: heading?.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim() || '',
        breadcrumbs: breadcrumbNav ? {
          links: [...breadcrumbNav.querySelectorAll('a')].map((link) => ({
            text: link.textContent?.replace(/\s+/g, ' ').trim() || '',
            href: link.getAttribute('href') || '',
          })),
          current: breadcrumbNav.querySelector('[aria-current="page"]')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        } : null,
        seoText: document.querySelector('#app-root .seo-content')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        articleText: document.querySelector('#app-root .ps-blog-content')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      };
    });
    expect(hydratedContent.intro).toBe(before.intro);
    if (route.path.startsWith('/tool/')) {
      expect(hydratedContent.breadcrumbs).toEqual(before.breadcrumbs);
      expect(hydratedContent.seoText).toBe(before.seoText);
    }
    if (route.path.startsWith('/blog/')) {
      expect(hydratedContent.articleText).toBe(before.articleText);
    }
    await expect(page).toHaveTitle(before.title);
    await expect(page).toHaveTitle(route.title);

    const expectedCanonical = 'https://photosize.vercel.app' + route.path;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', before.canonical);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', before.description);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', before.ogTitle);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', route.title);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', before.ogUrl);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', expectedCanonical);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', before.ogImage);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', before.twitterImage);

    const schema = await page.locator('script[type="application/ld+json"]').last().textContent();
    const parsedSchema = JSON.parse(schema || '');
    const runtimeSchemaType = parsedSchema['@type'] || parsedSchema['@graph']?.[0]?.['@type'];
    expect(runtimeSchemaType).toBeTruthy();
    // Vite preview serves the root HTML as SPA fallback for tool/static routes. Their route-specific
    // JSON-LD is verified from dist above and on the Vercel Preview; Blog replaces its schema at runtime.
    if (route.path === '/' || route.path === '/blog' || route.path.startsWith('/blog/')) {
      expect(runtimeSchemaType).toBe(before.schemaType);
    }
  });
}

test('all registered pages have valid same-origin anchor destinations', async ({ page }) => {
  const registeredRoutes = new Set(routes.map((route) => route.path));
  registeredRoutes.add('/privacy'); // intentional legacy alias to /privacy-policy
  const destinations = new Map();

  for (const route of routes) {
    await page.goto(route.path);
    await expect(page.locator('[data-seo-prerender="true"]')).toHaveCount(0);
    const hrefs = await page.locator('a[href]').evaluateAll((anchors) =>
      anchors.map((anchor) => anchor.getAttribute('href')).filter(Boolean)
    );

    for (const href of hrefs) {
      if (href.startsWith('#') || /^(mailto:|tel:|javascript:|data:)/i.test(href)) continue;
      const target = new URL(href, page.url());
      if (target.origin !== new URL(page.url()).origin) continue;
      const pathname = decodeURIComponent(target.pathname).replace(/\/$/, '') || '/';
      if (!/\.[a-z0-9]{1,8}$/i.test(pathname)) {
        expect(registeredRoutes.has(pathname), 'unregistered same-origin route ' + pathname + ' linked from ' + route.path).toBeTruthy();
        destinations.set(pathname, { kind: 'route', source: route.path });
      } else {
        destinations.set(target.pathname + target.search, { kind: 'asset', source: route.path });
      }
    }
  }

  for (const [destination, info] of destinations) {
    if (info.kind === 'route') {
      expect(registeredRoutes.has(destination), 'unregistered internal route: ' + destination).toBeTruthy();
      continue;
    }
    const assetUrl = new URL(destination, page.url()).toString();
    const response = await page.request.get(assetUrl);
    expect(response.status(), 'broken same-origin asset ' + destination + ' referenced by ' + info.source).toBe(200);
  }
});

test('hydrated tool pages keep Related Tools above the long SEO content section', async ({ page }) => {
  for (const route of routes.filter((item) => item.path.startsWith('/tool/'))) {
    await page.goto(route.path);
    await expect(page.locator('[data-seo-prerender="true"]')).toHaveCount(0);
    const related = page.getByRole('heading', { name: 'Related Tools You Might Find Useful' });
    const seoContent = page.locator('.seo-content').first();
    await expect(related).toBeVisible();
    await expect(seoContent).toBeVisible();
    const order = await page.evaluate(() => {
      const relatedHeading = [...document.querySelectorAll('h2,h3')].find((node) => node.textContent?.includes('Related Tools You Might Find Useful'));
      const seo = document.querySelector('.seo-content');
      return relatedHeading && seo ? relatedHeading.compareDocumentPosition(seo) : 0;
    });
    expect(order & 4).toBeTruthy();
  }
});


test('prerendered JSON-LD semantics match each page type and visible identity', async ({ page }) => {
  const articleRoutes = routes.filter((route) => route.path.startsWith('/blog/'));

  for (const route of routes) {
    const prerenderPath = route.path === '/'
      ? path.join(process.cwd(), 'dist', 'index.html')
      : path.join(process.cwd(), 'dist', route.path.slice(1), 'index.html');
    const html = await readFile(prerenderPath, 'utf8');
    const result = await page.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, 'text/html');
      const schemaText = doc.querySelector('script#photosize-static-schema[type="application/ld+json"]')?.textContent || '';
      const schema = JSON.parse(schemaText);
      const nodes = Array.isArray(schema['@graph']) ? schema['@graph'] : [schema];
      return {
        schema,
        types: nodes.map((node) => node['@type']),
        heading: doc.querySelector('[data-seo-prerender="true"] h1')?.textContent?.replace(/\\s+/g, ' ').trim() || '',
        title: doc.title,
        description: doc.querySelector('meta[name="description"]')?.getAttribute('content') || '',
        canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
      };
    }, html);

    expect(result.schema['@context'], route.path).toBe('https://schema.org');
    expect(result.heading, route.path).not.toBe('');
    expect(result.canonical, route.path).toBe('https://photosize.vercel.app' + route.path);

    if (route.path === '/') {
      expect(result.types).toEqual(expect.arrayContaining(['WebSite', 'Organization', 'WebPage']));
      const organization = result.schema['@graph'].find((node) => node['@type'] === 'Organization');
      expect(organization.name).toBe('PhotoSize');
      expect(organization.url).toBe('https://photosize.vercel.app');
    } else if (route.path === '/blog') {
      expect(result.types).toContain('Blog');
      expect(result.schema.blogPost).toHaveLength(articleRoutes.length);
      expect(result.schema.blogPost.map((post) => post.url).sort()).toEqual(
        articleRoutes.map((article) => 'https://photosize.vercel.app' + article.path).sort()
      );
    } else if (route.path.startsWith('/tool/')) {
      expect(result.types).toEqual(expect.arrayContaining(['WebPage', 'BreadcrumbList']));
      const breadcrumb = result.schema['@graph'].find((node) => node['@type'] === 'BreadcrumbList');
      expect(breadcrumb.itemListElement.length).toBeGreaterThanOrEqual(2);
      expect(breadcrumb.itemListElement.at(-1).item).toBe(result.canonical);
    } else if (route.path.startsWith('/blog/')) {
      expect(result.types).toContain('Article');
      const article = result.schema;
      expect(article.headline).toBe(result.heading);
      expect(article.description).toBe(result.description);
      expect(article.mainEntityOfPage).toBe(result.canonical);
      expect(article.publisher.name).toBe('PhotoSize');
      expect(article.author.name).toBeTruthy();
      expect(Number.isNaN(Date.parse(article.datePublished))).toBeFalsy();
      expect(Number.isNaN(Date.parse(article.dateModified))).toBeFalsy();
    } else {
      expect(result.types).toContain('WebPage');
      expect(result.schema.url).toBe(result.canonical);
      expect(result.schema.name).toBe(result.title);
      expect(result.schema.description).toBe(result.description);
    }
  }
});
