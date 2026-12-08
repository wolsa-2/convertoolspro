import { TOOLS } from '../constants';
import { BLOG_POSTS_META } from '../blogMeta';
import { TOOL_SEO_META, TOOLS_FAQ } from '../toolContent';
import { PHOTOSIZE_BRAND_PROFILE } from './brandProfile';
import { createPageRegistry, findPageByRoute, SITE_ORIGIN, slugifyArticleTitle } from './pageRegistry';

const PAGE_REGISTRY = createPageRegistry({
  tools: TOOLS,
  toolSeoMeta: TOOL_SEO_META,
  blogPosts: BLOG_POSTS_META,
});

const HOME_FAQS = [
  {
    question: 'Are PhotoSize image tools free?',
    answer: 'The six image tools are available to use without creating an account. Check each tool for its current file and processing limits.',
  },
  {
    question: 'Are my images uploaded?',
    answer: 'The image-processing workflows run in your browser and do not intentionally upload selected image files to PhotoSize application servers. Optional site analytics and advertising are separate services.',
  },
  {
    question: 'Which image formats are supported?',
    answer: 'The image tools support JPG/JPEG, PNG and WebP. The Image to PDF tool currently accepts JPG/JPEG files only.',
  },
];

function breadcrumbSchema(route: string) {
  const page = findPageByRoute(PAGE_REGISTRY, route);
  return {
    '@type': 'BreadcrumbList',
    itemListElement: (page?.breadcrumbs || []).map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: SITE_ORIGIN + crumb.route,
    })),
  };
}

/** Build the canonical JSON-LD for one PhotoSize route, shared by prerender and SPA navigation. */
export function buildRouteSchema(route: string, selectedPost?: import('./pageRegistry').BlogPostSeoInput | null): Record<string, unknown> {
  const page = findPageByRoute(PAGE_REGISTRY, route);
  const url = SITE_ORIGIN + route;

  if (route === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: PHOTOSIZE_BRAND_PROFILE.name,
          url: PHOTOSIZE_BRAND_PROFILE.url,
          description: PHOTOSIZE_BRAND_PROFILE.description,
        },
        {
          '@type': 'WebApplication',
          name: PHOTOSIZE_BRAND_PROFILE.name,
          url: PHOTOSIZE_BRAND_PROFILE.url,
          description: PHOTOSIZE_BRAND_PROFILE.description,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Any',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
          '@type': 'FAQPage',
          mainEntity: HOME_FAQS.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        },
        {
          '@type': 'Organization',
          name: PHOTOSIZE_BRAND_PROFILE.name,
          url: PHOTOSIZE_BRAND_PROFILE.url,
          logo: PHOTOSIZE_BRAND_PROFILE.logo,
          description: PHOTOSIZE_BRAND_PROFILE.description,
          contactPoint: [{
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: PHOTOSIZE_BRAND_PROFILE.supportEmail,
          }],
        },
        {
          '@type': 'WebPage',
          name: page?.title,
          description: page?.description,
          url: page?.canonical,
          isPartOf: { '@type': 'WebSite', name: PHOTOSIZE_BRAND_PROFILE.name, url: PHOTOSIZE_BRAND_PROFILE.url },
        },
      ],
    };
  }

  if (route.startsWith('/tool/')) {
    const tool = TOOLS.find((item) => route === '/tool/' + item.id);
    if (tool && page) {
      const faqs = TOOLS_FAQ[tool.id] || [];
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': page.schemaType || 'WebPage',
            name: page.title,
            description: page.description,
            url,
            isPartOf: { '@type': 'WebSite', name: PHOTOSIZE_BRAND_PROFILE.name, url: SITE_ORIGIN },
          },
          {
            '@type': 'WebApplication',
            name: tool.name,
            description: page.description,
            url,
            applicationCategory: 'MultimediaApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          },
          breadcrumbSchema(route),
        ],
      };
    }
  }

  if (route === '/blog') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'PhotoSize Journal',
      url,
      description: page?.description,
      blogPost: BLOG_POSTS_META.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        url: SITE_ORIGIN + '/blog/' + slugifyArticleTitle(post.title),
      })),
    };
  }

  const post = selectedPost || BLOG_POSTS_META.find((item) => '/blog/' + slugifyArticleTitle(item.title) === route);
  if (post && page?.type === 'article') {
    const published = new Date(post.date);
    const modified = new Date(post.dateModified || post.date);
    if (Number.isNaN(published.getTime()) || Number.isNaN(modified.getTime()) || modified < published) {
      throw new Error('Invalid article publication or modification date: ' + post.title);
    }
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.metaDescription,
      image: page.ogImage,
      datePublished: published.toISOString(),
      dateModified: modified.toISOString(),
      author: { '@type': 'Organization', name: post.author },
      publisher: { '@type': 'Organization', name: PHOTOSIZE_BRAND_PROFILE.name },
      articleSection: post.category,
      keywords: post.keywords,
      mainEntityOfPage: url,
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': page?.schemaType || 'WebPage',
    name: page?.title || 'Page Not Found | PhotoSize',
    description: page?.description || 'The page you requested could not be found on PhotoSize.',
    url,
    isPartOf: { '@type': 'WebSite', name: PHOTOSIZE_BRAND_PROFILE.name, url: SITE_ORIGIN },
    ...(page?.breadcrumbs.length ? { breadcrumb: breadcrumbSchema(route) } : {}),
  };
}

/** Replace the prior prerender/client schema so only one active route graph remains. */
export function setManagedRouteSchema(value: Record<string, unknown>): void {
  if (typeof document === 'undefined') return;
  document.getElementById('photosize-static-schema')?.remove();
  document.getElementById('photosize-blog-schema')?.remove();
  document.getElementById('photosize-route-schema')?.remove();

  const script = document.createElement('script');
  script.id = 'photosize-route-schema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(value).replace(/</g, '\\u003c');
  document.head.appendChild(script);
}
