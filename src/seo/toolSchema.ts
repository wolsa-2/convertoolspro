import { TOOLS } from '../constants';
import { TOOLS_FAQ } from '../toolMeta';
import { PHOTOSIZE_BRAND_PROFILE } from './brandProfile';
import { breadcrumbSchema, PAGE_REGISTRY } from './schema';
import { findPageByRoute, SITE_ORIGIN } from './pageRegistry';

/** Build FAQ and application schema only when a tool route is visited. */
export function buildToolRouteSchema(route: string): Record<string, unknown> {
  const page = findPageByRoute(PAGE_REGISTRY, route);
  const url = SITE_ORIGIN + route;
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
