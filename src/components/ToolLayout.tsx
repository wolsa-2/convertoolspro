import React from 'react';
import { Share2 } from 'lucide-react';
import { TOOLS_SEO_CONTENT, TOOLS_FAQ } from '../content';
import { TOOLS, Tool } from '../constants';
import { AdUnit } from './AdUnit';
import FAQSection from './FAQSection';

interface ToolLayoutProps {
  children: React.ReactNode;
  title: string;
  description: string;
  toolId: string;
  onToolNavigate: (tool: Tool) => void;
}

export default function ToolLayout({ children, title, description, toolId, onToolNavigate }: ToolLayoutProps) {
  const seoContent = TOOLS_SEO_CONTENT[toolId] || '';
  const faqs = TOOLS_FAQ[toolId] || [];
  const currentTool = TOOLS.find((tool) => tool.id === toolId);
  const relatedTools = TOOLS.filter((tool) => tool.category === currentTool?.category && tool.id !== toolId).slice(0, 3);

  const share = async () => {
    const shareData = { title, text: description, url: window.location.href };
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(shareData);
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        alert('Link copied to clipboard!');
        return;
      }
      window.prompt('Copy this link:', shareData.url);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(shareData.url);
        alert('Link copied to clipboard!');
      } catch {
        window.prompt('Copy this link:', shareData.url);
      }
    }
  };

  return (
    <div className="photosize-tool-page">
      <header className="ps-tool-intro">
        <div>
          <span className="ps-eyebrow">PhotoSize image tool</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <button type="button" onClick={share} className="ps-tool-share"><Share2 size={17} /> <span>Share</span></button>
      </header>

      <section className="ps-tool-workspace">{children}</section>
      <AdUnit slot="8344712956" className="ps-tool-ad" />

      {seoContent && (
        <section className="ps-tool-seo seo-content">
          <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: seoContent }} />
        </section>
      )}

      {faqs.length > 0 && (
        <section className="ps-tool-faq">
          <FAQSection items={faqs} />
        </section>
      )}

      {relatedTools.length > 0 && (
        <section className="ps-related-tools">
          <div className="ps-section-heading">
            <div><span className="ps-eyebrow">Keep working</span><h2>Related image tools</h2></div>
          </div>
          <div className="ps-tool-grid">
            {relatedTools.map((tool) => (
              <button key={tool.id} onClick={() => onToolNavigate(tool)} className="ps-tool-card">
                <span className="ps-tool-icon"><tool.icon size={21} strokeWidth={1.7} /></span>
                <span className="ps-tool-card-title">{tool.name}</span>
                <span className="ps-tool-card-description">{tool.description}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <AdUnit slot="3122948107" className="ps-tool-ad" />
    </div>
  );
}
