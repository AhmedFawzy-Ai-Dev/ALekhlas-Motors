interface LegalSection {
  h: string;
  p: string;
}

interface LegalArticleProps {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: readonly LegalSection[];
}

/** Shared presentational layout for the Privacy and Terms pages. */
export function LegalArticle({ eyebrow, title, updated, intro, sections }: LegalArticleProps) {
  return (
    <>
      <section className="border-b border-brand-blue bg-midnight-navy py-12 text-on-dark-surface">
        <div className="mx-auto flex max-w-3xl flex-col gap-gutter-xs px-page-margin-mobile sm:px-page-margin-desktop">
          <span className="font-label text-label-md uppercase text-ice-blue">{eyebrow}</span>
          <h1 className="font-display text-display-md-mobile uppercase sm:text-display-md">{title}</h1>
          <p className="font-body text-body-sm text-on-dark-surface-muted">{updated}</p>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-page-margin-mobile py-section-sm sm:px-page-margin-desktop">
        <p className="font-body text-body-md leading-relaxed text-on-surface-variant">{intro}</p>
        <div className="mt-gutter-lg flex flex-col gap-gutter-lg">
          {sections.map((s) => (
            <section key={s.h} className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-lg uppercase text-brand-blue">{s.h}</h2>
              <p className="font-body text-body-md leading-relaxed text-on-surface">{s.p}</p>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
