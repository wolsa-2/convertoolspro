import { STATIC_PAGES_CONTENT } from '../content';

type StaticLegalPageProps = {
  page: 'privacy' | 'terms' | 'disclaimer';
};

export default function StaticLegalPage({ page }: StaticLegalPageProps) {
  const className = page === 'privacy'
    ? 'prose prose-indigo prose-lg max-w-none text-slate-600 leading-relaxed space-y-6'
    : page === 'terms'
      ? 'prose prose-indigo prose-lg max-w-none text-slate-600 dark:text-slate-400 leading-relaxed space-y-6'
      : 'prose prose-indigo prose-lg dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 leading-relaxed space-y-6';

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-12">
      <div
        className={className}
        dangerouslySetInnerHTML={{ __html: STATIC_PAGES_CONTENT[page] }}
      />
    </div>
  );
}
