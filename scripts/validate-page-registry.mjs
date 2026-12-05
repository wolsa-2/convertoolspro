import assert from 'node:assert/strict';
import { TOOLS } from '../src/constants.ts';
import { BLOG_POSTS } from '../src/blogData.ts';
import { TOOL_SEO_META } from '../src/toolContent.ts';
import {
  BLOG_INDEX_META,
  HOME_PAGE_META,
  SITE_ORIGIN,
  STATIC_PAGE_META,
  createPageRegistry,
  validatePageRegistry,
} from '../src/seo/pageRegistry.ts';

const registry = createPageRegistry({
  tools: TOOLS,
  toolSeoMeta: TOOL_SEO_META,
  blogPosts: BLOG_POSTS,
});

const errors = validatePageRegistry(registry);
assert.deepEqual(errors, [], 'The production page registry must be valid');
for (const page of registry.filter((item) => item.robots === 'index, follow')) {
  assert.ok(page.description.length >= 140 && page.description.length <= 155,
    'Indexed page description must be 140–155 characters: ' + page.route + ' (' + page.description.length + ')');
}

const byRoute = new Map(registry.map((page) => [page.route, page]));
assert.equal(byRoute.size, registry.length, 'Every registered route must be unique');
assert.equal(registry.filter((page) => page.type === 'tool').length, TOOLS.length,
  'Every tool must have exactly one registered route');
assert.equal(registry.filter((page) => page.type === 'article').length, BLOG_POSTS.length,
  'Every published article must have exactly one registered route');

assert.equal(byRoute.get(HOME_PAGE_META.route)?.id, HOME_PAGE_META.id);
assert.equal(byRoute.get(BLOG_INDEX_META.route)?.id, BLOG_INDEX_META.id);

for (const tool of TOOLS) {
  const page = byRoute.get('/tool/' + tool.id);
  assert.ok(page, 'Missing registry route for tool: ' + tool.id);
  assert.equal(page.sourceId, tool.id);
  assert.ok(TOOL_SEO_META[tool.id], 'Missing explicit SEO metadata for tool: ' + tool.id);
}

for (const post of BLOG_POSTS) {
  const page = registry.find((item) => item.id === 'article:' + post.id);
  assert.ok(page, 'Missing registry entry for article: ' + post.title);
  assert.equal(page.type, 'article');
  assert.ok(page.route.startsWith('/blog/'));
  assert.equal(page.sourceId, String(post.id));
  assert.equal(page.ogImage, SITE_ORIGIN + '/og/article-' + post.id + '.png',
    'Every article must map to its dedicated generated OG card: ' + post.title);
}

for (const page of STATIC_PAGE_META) {
  assert.ok(byRoute.has(page.route), 'Missing static/legal route: ' + page.route);
}

// The first fixture deliberately reuses the homepage canonical to exercise duplicate detection.
const invalidFixture = [
  {
    ...HOME_PAGE_META,
    id: 'duplicate-home',
    route: '/duplicate-home',
    canonical: HOME_PAGE_META.canonical,
    title: '',
    breadcrumbs: [{ name: 'Missing parent', route: '/not-registered' }, { name: 'Home', route: '/duplicate-home' }],
    sitemap: { include: true },
    robots: 'noindex, follow',
    relatedPageIds: ['tool:does-not-exist'],
  },
  { ...HOME_PAGE_META },
];
const fixtureErrors = validatePageRegistry(invalidFixture);
assert.ok(fixtureErrors.some((error) => error.includes('Duplicate canonical')),
  'Validator must reject duplicate canonical URLs');
assert.ok(fixtureErrors.some((error) => error.includes('Missing title')),
  'Validator must reject missing titles');
assert.ok(fixtureErrors.some((error) => error.includes('Noindex page cannot be in sitemap')),
  'Validator must reject noindex pages in the sitemap');
assert.ok(fixtureErrors.some((error) => error.includes('Breadcrumb points to an unregistered route')),
  'Validator must reject unregistered breadcrumb targets');
assert.ok(fixtureErrors.some((error) => error.includes('Related tool reference is invalid')),
  'Validator must reject invalid related-tool references');

console.log(
  'SEO page registry validation passed: ' +
  registry.length + ' routes (' +
  TOOLS.length + ' tools, ' +
  BLOG_POSTS.length + ' articles, ' +
  STATIC_PAGE_META.length + ' static/legal pages).'
);
console.log('Negative fixture passed: invalid metadata and relationships are rejected.');
