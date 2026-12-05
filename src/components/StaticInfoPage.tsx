import { ArrowRight, Camera, Code, FileText, Heart, Image as ImageIcon, Info, Mail, Shield, Zap } from 'lucide-react';

type StaticInfoPageProps = {
  page: 'about' | 'contact';
  onNavigate: (page: 'home' | 'contact') => void;
};

export default function StaticInfoPage({ page, onNavigate }: StaticInfoPageProps) {
  switch (page) {
      case 'about':
        return (
          <div className="bg-[#F0F5FA] text-[#0F172A]">
            <section className="relative isolate overflow-hidden rounded-[30px] border border-[#D7E3F0] bg-[#F0F5FA] px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
              <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-[#2563EB]/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 h-72 w-72 rounded-full bg-[#2563EB]/[0.07] blur-3xl" />
              <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E3F0] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#5B626B]"><Info size={14} className="text-[#06B6D4]"/> About PhotoSize</span>
                  <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.04] tracking-[-.05em] text-[#0F172A] sm:text-5xl lg:text-6xl">A little less digital clutter. <span className="text-[#1D4ED8]">A lot more done.</span></h1>
                  <p className="mt-5 max-w-xl text-base leading-8 text-[#475569] sm:text-lg">PhotoSize brings useful image, PDF and everyday digital tools into one straightforward workspace—so common tasks take fewer steps.</p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <button onClick={() => onNavigate('home')} className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1D4ED8]">Explore tools <ArrowRight size={16}/></button>
                    <button onClick={() => onNavigate('contact')} className="inline-flex items-center gap-2 rounded-xl border border-[#D7E3F0] bg-white px-5 py-3 text-sm font-bold text-[#334155] transition hover:border-[#06B6D4] hover:text-[#1D4ED8]">Get in touch</button>
                  </div>
                </div>
                <div className="rounded-[26px] border border-[#D7E3F0] bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex items-center justify-between gap-3 border-b border-[#E2EAF3] pb-4">
                    <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#1D4ED8]"><ImageIcon size={22}/></span><div><p className="font-bold text-[#0F172A]">PhotoSize</p><p className="text-xs text-[#475569]">Your everyday utility workspace</p></div></div>
                    <span className="rounded-full bg-[#EAF2FF] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#1D4ED8]">Simple by design</span>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#F0F5FA] p-4"><Camera className="text-[#1D4ED8]" size={22}/><p className="mt-3 font-bold text-[#0F172A]">Image tools</p><p className="mt-1 text-xs leading-5 text-[#475569]">Resize, convert and prepare images</p></div>
                    <div className="rounded-2xl bg-[#F0F5FA] p-4"><FileText className="text-[#1D4ED8]" size={22}/><p className="mt-3 font-bold text-[#0F172A]">PDF tools</p><p className="mt-1 text-xs leading-5 text-[#475569]">Handle everyday documents</p></div>
                    <div className="rounded-2xl bg-[#F0F5FA] p-4"><Code className="text-[#1D4ED8]" size={22}/><p className="mt-3 font-bold text-[#0F172A]">Batch tools</p><p className="mt-1 text-xs leading-5 text-[#475569]">Resize multiple images in one workflow</p></div>
                    <div className="rounded-2xl bg-[#F0F5FA] p-4"><Shield className="text-[#1D4ED8]" size={22}/><p className="mt-3 font-bold text-[#0F172A]">Privacy aware</p><p className="mt-1 text-xs leading-5 text-[#475569]">Processing details made clear</p></div>
                  </div>
                </div>
              </div>
            </section>

            <section className="py-14 sm:py-16">
              <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-widest text-[#1D4ED8]">Why PhotoSize exists</p><h2 className="mt-2 text-3xl font-bold tracking-[-.04em] text-[#0F172A] sm:text-4xl">Useful tools. Less friction.</h2><p className="mt-4 text-base leading-7 text-[#475569]">Helpful digital utilities should be easy to find, straightforward to use and accessible without unnecessary complexity.</p></div>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                <article className="rounded-[24px] border border-[#D7E3F0] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-lg"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#1D4ED8]"><Zap size={22}/></span><h3 className="mt-4 text-lg font-bold text-[#0F172A]">Our mission</h3><p className="mt-2 text-sm leading-7 text-[#475569]">Bring practical tools for creators, students, developers and everyday users into one accessible workspace—without making simple tasks feel complicated.</p></article>
                <article className="rounded-[24px] border border-[#D7E3F0] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-lg"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#1D4ED8]"><Shield size={22}/></span><h3 className="mt-4 text-lg font-bold text-[#0F172A]">Privacy matters</h3><p className="mt-2 text-sm leading-7 text-[#475569]">We favour browser-based processing wherever a tool supports it. Check each tool's details for its specific processing behaviour before using sensitive files.</p></article>
                <article className="rounded-[24px] border border-[#D7E3F0] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-lg"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#1D4ED8]"><Heart size={22}/></span><h3 className="mt-4 text-lg font-bold text-[#0F172A]">Built with purpose</h3><p className="mt-2 text-sm leading-7 text-[#475569]">PhotoSize began as an independent project to make common digital tasks feel more organised, approachable and less scattered across the web.</p></article>
              </div>
            </section>

            <section className="rounded-[28px] border border-[#D7E3F0] bg-white px-6 py-9 sm:px-10 sm:py-12">
              <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
                <div><p className="text-xs font-bold uppercase tracking-widest text-[#1D4ED8]">The story</p><h2 className="mt-2 text-3xl font-bold leading-tight tracking-[-.04em] text-[#0F172A] sm:text-4xl">Made to make everyday work feel easier.</h2></div>
                <div className="space-y-4 text-sm leading-7 text-[#475569]"><p>Too many everyday tasks require opening a different website, learning a new interface or navigating unnecessary steps. PhotoSize brings those small but frequent jobs into one consistent place.</p><p>We keep improving the experience, refining existing tools and adding practical guides based on what people need. The goal is not to add features for the sake of a longer list—it is to make the tools genuinely useful.</p></div>
              </div>
            </section>

            <section className="py-14 sm:py-16">
              <div className="overflow-hidden rounded-[28px] bg-[#0F172A] px-6 py-8 text-white sm:px-10 sm:py-10">
                <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div><p className="text-xs font-bold uppercase tracking-widest text-[#67E8F9]">The creator</p><h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">An independent project, built with care.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-[#D4D6D9]">PhotoSize was created by <strong className="text-white">Shivam Kumar</strong>, with a focus on clean design, intuitive user experiences and practical technical solutions. The project continues to evolve through iteration and user feedback.</p></div>
                  <div className="photosize-about-creator-badge flex h-20 w-20 items-center justify-center rounded-3xl border border-white/15 bg-white/10 text-3xl font-black sm:h-24 sm:w-24">SK</div>
                </div>
              </div>
              <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-[24px] border border-[#D7E3F0] bg-[#F0F5FA] p-6 sm:flex-row sm:items-center"><div><h3 className="text-lg font-bold text-[#0F172A]">Have an idea or feedback?</h3><p className="mt-1 text-sm text-[#475569]">Tell us what would make PhotoSize more useful.</p></div><button onClick={() => onNavigate('contact')} className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1D4ED8]">Contact us <ArrowRight size={16}/></button></div>
            </section>
          </div>
        );
      case 'contact':
        return (
          <div className="mx-auto max-w-7xl px-5 py-8 text-[#0F172A] sm:px-8 sm:py-12">
            <section className="relative isolate overflow-hidden rounded-[30px] border border-[#D7E3F0] bg-[#F0F5FA] px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
              <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-[#2563EB]/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 h-72 w-72 rounded-full bg-[#2563EB]/[0.07] blur-3xl" />
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E3F0] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#5B626B]"><Mail size={14} className="text-[#06B6D4]"/> Contact PhotoSize</span>
                <h1 className="mt-6 text-4xl font-bold leading-[1.04] tracking-[-.05em] text-[#0F172A] sm:text-5xl lg:text-6xl">Let’s make your <span className="text-[#1D4ED8]">experience better.</span></h1>
                <p className="mt-5 max-w-2xl text-base leading-8 text-[#475569] sm:text-lg">Have a question, found a bug, or want to suggest a useful tool? We’d like to hear from you. Choose the contact option below and tell us how we can help.</p>
              </div>
            </section>

            <section className="grid gap-5 py-10 md:grid-cols-[1.15fr_.85fr] sm:py-12">
              <article className="rounded-[26px] border border-[#D7E3F0] bg-white p-6 shadow-sm sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#1D4ED8]"><Mail size={24}/></span>
                <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#1D4ED8]">Email support</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">We’re just an email away.</h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-[#475569]">For general questions, technical support, feedback or new tool suggestions, send us a message. Please include enough detail so we can understand and respond to your request.</p>
                <a href="mailto:b605649@gmail.com" className="mt-6 inline-flex max-w-full items-center gap-2 break-all rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#E95B3F]">b605649@gmail.com <ArrowRight size={16}/></a>
              </article>

              <article className="rounded-[26px] border border-[#D7E3F0] bg-[#F0F5FA] p-6 sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#1D4ED8]"><Info size={24}/></span>
                <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#1D4ED8]">What to expect</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">Response time</h2>
                <p className="mt-3 text-sm leading-7 text-[#475569]">PhotoSize operates on India Standard Time (IST). We typically respond to inquiries within 24–48 hours.</p>
                <div className="mt-5 rounded-2xl border border-[#D7E3F0] bg-white p-4"><p className="text-xs font-bold uppercase tracking-wide text-[#475569]">Helpful tip</p><p className="mt-1 text-sm leading-6 text-[#475569]">Reporting a bug? Mention the tool name, what you were trying to do and what happened.</p></div>
              </article>
            </section>

            <section className="photosize-contact-cta rounded-[26px] bg-[#0F172A] px-6 py-8 text-white sm:px-9 sm:py-10">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="photosize-contact-eyebrow text-xs font-bold uppercase tracking-widest">Your feedback matters</p><h2 className="mt-2 text-2xl font-bold tracking-tight">Help us make PhotoSize more useful.</h2><p className="mt-2 max-w-2xl photosize-contact-copy text-sm leading-7">Every thoughtful suggestion helps us improve the tools and experience.</p></div>
                <a href="mailto:b605649@gmail.com" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#E95B3F]">Send feedback <ArrowRight size={16}/></a>
              </div>
            </section>
          </div>
        );
      default:
        return null;
  }
}
