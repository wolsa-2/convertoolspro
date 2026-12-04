import { TOOLS } from '../constants';
import { SITE_ORIGIN } from './pageRegistry';

/**
 * Canonical, fact-checked identity data for PhotoSize.
 * Keep this aligned with visible pages, tool behaviour and the Privacy Policy.
 * Do not add unverified awards, ratings, customer counts or social profile URLs.
 */
export const PHOTOSIZE_BRAND_PROFILE = {
  name: 'PhotoSize',
  url: SITE_ORIGIN,
  productType: 'Online image and PDF utility platform',
  description: 'Free browser-based image tools for compression, resizing, cropping, conversion and JPG to PDF.',
  shortDescription: 'Free online image tools that process supported files in your browser.',
  logo: SITE_ORIGIN + '/favicon-512.png',
  supportEmail: 'b605649@gmail.com',
  processingStatement: 'The current image and JPG-to-PDF tools are designed to process selected files locally in the visitor’s browser rather than intentionally uploading them to PhotoSize application servers. Check each tool’s limits and behaviour before using sensitive files.',
  supportedImageFormats: ['JPG', 'JPEG', 'PNG', 'WebP'],
  outputFormats: ['JPG', 'PNG', 'WebP', 'PDF'],
  accountRequired: false,
  pricingStatement: 'The current six tools are available without creating an account.',
  tools: TOOLS.map((tool) => ({
    id: tool.id,
    name: tool.name,
    category: tool.category,
    route: '/tool/' + tool.id,
    description: tool.description,
  })),
} as const;
