import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowLeft } from "lucide-react";

const TITLE = "Page Not Found | Pravin Viswa | Portfolio | Personal Website";
const DESCRIPTION =
  "The page you're looking for doesn't exist. Head back to Pravin Viswa's portfolio to explore his projects and get in touch.";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen flex items-center justify-center px-6">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="robots" content="noindex" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
      </Helmet>

      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/[0.06] rounded-full blur-[120px]" />
      </div>

      <main className="relative z-10 text-center max-w-md">
        <div className="flex items-center justify-center gap-2.5 font-mono text-[0.72rem] tracking-[0.14em] uppercase text-secondary mb-5">
          <span className="h-px w-9 bg-secondary/60" />
          Error 404
          <span className="h-px w-9 bg-secondary/60" />
        </div>
        <h1 className="font-display text-[clamp(2.4rem,6vw,3.6rem)] leading-[1.05] mb-4">
          Lost in the <em className="text-primary italic">void</em>
        </h1>
        <p className="text-muted-foreground font-light leading-relaxed mb-8">
          The page <code className="font-mono text-sm text-foreground">{location.pathname}</code> doesn't exist.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md text-sm font-semibold bg-primary text-primary-foreground border-[1.5px] border-primary hover:bg-primary/85 transition-all"
        >
          <ArrowLeft size={15} /> Back to home
        </Link>
      </main>
    </div>
  );
};

export default NotFound;
