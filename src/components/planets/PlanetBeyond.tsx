import { beyond, identity } from "@/data/beyond";
import type { PlanetId } from "@/data/planets";
import { mono } from "@/lib/animations";
import { Label, Panel, Quote } from "./PlanetShell";

/** Personal, curiosity-driven sections shown after each planet's main content. */
const PlanetBeyond = ({ id, last }: { id: PlanetId; last?: boolean }) => {
  const b = beyond[id];
  return (
    <section className="mt-20 space-y-12" aria-label="More on this planet">
      <p className={`${mono} text-muted-foreground`}>The question here · <span className="text-primary">“{b.question}”</span></p>
      {b.sections.map((s) => (
        <div key={s.label}>
          {s.kind === "quote" ? (
            <div className="max-w-3xl"><Label>{s.label}</Label><div className="mt-4"><Quote>{s.text}</Quote></div></div>
          ) : s.kind === "cards" ? (
            <>
              <Label>{s.label}</Label>
              <ul className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {s.items.map((c) => <li key={c.t}><Panel className="h-full"><p className="text-lg uppercase tracking-tight">{c.t}</p><p className="mt-2 text-sm text-foreground/65">{c.d}</p></Panel></li>)}
              </ul>
            </>
          ) : s.kind === "flow" ? (
            <>
              <Label>{s.label}</Label>
              <ol className={`${mono} mt-4 flex flex-wrap items-center gap-2 text-[0.6rem]`}>
                {s.items.map((t, i) => <li key={t} className="flex items-center gap-2"><span className="border border-border px-2.5 py-1.5 text-foreground/80">{t}</span>{i < s.items.length - 1 && <span className="text-primary">→</span>}</li>)}
              </ol>
              {s.note && <p className="mt-4 text-foreground/65">{s.note}</p>}
            </>
          ) : (
            <>
              <Label>{s.label}</Label>
              {s.note && <p className="mt-2 text-foreground/65">{s.note}</p>}
              <ul className={`${mono} mt-4 flex flex-wrap gap-2 text-[0.58rem]`}>{s.items.map((t) => <li key={t} className="border border-border px-2.5 py-1.5 text-foreground/75">{t}</li>)}</ul>
            </>
          )}
        </div>
      ))}
      {last && <div className="text-center pt-6"><p className="text-[clamp(1.6rem,4vw,3rem)] font-semibold uppercase tracking-tight">{identity.line}</p><p className="mt-2 text-foreground/65">{identity.sub}</p></div>}
    </section>
  );
};

export default PlanetBeyond;
