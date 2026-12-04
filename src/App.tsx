import React, { useState, useEffect, useMemo, useLayoutEffect } from 'react';
import { Search, Menu, X, Heart, Zap, Home, Shield, FileText, ArrowRight, Moon, Sun, Image as ImageIcon, ChevronDown, Code, MousePointerClick, ImagePlus, Download } from 'lucide-react';
import { TOOLS, CATEGORIES, Category, Tool } from './constants';
import { TOOL_SEO_META } from './toolContent';
import { IMAGE_SIZE_PRESETS } from './imageSizePresets';
import { cn } from './lib/utils';
import ToolLayout from './components/ToolLayout';
import { AdUnit } from './components/AdUnit';




// Route and tool components (Lazy Loaded)
const Blog = React.lazy(() => import('./components/Blog'));
const StaticLegalPage = React.lazy(() => import('./components/StaticLegalPage'));
const StaticInfoPage = React.lazy(() => import('./components/StaticInfoPage'));
// Keep the shared tool-page shell eager to prevent a large footer layout shift while it loads.
const ImageTools = React.lazy(() => import('./components/tools/ImageTools'));
const JpgToPdf = React.lazy(() => import('./components/tools/JpgToPdf'));



import { Marquee } from './components/Marquee';
import { Suspense } from 'react';


type Page = 'home' | 'blog' | 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer' | '404';

const readStorage = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const writeStorage = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* Storage may be unavailable in restricted browser contexts. */ }
};

