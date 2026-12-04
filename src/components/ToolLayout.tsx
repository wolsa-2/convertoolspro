import React from 'react';
import { TOOLS_SEO_CONTENT, TOOLS_FAQ } from '../toolContent';
import { TOOLS, Tool } from '../constants';
import { AdUnit } from './AdUnit';
import FAQSection from './FAQSection';

interface ToolLayoutProps {
  children: React.ReactNode;
  title: string;
  description: string;
  toolId: string;
  onToolNavigate: (tool: Tool) => void;
  preset?: Tool['preset'];
}

export default function ToolLayout({ children, title, description, toolId, onToolNavigate, preset }: ToolLayoutProps) {
  const presetDimensions = preset ? preset.width + ' × ' + preset.height + ' pixels' : '';
  const presetPhysical = preset?.slug === 'resize-3.5x4.5-cm' ? '3.5 × 4.5 cm' : preset?.slug === 'resize-2x2-inch' ? '2 × 2 inches' : preset?.slug === 'resize-4x6-inch' ? '4 × 6 inches' : presetDimensions;
  const presetSeo = preset ? '<h2>Resize to ' + presetPhysical + '</h2><p>Use this PhotoSize preset when an upload form, photo requirement or design asks for ' + presetPhysical + '. The preset starts with ' + presetDimensions + ' at ' + preset.dpi + ' DPI. Upload a JPG, PNG or WebP image and the shared image-resizer engine creates a file with the exact pixel dimensions. Processing runs locally in your browser.</p><h2>How to use this preset</h2><ol><li>Choose a JPG, PNG or WebP image.</li><li>Review the automatically loaded target size of ' + presetDimensions + '.</li><li>Check the centre-cropped preview and choose an output format.</li><li>Run the resize operation and download the image.</li><li>Open the downloaded file and confirm it meets the destination requirements.</li></ol><h2>Pixel dimensions and print size</h2><p>At 300 pixels per inch, one inch corresponds to 300 pixels. Centimetres are converted using 2.54 centimetres per inch. Rounding to whole pixels means a physical print size can be approximate even when exported pixel dimensions are exact. PhotoSize uses DPI to calculate pixel dimensions but does not currently write print-DPI metadata into the exported image.</p><h2>How the crop works</h2><p>If the source image has a different shape from the target, the preset removes excess area from the centre to fill the output frame. It does not stretch the image. A centre crop can remove details near the edges, so inspect the preview before downloading. If the important subject is off-centre, use the standard Crop Image tool to prepare a more suitable crop.</p><h2>Quality and formats</h2><p>JPG is practical for photographs and broad compatibility. PNG is useful when lossless graphics or transparency matter, while WebP can reduce file size where the receiving service supports it. Resizing cannot restore detail absent from a small source image. The preset controls pixel dimensions; it does not guarantee a particular file size or improve source quality. Keep the original until the downloaded result has been checked.</p>' : '';
  const seoContent = preset ? presetSeo : (TOOLS_SEO_CONTENT[toolId] || '');
  const presetFaqs = preset ? [
    { question: 'What output dimensions will I get?', answer: 'The exported image is exactly ' + presetDimensions + '. The source image is centre-cropped to match the target shape.' },
    { question: 'How do I resize a photo to ' + presetPhysical + '?', answer: 'Upload a JPG, PNG or WebP image. This preset loads the target dimensions automatically; process the image and download the result.' },
    { question: 'Does 300 DPI get embedded in the image?', answer: 'No. DPI is used to calculate print pixel dimensions. PhotoSize does not currently write print-DPI metadata into the exported image.' },
    { question: 'Are my images uploaded?', answer: 'No. Image decoding, cropping and export run in your browser. Selected image files are not intentionally uploaded to PhotoSize application servers.' },
    { question: 'Can I change the crop?', answer: 'This preset uses a centred crop to fill the requested dimensions without stretching. Inspect the preview and keep your original if you need a different crop.' }
  ] : [];
  const faqs = preset ? presetFaqs : (TOOLS_FAQ[toolId] || []);

  const currentTool = TOOLS.find(t => t.id === toolId);
  const sameCategoryTools = TOOLS.filter(t => t.category === currentTool?.category && t.id !== toolId);
  const relatedTools = (sameCategoryTools.length ? sameCategoryTools : TOOLS.filter(t => t.id !== toolId)).slice(0, 3);
  const adsAllowed = (() => {
    try { return import.meta.env.PROD && import.meta.env.VITE_DISABLE_ADS !== 'true' && localStorage.getItem('cookie-consent') === 'accepted'; }
    catch { return false; }
  })();

  return (
    <div className="photosize-tool-page space-y-6 md:space-y-8">
      <nav aria-label="Breadcrumb" className="photosize-breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <a href="/" onClick={(event) => { event.preventDefault(); window.location.assign("/"); }} className="photosize-breadcrumb-link">Home</a>
          </li>
          <li aria-hidden="true" className="photosize-breadcrumb-separator">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </li>
          <li>
            <a href="/#all-tools" className="photosize-breadcrumb-link">Image tools</a>
          </li>
          <li aria-hidden="true" className="photosize-breadcrumb-separator">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m7.5 4.5 5.5 5.5-5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </li>
          <li aria-current="page" className="photosize-breadcrumb-current">{title}</li>
        </ol>
      </nav>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/80 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                <div className="flex min-w-0 items-start gap-4">
                  {currentTool && (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                      <img src={currentTool.image} alt="" aria-hidden="true" width="48" height="48" decoding="async" className="h-full w-full object-contain" />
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

          {/* Persistent Ad after the related tools */}
          <AdUnit slot="8344712956" className="max-w-4xl mx-auto" />

          {/* SEO Content Section - The "Publisher Content" */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 sm:p-8 space-y-6">
             <div className="prose prose-indigo prose-lg dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 leading-relaxed space-y-8 seo-content" 
                  dangerouslySetInnerHTML={{ __html: seoContent }} />
          </div>

          {/* Reusable FAQ Section */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 sm:p-8">
            <FAQSection items={faqs} />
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
                      <img src={tool.image} alt="" aria-hidden="true" width="48" height="48" loading="lazy" decoding="async" className="h-full w-full object-contain" />
                    </div>
                    <h3 className="min-w-0 text-lg font-extrabold leading-6 tracking-tight text-[#1A1A3A] sm:text-xl">{tool.name}</h3>
                  </a>
                ))}
              </div>
            </div>
          )}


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
