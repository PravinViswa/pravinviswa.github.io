import { Brackets, mono, serif } from "@/lib/animations";

/** Shared building blocks for planet pages. */
export const Panel = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`relative border border-border bg-background/70 backdrop-blur-md p-5 sm:p-7 ${className}`}>
    <Brackets />
    {children}
  </div>
);

export const Label = ({ children }: { children: React.ReactNode }) => <p className={`${mono} text-primary text-[0.58rem]`}>{children}</p>;
export const Bullets = ({ items }: { items: string[] }) => (
  <ul className="mt-4 space-y-1.5 text-sm text-foreground/70">{items.map((w) => <li key={w} className="flex gap-3"><span className="text-primary">›</span>{w}</li>)}</ul>
);
export const Quote = ({ children }: { children: React.ReactNode }) => (
  <blockquote className={`${serif} border-l-2 border-primary pl-5 text-[clamp(1.4rem,3vw,2.2rem)] text-foreground/90`}>{children}</blockquote>
);
