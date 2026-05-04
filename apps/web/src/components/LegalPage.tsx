import { Nav } from './Nav';
import { Footer } from './Footer';

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: [string, string][] }) {
  return (
    <>
      <Nav />
      <article className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="text-4xl font-bold mb-2">{title}</h1>
        <p className="text-ink-mute text-sm">Effective date: {new Date().toLocaleDateString('en-IN')}</p>
        <p className="text-ink-dim mt-6 leading-relaxed">{intro}</p>
        <div className="mt-10 space-y-8">
          {sections.map(([h, b]) => (
            <section key={h}>
              <h2 className="text-xl font-semibold text-ink">{h}</h2>
              <p className="text-ink-dim mt-2 leading-relaxed whitespace-pre-line">{b}</p>
            </section>
          ))}
        </div>
        <p className="mt-10 text-ink-mute text-sm">Provisional draft. Final version pending counsel sign-off.</p>
      </article>
      <Footer />
    </>
  );
}
