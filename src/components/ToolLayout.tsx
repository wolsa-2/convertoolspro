import React, { useEffect, useLayoutEffect, useState } from 'react';
import { TOOL_SEO_META } from '../toolMeta';
import { TOOLS_FAQ } from '../toolFaq';
import { TOOLS, Tool } from '../constants';
import { createPageRegistry, findPageByRoute } from '../seo/pageRegistry';
import { AdUnit } from './AdUnit';
import FAQSection from './FAQSection';

interface ToolLayoutProps {
  children: React.ReactNode;
  title: string;
  description: string;
  toolId: string;
  onToolNavigate: (tool: Tool) => void;
}

const TOOL_PAGE_REGISTRY = createPageRegistry({ tools: TOOLS, toolSeoMeta: TOOL_SEO_META });

export default function ToolLayout({ children, title, description, toolId, onToolNavigate }: ToolLayoutProps) {
  const [seoContentState, setSeoContentState] = useState<{ toolId: string; html: string } | null>(null);
  const seoContent = seoContentState?.toolId === toolId ? seoContentState.html : null;

  useEffect(() => {
    let cancelled = false;
    import('../toolSeoContent')
      .then(({ TOOLS_SEO_CONTENT }) => {
        if (!cancelled) setSeoContentState({ toolId, html: TOOLS_SEO_CONTENT[toolId] || '' });
      })
      .catch(() => {
        if (!cancelled) setSeoContentState({ toolId, html: '' });
      });
    return () => { cancelled = true; };
  }, [toolId]);

  useLayoutEffect(() => {
    if (seoContent === null) return;
    const appRoot = document.getElementById('app-root');
    const prerender = document.querySelector('[data-seo-prerender="true"]');
    if (appRoot) appRoot.hidden = false;
    prerender?.remove();
  }, [seoContent]);

  const faqs = TOOLS_FAQ[toolId] || [];

  const currentTool = TOOLS.find(t => t.id === toolId);
  const pageDefinition = findPageByRoute(TOOL_PAGE_REGISTRY, '/tool/' + toolId);
  const breadcrumbs = pageDefinition?.breadcrumbs || [{ name: 'Home', route: '/' }, { name: 'Image tools', route: '/#all-tools' }, { name: title, route: '/tool/' + toolId }];
  const relatedTools = (pageDefinition?.relatedPageIds || [])
    .map((pageId) => TOOLS.find((tool) => 'tool:' + tool.id === pageId))
    .filter((tool): tool is Tool => Boolean(tool));
  const adsAllowed = (() => {
    try { return import.meta.env.PROD && import.meta.env.VITE_DISABLE_ADS !== 'true' && localStorage.getItem('cookie-consent') === 'accepted'; }
    catch { return false; }
  })();

  return (
    <div className="photosize-tool-page space-y-6 md:space-y-8">
      <nav aria-label="Breadcrumb" className="photosize-breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {breadcrumbs.map((crumb, index) => {
            const isCurrent = index === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.route}>
                {index > 0 && (
                  <li aria-hidden="true" className="photosize-breadcrumb-separator">
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </li>
                )}
                <li aria-current={isCurrent ? 'page' : undefined} className={isCurrent ? 'photosize-breadcrumb-current' : undefined}>
                  {isCurrent ? crumb.name : <a href={crumb.route} className="photosize-breadcrumb-link">{crumb.name}</a>}
                </li>
              </React.Fragment>
            );
          })}
        </ol>
      </nav>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/80 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                <div className="flex min-w-0 items-start gap-4">
                  {currentTool && (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                      <picture className="block h-full w-full"><source type="image/webp" srcSet={currentTool.image.replace(/\.jpg$/i, '-96.webp')} /><img src={currentTool.image} alt="" aria-hidden="true" width="48" height="48" decoding="async" className="h-full w-full object-contain" /></picture>
                    </span>
                  )}
                  <div className="min-w-0">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-950 text-balance sm:text-3xl">{title}</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">{description}</p>
                  </div>
                </div>
              </div>
            <div className="p-4 sm:p-7">
              {children}
            </div>
          </div>

          {/* Related Tools Section */}
          {relatedTools.length > 0 && (
            <div className="rounded-3xl border-2 border-[#4B5563] bg-[#F3F4F6] p-5 shadow-[0_4px_10px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.12)] sm:p-7">
              <h2 className="mb-5 text-2xl font-black text-[#1A1A3A] sm:mb-6">Related Tools You Might Find Useful</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                {relatedTools.map(tool => (
                  <a
                    key={tool.id}
                    href={`/tool/${tool.id}`}
                    onClick={(event) => { event.preventDefault(); onToolNavigate(tool); }}
                    className="group flex items-center gap-4 rounded-2xl border-2 border-[#4B5563] bg-[#F3F4F6] p-4 text-left shadow-[0_4px_10px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.12)] transition-all duration-200 hover:border-[#1F2937] hover:bg-[#ECEFF3] hover:shadow-[0_9px_22px_rgba(0,0,0,0.28),0_0_0_1px_rgba(0,0,0,0.16)] focus:outline-none focus:ring-4 focus:ring-blue-200 active:scale-[0.99] sm:p-5"
                  >
                    <div className="w-12 h-12 overflow-hidden bg-white dark:bg-slate-700 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <picture className="block h-full w-full"><source type="image/webp" srcSet={tool.image.replace(/\.jpg$/i, '-96.webp')} /><img src={tool.image || '/photosize-brand-icon.svg'} alt="" aria-hidden="true" width="48" height="48" loading="lazy" decoding="async" className="h-full w-full object-contain" /></picture>
                    </div>
                    <h3 className="min-w-0 text-lg font-extrabold leading-6 tracking-tight text-[#1A1A3A] sm:text-xl">{tool.name}</h3>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Persistent Ad after the related tools */}
          <AdUnit slot="8344712956" className="max-w-4xl mx-auto" />

          {/* SEO Content Section - The "Publisher Content" */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 sm:p-8 space-y-6">
             <div className="prose prose-indigo prose-lg dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 leading-relaxed space-y-8 seo-content" 
                  dangerouslySetInnerHTML={{ __html: seoContent || '' }} />
          </div>

          {/* Reusable FAQ Section */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 sm:p-8">
            <FAQSection items={faqs} />
          </div>

          {/* Bottom Ad after content */}
          <AdUnit slot="3122948107" className="mt-8" />
        </div>

        {/* Sidebar for Large Screens */}
        {adsAllowed && (
          <div className="hidden lg:block space-y-6">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm">
                <h3 className="font-bold text-[#1A1A3A] dark:text-white mb-4 text-sm uppercase tracking-wider">Sponsored</h3>
                <AdUnit slot="2933847101" format="rectangle" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
