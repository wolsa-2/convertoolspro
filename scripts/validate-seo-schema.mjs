import assert from 'node:assert/strict';
import { TOOLS } from '../src/constants.ts';
import { BLOG_POSTS } from '../src/blogData.ts';
import { buildRouteSchema } from '../src/seo/schema.ts';
import { buildToolRouteSchema } from '../src/seo/toolSchema.ts';

const types = (schema) => schema['@graph']?.map((node) => node['@type']) || [schema['@type']];

const home = buildRouteSchema('/');
assert.equal(home['@context'], 'https://schema.org');
assert.deepEqual(types(home), ['WebSite', 'WebApplication', 'FAQPage', 'Organization', 'WebPage']);

for (const tool of TOOLS) {
  const route = '/tool/' + tool.id;
  const schema = buildToolRouteSchema(route);
  assert.equal(schema['@context'], 'https://schema.org');
  assert.ok(types(schema).includes('WebApplication'), route);
  assert.ok(types(schema).includes('FAQPage'), route);
  assert.ok(types(schema).includes('BreadcrumbList'), route);
  const faq = schema['@graph'].find((node) => node['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 5, route);
}

const blog = buildRouteSchema('/blog');
assert.equal(blog['@type'], 'Blog');
assert.equal(blog.blogPost.length, BLOG_POSTS.length);

for (const post of BLOG_POSTS) {
  const route = '/blog/' + post.title.toLowerCase().normalize('NFKD')
    .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const article = buildRouteSchema(route, post);
  assert.equal(article['@type'], 'Article', route);
  assert.equal(article.mainEntityOfPage, 'https://photosize.vercel.app' + route);
  assert.equal(article.headline, post.title);
  assert.equal(article.articleSection, post.category);
  assert.ok(article.datePublished);
  assert.ok(article.dateModified);
}

for (const route of ['/about', '/contact', '/privacy-policy', '/terms', '/disclaimer', '/404']) {
  const schema = buildRouteSchema(route);
  assert.equal(schema['@context'], 'https://schema.org');
  assert.equal(schema['@type'], 'WebPage');
  assert.equal(schema.url, 'https://photosize.vercel.app' + route);
}

console.log('SEO schema tests passed: home, six tools, blog index, all articles and static routes.');