const getRouteFromLocation = (): { page: Page; tool: Tool | null } => {
  let pathname = window.location.pathname;
  while (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
  const toolPrefix = '/tool/';
  if (pathname === '/blog' || pathname.startsWith('/blog/')) return { page: 'blog', tool: null };
  if (pathname.startsWith(toolPrefix)) {
    let id = '';
    try {
      id = decodeURIComponent(pathname.slice(toolPrefix.length));
    } catch {
      return { page: '404', tool: null };
    }
    const preset = IMAGE_SIZE_PRESETS.find(item => item.slug === id);
    if (preset) {
      const baseTool = TOOLS.find(item => item.id === 'image-resizer');
      if (!baseTool) return { page: '404', tool: null };
      return { page: 'home', tool: { ...baseTool, id: preset.slug, name: preset.label, description: preset.description, preset } };
    }
    const tool = TOOLS.find(item => item.id === id) || null;
    return tool ? { page: 'home', tool } : { page: '404', tool: null };
  }
  const pageByPath: Record<string, Page> = {
    '/': 'home', '/blog': 'blog', '/about': 'about', '/contact': 'contact',
    '/privacy': 'privacy', '/privacy-policy': 'privacy', '/terms': 'terms', '/disclaimer': 'disclaimer', '/404': '404',
  };
  return { page: pageByPath[pathname] || '404', tool: null };
};

const PrerenderHandoff = () => {
  useLayoutEffect(() => {
    const appRoot = document.getElementById('app-root');
    const prerender = document.querySelector('[data-seo-prerender="true"]');
    if (appRoot) appRoot.hidden = false;
    prerender?.remove();
  }, []);

  return null;
};

export default function App() {


  const [activeTool, setActiveTool] = useState<Tool | null>(() => getRouteFromLocation().tool);
  const [currentPage, setCurrentPage] = useState<Page>(() => getRouteFromLocation().page);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<'All Tools' | Category>('All Tools');
  const [openMegaMenu, setOpenMegaMenu] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return readStorage('theme') === 'dark';
  });
  const [showCookieConsent, setShowCookieConsent] = useState(() => {
    const savedConsent = readStorage('cookie-consent');
    // Preserve consent already granted by earlier PhotoSize versions.
    if (savedConsent === 'true') {
      writeStorage('cookie-consent', 'accepted');
    }
    return !savedConsent;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      writeStorage('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      writeStorage('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    // Scroll to top on page change
    window.scrollTo(0, 0);

    // Dynamic Title, Description & Social Meta Updates
    let title = 'Free Online Image Tools for Every Task | PhotoSize';
    let description = 'Use free online image tools to compress, resize, crop and convert JPG, PNG and WebP files. Process images in your browser with no account required.';
    let canonical = 'https://photosize.vercel.app/';

    if (activeTool) {
      title = activeTool.preset?.title || TOOL_SEO_META[activeTool.id]?.title || (activeTool.name + ' Online Tool | PhotoSize');
      description = activeTool.preset?.description || TOOL_SEO_META[activeTool.id]?.description || activeTool.description;
      canonical = `https://photosize.vercel.app/tool/${activeTool.id}`;
    } else if (currentPage === 'blog') {
      // Blog.tsx owns listing and article metadata, including article-specific titles and descriptions.
      return;
    } else if (currentPage === 'about') {
      title = 'About PhotoSize: Our Tools and Approach | PhotoSize';
      description = 'Learn what PhotoSize does, how its image and PDF tools work, and why the project focuses on clear controls, browser processing and practical help.';
      canonical = 'https://photosize.vercel.app/about';
    } else if (currentPage === 'contact') {
      title = 'Contact PhotoSize Support: Help and Feedback | PhotoSize';
      description = 'Contact PhotoSize for tool questions, technical support, bug reports or feature suggestions. Find the support email and details for useful reports.';
      canonical = 'https://photosize.vercel.app/contact';
    } else if (currentPage === 'privacy') {
      title = 'PhotoSize Privacy Policy: Cookies, Data and Advertising';
      description = 'Read how PhotoSize handles browser-based image processing, storage, analytics, Google AdSense, third-party ad cookies and privacy choices on this site.';
      canonical = 'https://photosize.vercel.app/privacy-policy';
    } else if (currentPage === 'terms') {
      title = 'PhotoSize Terms of Service: User Rights and Site Rules';
      description = 'Review the PhotoSize terms for acceptable use, processed content, intellectual property, service availability, warranties and liability limitations.';
      canonical = 'https://photosize.vercel.app/terms';
    } else if (currentPage === 'disclaimer') {
      title = 'PhotoSize Disclaimer: Tool Accuracy, Safety and Use';
      description = 'Read the PhotoSize disclaimer about tool output, general information, external websites, availability and your responsibility to check downloaded files.';
      canonical = 'https://photosize.vercel.app/disclaimer';
    } else if (currentPage === '404') {
      title = 'Page Not Found | PhotoSize';
      description = 'The page you requested could not be found on PhotoSize.';
      canonical = 'https://photosize.vercel.app/404';
    }

    // Apply basic metadata
    document.title = title;
    
    // Update Meta Description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);

    // Fix Issue 1: Update Open Graph tags for branding consistency
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDesc = document.querySelector('meta[name="twitter:description"]');
    const ogImage = document.querySelector('meta[property="og:image"]');
    const twitterImage = document.querySelector('meta[name="twitter:image"]');

    if (ogTitle) ogTitle.setAttribute('content', title);
    if (ogDesc) ogDesc.setAttribute('content', description);
    if (twitterTitle) twitterTitle.setAttribute('content', title);
    if (twitterDesc) twitterDesc.setAttribute('content', description);

    // Keep share previews aligned with the active route.
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonical);
    if (twitterUrl) twitterUrl.setAttribute('content', canonical);

    // Unknown routes should not become search results.
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', currentPage === '404' ? 'noindex, follow' : 'index, follow');

    // Fix Issue 2: Branded OG Image
    const brandedImage = activeTool ? `https://photosize.vercel.app/og/${activeTool.id}.png` : 'https://photosize.vercel.app/og/photosize-home.png';
    if (ogImage) ogImage.setAttribute('content', brandedImage);
    if (twitterImage) twitterImage.setAttribute('content', brandedImage);

    // Update or create canonical tag
    let link: HTMLLinkElement | null = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonical);
  }, [currentPage, activeTool]);

  const acceptCookies = () => {
    writeStorage('cookie-consent', 'accepted');
    window.location.reload();
  };

  const rejectCookies = () => {
    writeStorage('cookie-consent', 'rejected');
    // Reload so any optional scripts loaded during an earlier accepted session
    // are no longer active in the new page session.
    window.location.reload();
  };

  useEffect(() => {
    if (readStorage('cookie-consent') !== 'accepted') return;
    const trackingWindow = window as Window & {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    trackingWindow.dataLayer = trackingWindow.dataLayer || [];
    trackingWindow.gtag = (...args: unknown[]) => {
      trackingWindow.dataLayer?.push(args);
    };
    trackingWindow.gtag('js', new Date());
    trackingWindow.gtag('config', 'G-E5M3FZVL7Q');
    trackingWindow.gtag('config', 'AW-16905142948');

    if (!document.getElementById('photosize-gtag-loader')) {
      const script = document.createElement('script');
      script.id = 'photosize-gtag-loader';
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=G-E5M3FZVL7Q';
      document.head.appendChild(script);
    }
  }, []);

  // Recompute the tool directory only when its actual filters change.
  const visibleTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesSection = activeSection === 'All Tools' || tool.category === activeSection;
      const matchesSearch = !query || tool.name.toLowerCase().includes(query) || tool.description.toLowerCase().includes(query);
      return matchesSection && matchesSearch;
    });
  }, [activeSection, searchQuery]);

  const navigateTo = (page: Page) => {
    const path = page === 'home' ? '/' : page === 'privacy' ? '/privacy-policy' : `/${page}`;
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setCurrentPage(page);
    setActiveTool(null);
    setActiveSection('All Tools');
    setSearchQuery('');
    setIsMenuOpen(false);
    setOpenMegaMenu(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToTool = (tool: Tool) => {
    const path = `/tool/${encodeURIComponent(tool.id)}`;
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setActiveTool(tool);
    setCurrentPage('home');
    setIsMenuOpen(false);
    setOpenMegaMenu(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Open the tool directory from any page, then scroll after the home view renders.
  const navigateToTools = (category: 'All Tools' | Category = 'All Tools') => {
    if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
    setCurrentPage('home');
    setActiveTool(null);
    setActiveSection(category);
    setSearchQuery('');
    setIsMenuOpen(false);
    setOpenMegaMenu(null);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById('all-tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  useEffect(() => {
    const handlePopState = () => {
      const route = getRouteFromLocation();
      setCurrentPage(route.page);
      setActiveTool(route.tool);
      setActiveSection('All Tools');
      setSearchQuery('');
      setIsMenuOpen(false);
      setOpenMegaMenu(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const renderTool = () => {
    if (!activeTool) return null;
    
    let component = null;
    if (activeTool.preset) {
      component = <ImageTools toolId="image-resizer" preset={activeTool.preset} />;
    } else switch (activeTool.id) {
      case 'image-compressor':
      case 'image-resizer':
      case 'image-cropper':
      case 'image-converter':
      case 'bulk-image-resizer': component = <ImageTools toolId={activeTool.id} />; break;
      case 'jpg-to-pdf': component = <JpgToPdf />; break;
      default:
        navigateTo('404');
        return null;
    }

    return (
      <ToolLayout 
        title={activeTool.name} 
        description={activeTool.description} 
        toolId={activeTool.preset ? 'image-resizer' : activeTool.id}
        onToolNavigate={navigateToTool}
        preset={activeTool.preset}
      >
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          <PrerenderHandoff />
          {component}
        </Suspense>
      </ToolLayout>
    );
  };

    const renderPage = () => {
    return (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        {activeTool ? null : <PrerenderHandoff />}
        {renderPageContent()}
      </Suspense>
    );
  };

  const renderPageContent = () => {
    if (activeTool) return renderTool();

    switch (currentPage) {
      case 'blog': return <Blog />;
      case 'about':
      case 'contact':
        return <StaticInfoPage page={currentPage} onNavigate={navigateTo} />;
      case 'privacy':
      case 'terms':
      case 'disclaimer':
        return <StaticLegalPage page={currentPage} />;
      case 'home':
        return renderHome();
      default:
        return (
          <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-12 py-20 px-4">
            <div className="relative">
              <h1 className="text-[10rem] md:text-[15rem] font-black text-slate-50 leading-none select-none">404</h1>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 md:w-40 md:h-40 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl rotate-12">
                  <Zap size={64} fill="currentColor" />
                </div>
              </div>
            </div>
            <div className="space-y-6 max-w-2xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-black text-[#1A1A3A] tracking-tight">Lost in the Digital Void?</h2>
              <p className="text-slate-500 font-medium text-lg leading-relaxed">
                The page you're looking for has vanished into thin air. Don't worry, we've got plenty of other tools to help you get back on track.
              </p>
              
              <div className="pt-8">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 font-sans">Popular Destination</h3>
                <div className="flex flex-wrap justify-center gap-4">
                  <button onClick={() => navigateTo('home')} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100">Home Hub</button>
                  <button onClick={() => navigateTo('blog')} className="px-6 py-3 bg-white text-slate-900 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors shadow-sm">Visit Blog</button>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  const renderHome = () => {
    return (
      <div className="space-y-8 pb-10">
        <section className="mx-auto max-w-4xl space-y-3 text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[.18em] text-blue-600">PHOTOSIZE IMAGE TOOLS</span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">The Right Size. Every Time.</h1>
          <p className="mx-auto max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Free online image compressor, resizer and converter for JPG, PNG and WebP. Crop images and process files in your browser for free, without signing up.
          </p>

        </section>

        <section id="all-tools" className="scroll-mt-28 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Choose an image tool</h2>
            </div>
          </div>

          {visibleTools.length ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
              {visibleTools.map((tool) => (
                <a
                  key={tool.id}
                  href={`/tool/${tool.id}`}
                  aria-label={`Open ${tool.name}`}
                  onClick={(event) => { event.preventDefault(); navigateToTool(tool); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="group flex items-center gap-4 rounded-2xl border-2 border-[#4B5563] bg-[#F3F4F6] p-4 text-left no-underline shadow-[0_4px_10px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.12)] transition-all duration-200 hover:border-[#1F2937] hover:bg-[#ECEFF3] hover:shadow-[0_9px_22px_rgba(0,0,0,0.28),0_0_0_1px_rgba(0,0,0,0.16)] focus:outline-none focus:ring-4 focus:ring-blue-200 active:scale-[0.99] sm:p-5"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm transition-transform group-hover:scale-110">
                    <img src={tool.image} alt="" aria-hidden="true" width="48" height="48" loading="lazy" decoding="async" className="h-full w-full object-contain" />
                  </span>
                  <h3 className="min-w-0 text-lg font-extrabold leading-6 tracking-tight text-[#1A1A3A] sm:text-xl">{tool.name}</h3>
                </a>
              ))}
            </div>
          ) : null}
        </section>

        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">Popular photo size presets</h2>
          <p className="text-sm leading-6 text-slate-600">Start with common print and upload dimensions. Each preset opens the resizer with the target size loaded.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {IMAGE_SIZE_PRESETS.map((preset) => (
              <a key={preset.slug} href={`/tool/${preset.slug}`} onClick={(event) => { event.preventDefault(); window.history.pushState({}, '', `/tool/${preset.slug}`); const route = getRouteFromLocation(); setActiveTool(route.tool); setCurrentPage(route.page); window.scrollTo({ top: 0, behavior: 'auto' }); }} className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/40">
                <h3 className="font-semibold text-slate-900">{preset.label}</h3>
                <p className="mt-1 text-sm text-slate-500">{preset.width} × {preset.height} px · {preset.dpi} DPI</p>
              </a>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">Why PhotoSize</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            <div><h3 className="font-semibold text-slate-900">Browser-based processing</h3><p className="mt-2 text-sm leading-6 text-slate-600">Selected image files are processed locally in your browser and are not intentionally uploaded to PhotoSize application servers.</p></div>
            <div><h3 className="font-semibold text-slate-900">Clear controls and limits</h3><p className="mt-2 text-sm leading-6 text-slate-600">Each tool explains supported formats, settings and practical file limits before you download a result.</p></div>
            <div><h3 className="font-semibold text-slate-900">Everyday image tasks</h3><p className="mt-2 text-sm leading-6 text-slate-600">Use dedicated tools for compression, dimensions, cropping, conversion, batch resizing and JPG-to-PDF work.</p></div>
          </div>
        </section>

        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">Frequently asked questions</h2>
          <div><h3 className="font-semibold text-slate-900">Are PhotoSize image tools free?</h3><p className="mt-1 text-sm leading-6 text-slate-600">The six image tools are available without creating an account. Each tool has its own file and processing limits.</p></div>
          <div><h3 className="font-semibold text-slate-900">Are my images uploaded?</h3><p className="mt-1 text-sm leading-6 text-slate-600">Image processing runs in your browser. Selected image files are not intentionally uploaded to PhotoSize application servers. Optional analytics and advertising are separate services.</p></div>
          <div><h3 className="font-semibold text-slate-900">Which formats are supported?</h3><p className="mt-1 text-sm leading-6 text-slate-600">The image tools support JPG/JPEG, PNG and WebP. Image to PDF currently accepts JPG/JPEG files only.</p></div>
        </section>

        <section className="relative isolate overflow-hidden rounded-[2rem] border border-[#DCEBFA] bg-gradient-to-br from-[#EAF5FF] via-[#F6F3FF] to-[#FFF8EC] px-5 py-9 shadow-[0_12px_35px_rgba(31,76,125,0.08)] sm:px-8 sm:py-11 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-200/30 blur-3xl dark:bg-blue-500/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-violet-200/30 blur-3xl dark:bg-violet-500/10" />
          <div className="relative mb-8 text-center sm:mb-10">
            <span className="inline-flex items-center rounded-full border border-blue-200/80 bg-white/75 px-3 py-1 text-[10px] font-bold uppercase tracking-[.18em] text-[#0066CC] shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300">Quick and simple</span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#1D1D1F] sm:text-3xl dark:text-white">How PhotoSize Works</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-300">Three simple steps to get your result.</p>
          </div>
          <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            <div className="group relative flex min-h-[154px] items-center gap-4 rounded-2xl border border-white/90 bg-white/90 p-5 shadow-[0_8px_22px_rgba(35,73,116,0.09)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(35,73,116,0.14)] sm:min-h-[220px] sm:flex-col sm:items-center sm:justify-center sm:gap-4 sm:p-6 sm:text-center dark:border-slate-700 dark:bg-slate-800/90">
              <span className="absolute right-4 top-4 text-xs font-extrabold tracking-[.16em] text-[#8BBBEA] dark:text-blue-300">01</span>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E5F2FF] to-[#F0EAFF] text-[#0066CC] shadow-inner transition-transform duration-200 group-hover:scale-105 dark:from-slate-700 dark:to-slate-700 dark:text-blue-300"><MousePointerClick size={31} strokeWidth={1.8} /></span>
              <div className="min-w-0"><h3 className="text-base font-bold tracking-tight text-[#1D1D1F] dark:text-white">Choose a tool</h3><p className="mt-1.5 text-sm leading-5 text-slate-500 dark:text-slate-300">Select the image tool you need.</p></div>
              <ArrowRight size={19} aria-hidden="true" className="ml-auto shrink-0 text-[#8BBBEA] sm:absolute sm:-right-3 sm:top-1/2 sm:z-10 sm:translate-x-1/2 sm:-translate-y-1/2 sm:rounded-full sm:bg-white sm:p-0.5 dark:sm:bg-slate-700" />
            </div>
            <div className="group relative flex min-h-[154px] items-center gap-4 rounded-2xl border border-white/90 bg-white/90 p-5 shadow-[0_8px_22px_rgba(35,73,116,0.09)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(35,73,116,0.14)] sm:min-h-[220px] sm:flex-col sm:items-center sm:justify-center sm:gap-4 sm:p-6 sm:text-center dark:border-slate-700 dark:bg-slate-800/90">
              <span className="absolute right-4 top-4 text-xs font-extrabold tracking-[.16em] text-[#8BBBEA] dark:text-blue-300">02</span>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E5F2FF] to-[#F0EAFF] text-[#0066CC] shadow-inner transition-transform duration-200 group-hover:scale-105 dark:from-slate-700 dark:to-slate-700 dark:text-blue-300"><ImagePlus size={31} strokeWidth={1.8} /></span>
              <div className="min-w-0"><h3 className="text-base font-bold tracking-tight text-[#1D1D1F] dark:text-white">Add your image</h3><p className="mt-1.5 text-sm leading-5 text-slate-500 dark:text-slate-300">Upload your file and adjust the options.</p></div>
              <ArrowRight size={19} aria-hidden="true" className="ml-auto shrink-0 text-[#8BBBEA] sm:absolute sm:-right-3 sm:top-1/2 sm:z-10 sm:translate-x-1/2 sm:-translate-y-1/2 sm:rounded-full sm:bg-white sm:p-0.5 dark:sm:bg-slate-700" />
            </div>
            <div className="group relative flex min-h-[154px] items-center gap-4 rounded-2xl border border-white/90 bg-white/90 p-5 shadow-[0_8px_22px_rgba(35,73,116,0.09)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(35,73,116,0.14)] sm:min-h-[220px] sm:flex-col sm:items-center sm:justify-center sm:gap-4 sm:p-6 sm:text-center dark:border-slate-700 dark:bg-slate-800/90">
              <span className="absolute right-4 top-4 text-xs font-extrabold tracking-[.16em] text-[#8BBBEA] dark:text-blue-300">03</span>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E5F2FF] to-[#F0EAFF] text-[#0066CC] shadow-inner transition-transform duration-200 group-hover:scale-105 dark:from-slate-700 dark:to-slate-700 dark:text-blue-300"><Download size={31} strokeWidth={1.8} /></span>
              <div className="min-w-0"><h3 className="text-base font-bold tracking-tight text-[#1D1D1F] dark:text-white">Get your result</h3><p className="mt-1.5 text-sm leading-5 text-slate-500 dark:text-slate-300">Process and download your finished file.</p></div>
            </div>
          </div>
        </section>

      </div>
    );
  };

  return (
    <div className={`min-h-screen bg-[#F8F9FF] dark:bg-slate-950 text-[#1A1A3A] dark:text-slate-100 font-sans selection:bg-indigo-100 selection:text-indigo-700 ${currentPage !== 'home' || activeTool ? 'ps-editorial-theme' : ''} ${activeTool ? 'ps-tool-page-bg' : ''}`}>
      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigateTo('home')}>
              <img
                src="/photosize-brand-icon.svg"
                alt="PhotoSize"
                width="48"
                height="48"
                className="h-12 w-12 shrink-0 rounded-2xl shadow-sm ring-1 ring-[#E8E2DA]"
              />
              <span className="text-2xl font-black tracking-tight text-[#20242B] dark:text-white">PhotoSize</span>
            </div>



            <button
              type="button"
              className="inline-flex h-9 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50 active:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
          <div id="mobile-navigation" className="fixed right-4 top-[72px] z-[60] w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col gap-1">
              <button onClick={() => navigateTo('home')} className="rounded-lg px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">Home</button>
              <button onClick={() => navigateTo('blog')} className="rounded-lg px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">Blog</button>
              <button onClick={() => navigateTo('about')} className="rounded-lg px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">About</button>
              <button onClick={() => navigateTo('contact')} className="rounded-lg px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">Contact Us</button>
            </div>
          </div>
        )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {renderPage()}
      </main>

      {/* Footer */}
      <AdUnit slot={import.meta.env.VITE_ADSENSE_SLOT_FOOTER || ""} className="max-w-7xl mx-auto px-4" />
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 py-16 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-2 space-y-6">
              <div className="flex items-center gap-2">
                <img
                  src="/photosize-brand-icon.svg"
                  alt=""
                  aria-hidden="true"
                  width="32"
                  height="32"
                  style={{ width: 32, height: 32 }}
                  className="h-8 w-8 shrink-0 rounded-lg ring-1 ring-[#E8E2DA]"
                />
                <span className="text-lg font-bold tracking-tight text-[#20242B] dark:text-white">PhotoSize</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 max-w-sm">
                PhotoSize brings simple online image utilities together in one focused, easy-to-use workspace.
              </p>
              <p className="text-[10px] text-slate-600 leading-relaxed max-w-xs">
                Disclaimer: Tools are provided as is. Processing behavior can vary by tool; review the relevant tool details before using sensitive files or information.
              </p>

            </div>
            
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white mb-6">Quick Links</h2>
              <ul className="space-y-4">
                <li><a href="/" onClick={(e) => { e.preventDefault(); navigateTo('home'); }} className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition-colors">Home Dashboard</a></li>
                <li><a href="/blog" onClick={(e) => { e.preventDefault(); navigateTo('blog'); }} className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition-colors">SEO & Tools Blog</a></li>
                <li><a href="/about" onClick={(e) => { e.preventDefault(); navigateTo('about'); }} className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition-colors">About Us</a></li>
                <li><a href="/contact" onClick={(e) => { e.preventDefault(); navigateTo('contact'); }} className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition-colors">Contact Support</a></li>
              </ul>
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white mb-6">Popular Tools</h2>
              <ul className="space-y-4 text-slate-500 dark:text-slate-400">
                {TOOLS.map((tool) => <li key={tool.id}><a href={`/tool/${tool.id}`} onClick={(e) => { e.preventDefault(); navigateToTool(tool); }} className="hover:text-indigo-600 transition-colors">{tool.name}</a></li>)}
              </ul>
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white mb-6">Legal & Resources</h2>
              <ul className="space-y-4 text-slate-500">
                <li><a href="/privacy-policy" onClick={(e) => { e.preventDefault(); navigateTo('privacy'); }} className="hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
                <li><a href="/terms" onClick={(e) => { e.preventDefault(); navigateTo('terms'); }} className="hover:text-indigo-600 transition-colors">Terms of Service</a></li>
                <li><a href="/disclaimer" onClick={(e) => { e.preventDefault(); navigateTo('disclaimer'); }} className="hover:text-indigo-600 transition-colors">Disclaimer</a></li>
                <li><button type="button" onClick={() => setShowCookieConsent(true)} className="text-left hover:text-indigo-600 transition-colors">Cookie Settings</button></li>
                <li><a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 transition-colors">XML Sitemap</a></li>
                <li><a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 transition-colors">Web Documentation</a></li>
                <li><a href="https://www.w3.org/" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 transition-colors">W3C Standards</a></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-600 dark:text-slate-300 text-sm">
              © 2026 PhotoSize. All rights reserved.
            </p>
            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300 text-sm">
              Made with <Heart size={14} className="text-rose-500 fill-rose-500" /> for the community.
            </div>
          </div>
        </div>
      </footer>

      {/* Cookie Consent */}
      {showCookieConsent && (
          <div className="fixed bottom-3 left-3 right-3 md:left-auto md:right-6 md:bottom-6 md:w-[380px] max-h-[calc(100dvh-24px)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xl rounded-2xl p-4 z-[60] space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                <Shield size={18} />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-[17px] leading-5 font-bold text-slate-900 dark:text-white">Cookie Policy</h2>
                <p className="text-[13px] leading-[1.45] text-slate-500 dark:text-slate-400">
                  Essential site storage keeps the website working. Optional analytics and advertising scripts are enabled only if you choose to accept them.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={rejectCookies}
                className="flex-1 py-2.5 px-2 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-[13px] leading-5 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-all font-sans"
              >
                Reject Optional
              </button>
              <button
                onClick={acceptCookies}
                className="flex-1 py-2.5 px-2 bg-indigo-600 text-white rounded-xl text-[13px] leading-5 font-bold shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-500 transition-all font-sans"
              >
                Accept All
              </button>
            </div>
            <button onClick={() => navigateTo('privacy')} className="text-[13px] leading-5 font-semibold text-indigo-600 hover:underline">
              Read Privacy Policy
            </button>
          </div>
        )}
    </div>
  );
}
