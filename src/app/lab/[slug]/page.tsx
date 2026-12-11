import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { allProjects } from "@/data/site";
import Navigation from "@/components/navigation/NavigationHud";
import Starfield from "@/components/space/StarField";
import Cursor from "@/components/ui/Cursor";
import { Footer } from "@/features/planets/lab/ExperimentSections";
import { Chip, Label, MaskLines, Reveal } from "@/features/planets/lab/experimentPrimitives";
import SystemGraph from "@/features/planets/lab/ExperimentGraph";
import NotFound from "@/app/not-found";
import { getSeoPage, getCanonicalUrl, shareImage } from "@/data/seo";

const Pending = () => <p className="text-muted-foreground italic font-display text-2xl">Write-up coming soon.</p>;

const CaseStudy = () => {
  const { slug } = useParams();
  const reduce = useReducedMotion();
  const p = allProjects.find((x) => x.slug === slug);
  if (!p) return <NotFound />;
  const seo = getSeoPage(`/lab/${p.slug}`);

  const list = (xs?: string[]) => xs?.length ? <ul className="space-y-3">{xs.map((d) => <li key={d} className="flex gap-3"><span className="text-primary">—</span>{d}</li>)}</ul> : null;
  const steps = [
    { t: "Overview", c: <p>{p.context ?? p.line}</p> },
    { t: "Problem", c: p.problem ? <p>{p.problem}</p> : <Pending /> },
    { t: "Architecture", c: <div className="group border border-border grid-bg p-8 sm:p-16 flex justify-center overflow-x-auto"><SystemGraph rows={p.arch} /></div> },
    { t: "Engineering", c: p.concepts.length ? <ul className="flex flex-wrap gap-2">{p.concepts.map((c) => <li key={c}><Chip>{c}</Chip></li>)}</ul> : <Pending /> },
    { t: "Implementation", c: list(p.decisions) ?? (p.approach ? <p>{p.approach}</p> : <Pending />) },
    { t: "Outcome", c: p.result ? <p>{p.result}</p> : <Pending /> },
  ];

  return (
    <motion.div initial={reduce ? false : { backgroundColor: "hsl(var(--card))" }} animate={{ backgroundColor: "hsl(var(--background))" }} transition={{ duration: 0.9 }} className="grain min-h-screen bg-background text-foreground">
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={getCanonicalUrl(seo.path)} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:url" content={getCanonicalUrl(`/lab/${p.slug}`)} />
        <meta property="og:image" content={shareImage} />
        <meta name="twitter:url" content={getCanonicalUrl(seo.path)} />
        <meta name="twitter:title" content={seo.title} />
        <meta name="twitter:description" content={seo.description} />
        <meta name="twitter:image" content={shareImage} />
      </Helmet>
      <Starfield />
      <Cursor />
      <Navigation />
      <main className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 pt-36 pb-24">
        <Link to="/" className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Back to work</Link>
        <Label className="block mt-16 text-primary">{p.category}</Label>
        <h1 className="mt-4 font-semibold uppercase tracking-[-0.055em] leading-[0.88] text-[clamp(3.4rem,13vw,12rem)]">
          <MaskLines animateNow lines={[p.name]} />
        </h1>
        <p className="mt-8 text-xl sm:text-2xl font-light text-foreground/75 max-w-2xl">{p.line}</p>
        {(p.repo || p.live) && (
          <div className="mt-10 flex flex-wrap gap-3">
            {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-border font-mono text-xs uppercase tracking-[0.14em] hover:border-foreground">GitHub <ArrowUpRight size={14} /></a>}
            {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: Open hosted project (opens in a new tab)`} className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-foreground text-background font-mono text-xs uppercase tracking-[0.14em]">Open hosted project <ArrowUpRight size={14} /></a>}
          </div>
        )}
        <ol className="mt-28 border-t border-border">
          {steps.map((s, i) => (
            <li key={s.t} className="grid md:grid-cols-12 gap-6 md:gap-10 py-14 border-b border-border">
              <div className="md:col-span-4">
                <span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")} —</span>
                <h2 className="mt-2 text-3xl sm:text-4xl font-semibold uppercase tracking-[-0.04em]">{s.t}</h2>
              </div>
              <Reveal className="md:col-span-8 text-xl text-foreground/80 font-light leading-snug">{s.c}</Reveal>
            </li>
          ))}
        </ol>
      </main>
      <Footer />
    </motion.div>
  );
};

export default CaseStudy;
