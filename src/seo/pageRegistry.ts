import type { Tool } from '../constants';

export const SITE_ORIGIN = 'https://photosize.vercel.app';

export type SeoPageType =
  | 'home'
  | 'tool'
  | 'category'
  | 'blog-index'
  | 'article'
  | 'informational'
  | 'legal'
  | 'not-found';

export interface SeoBreadcrumb {
  name: string;
  route: string;
}

export interface SeoPageRecord {
  id: string;
  route: string;
  type: SeoPageType;
  title: string;
  description: string;
  canonical: string;
  robots: 'index, follow' | 'noindex, follow';
  ogImage: string;
  sitemap: {
    include: boolean;
    priority?: number;
  };
  breadcrumbs: SeoBreadcrumb[];
  sourceId?: string;
  relatedPageIds?: string[];
  schemaType?: string;
}

export interface BlogPostSeoInput {
  id: number;
  title: string;
  metaTitle?: string;
  metaDescription: string;
  category: string;
  image: string;
  date: string;
  dateModified?: string;
  author: string;
  keywords: string[];
}

export type ToolSeoMetaMap = Record<string, { title: string; description: string }>;

export const HOME_PAGE_META = {
  id: 'home',
  route: '/',
  type: 'home' as const,
  title: 'Free Online Image Tools for Every Task | PhotoSize',
  description: 'Use free online image tools to compress, resize, crop and convert JPG, PNG and WebP files. Process images in your browser with no account required.',
  canonical: SITE_ORIGIN + '/',
  robots: 'index, follow' as const,
  ogImage: SITE_ORIGIN + '/og/photosize-home.png',
  sitemap: { include: true, priority: 1 },
  breadcrumbs: [{ name: 'Home', route: '/' }],
  schemaType: 'WebSite',
};

export const BLOG_INDEX_META = {
  id: 'blog-index',
  route: '/blog',
  type: 'blog-index' as const,
  title: 'PhotoSize Journal: Image and PDF Guides | PhotoSize',
  description: 'Practical guides to image resizing, photo formats, PDF workflows and photo requirements for online forms, with clear steps, examples and useful tips.',
  canonical: SITE_ORIGIN + '/blog',
  robots: 'index, follow' as const,
  ogImage: SITE_ORIGIN + '/og/photosize-home.png',
  sitemap: { include: true, priority: 0.9 },
  breadcrumbs: [{ name: 'Home', route: '/' }, { name: 'PhotoSize Journal', route: '/blog' }],
  schemaType: 'Blog',
};

export const STATIC_PAGE_META: SeoPageRecord[] = [
  {
    id: 'about', route: '/about', type: 'informational',
    title: 'About PhotoSize: Our Tools and Approach | PhotoSize',
    description: 'Learn what PhotoSize does, how its image and PDF tools work, and why the project focuses on clear controls, browser processing and practical help.',
    canonical: SITE_ORIGIN + '/about', robots: 'index, follow',
    ogImage: SITE_ORIGIN + '/og/photosize-home.png',
    sitemap: { include: true, priority: 0.5 },
    breadcrumbs: [{ name: 'Home', route: '/' }, { name: 'About PhotoSize', route: '/about' }],
    schemaType: 'WebPage',
  },
  {
    id: 'contact', route: '/contact', type: 'informational',
    title: 'Contact PhotoSize Support: Help and Feedback | PhotoSize',
    description: 'Contact PhotoSize for tool questions, technical support, bug reports or feature suggestions. Find the support email and details for useful reports.',
    canonical: SITE_ORIGIN + '/contact', robots: 'index, follow',
    ogImage: SITE_ORIGIN + '/og/photosize-home.png',
    sitemap: { include: true, priority: 0.5 },
    breadcrumbs: [{ name: 'Home', route: '/' }, { name: 'Contact PhotoSize', route: '/contact' }],
    schemaType: 'WebPage',
  },
  {
    id: 'privacy', route: '/privacy-policy', type: 'legal',
    title: 'PhotoSize Privacy Policy: Cookies, Data and Advertising',
    description: 'Read how PhotoSize handles browser-based image processing, storage, analytics, Google AdSense, third-party ad cookies and privacy choices on this site.',
    canonical: SITE_ORIGIN + '/privacy-policy', robots: 'index, follow',
    ogImage: SITE_ORIGIN + '/og/photosize-home.png',
    sitemap: { include: true, priority: 0.3 },
    breadcrumbs: [{ name: 'Home', route: '/' }, { name: 'Privacy Policy', route: '/privacy-policy' }],
    schemaType: 'WebPage',
  },
  {
    id: 'terms', route: '/terms', type: 'legal',
    title: 'PhotoSize Terms of Service: User Rights and Site Rules',
    description: 'Review the PhotoSize terms for acceptable use, processed content, intellectual property, service availability, warranties and liability limitations.',
    canonical: SITE_ORIGIN + '/terms', robots: 'index, follow',
    ogImage: SITE_ORIGIN + '/og/photosize-home.png',
    sitemap: { include: true, priority: 0.3 },
    breadcrumbs: [{ name: 'Home', route: '/' }, { name: 'Terms of Service', route: '/terms' }],
    schemaType: 'WebPage',
  },
  {
    id: 'disclaimer', route: '/disclaimer', type: 'legal',
    title: 'PhotoSize Disclaimer: Tool Accuracy, Safety and Use',
    description: 'Read the PhotoSize disclaimer about tool output, general information, external websites, availability and your responsibility to check downloaded files.',
    canonical: SITE_ORIGIN + '/disclaimer', robots: 'index, follow',
    ogImage: SITE_ORIGIN + '/og/photosize-home.png',
    sitemap: { include: true, priority: 0.3 },
    breadcrumbs: [{ name: 'Home', route: '/' }, { name: 'Disclaimer', route: '/disclaimer' }],
    schemaType: 'WebPage',
  },
  {
    id: 'not-found', route: '/404', type: 'not-found',
    title: 'Page Not Found | PhotoSize',
    description: 'The page you requested could not be found on PhotoSize.',
    canonical: SITE_ORIGIN + '/404', robots: 'noindex, follow',
    ogImage: SITE_ORIGIN + '/og/photosize-home.png',
    sitemap: { include: false },
    breadcrumbs: [{ name: 'Home', route: '/' }, { name: 'Page not found', route: '/404' }],
    schemaType: 'WebPage',
  },
];

export function slugifyArticleTitle(value: string): string {
  return value.toLowerCase().normalize('NFKD')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface PageRegistryInput {
  tools: Tool[];
  toolSeoMeta: ToolSeoMetaMap;
  blogPosts?: BlogPostSeoInput[];
}

export function createPageRegistry({ tools, toolSeoMeta, blogPosts = [] }: PageRegistryInput): SeoPageRecord[] {
  const toolPages: SeoPageRecord[] = tools.map((tool) => {
    const meta = toolSeoMeta[tool.id];
    const sameCategory = tools.filter((candidate) => candidate.category === tool.category && candidate.id !== tool.id);
    const related = (sameCategory.length ? sameCategory : tools.filter((candidate) => candidate.id !== tool.id)).slice(0, 3);
    return {
      id: 'tool:' + tool.id,
      route: '/tool/' + tool.id,
      type: 'tool',
      title: meta?.title || tool.name + ' Online Tool | PhotoSize',
      description: meta?.description || tool.description,
      canonical: SITE_ORIGIN + '/tool/' + tool.id,
      robots: 'index, follow',
      ogImage: SITE_ORIGIN + '/og/' + tool.id + '.png',
      sitemap: { include: true, priority: 0.8 },
      breadcrumbs: [
        { name: 'Home', route: '/' },
        { name: tool.category + ' tools', route: '/#all-tools' },
        { name: tool.name, route: '/tool/' + tool.id },
      ],
      sourceId: tool.id,
      relatedPageIds: related.map((candidate) => 'tool:' + candidate.id),
      schemaType: 'WebPage',
    };
  });

  const articlePages: SeoPageRecord[] = blogPosts.map((post) => {
    const route = '/blog/' + slugifyArticleTitle(post.title);
    const articleTitle = post.metaTitle || (post.title.slice(0, 38).trim() + ' | PhotoSize');
    return {
      id: 'article:' + post.id,
      route,
      type: 'article',
      title: articleTitle,
      description: post.metaDescription,
      canonical: SITE_ORIGIN + route,
      robots: 'index, follow',
      // Every published article receives a dedicated social card generated during the build.
      ogImage: SITE_ORIGIN + '/og/article-' + post.id + '.png',
      sitemap: { include: true, priority: 0.8 },
      breadcrumbs: [
        { name: 'Home', route: '/' },
        { name: 'PhotoSize Journal', route: '/blog' },
        { name: post.title, route },
      ],
      sourceId: String(post.id),
      schemaType: 'Article',
    };
  });

  return [
    HOME_PAGE_META,
    BLOG_INDEX_META,
    ...toolPages,
    ...articlePages,
    ...STATIC_PAGE_META,
  ];
}

export function findPageByRoute(registry: SeoPageRecord[], route: string): SeoPageRecord | undefined {
  return registry.find((page) => page.route === route);
}

export function validatePageRegistry(registry: SeoPageRecord[]): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const seenRoutes = new Set<string>();
  const seenCanonicals = new Set<string>();

  for (const page of registry) {
    if (seenIds.has(page.id)) errors.push('Duplicate page id: ' + page.id);
    seenIds.add(page.id);

    if (seenRoutes.has(page.route)) errors.push('Duplicate route: ' + page.route);
    seenRoutes.add(page.route);

    if (seenCanonicals.has(page.canonical)) errors.push('Duplicate canonical: ' + page.canonical);
    seenCanonicals.add(page.canonical);

    if (!page.route.startsWith('/')) errors.push('Route must be absolute: ' + page.route);
    if (!page.title.trim()) errors.push('Missing title: ' + page.route);
    if (!page.description.trim()) errors.push('Missing description: ' + page.route);
    if (page.canonical !== SITE_ORIGIN + page.route) errors.push('Canonical does not match route: ' + page.route);
    if (page.sitemap.include && page.robots !== 'index, follow') {
      errors.push('Noindex page cannot be in sitemap: ' + page.route);
    }
    if (page.breadcrumbs.length === 0 || page.breadcrumbs[page.breadcrumbs.length - 1].route !== page.route) {
      errors.push('Breadcrumb trail must end at its page route: ' + page.route);
    }
  }

  for (const page of registry) {
    for (const crumb of page.breadcrumbs) {
      const crumbRoute = crumb.route.split('#')[0] || '/';
      if (!seenRoutes.has(crumbRoute)) errors.push('Breadcrumb points to an unregistered route: ' + page.route + ' -> ' + crumb.route);
    }
    for (const relatedId of page.relatedPageIds || []) {
      const relatedPage = registry.find((candidate) => candidate.id === relatedId);
      if (!relatedPage || relatedPage.type !== 'tool') {
        errors.push('Related tool reference is invalid: ' + page.route + ' -> ' + relatedId);
      }
    }
  }

  return errors;
}
