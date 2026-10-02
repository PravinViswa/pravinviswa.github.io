import { giant, mono } from "@/lib/animations";

/** Kicker + giant title used at the top of every planet page. */
export const Title = ({ kicker, lines, sub }: { kicker: string; lines: React.ReactNode; sub?: string }) => (
  <header className="mb-10 sm:mb-14">
    <p className={`${mono} text-primary`}>{kicker}</p>
    <h2 className={`${giant} mt-4 text-[clamp(2.6rem,8vw,7rem)]`}>{lines}</h2>
    {sub && <p className={`${mono} mt-4 text-muted-foreground`}>{sub}</p>}
  </header>
);

export default Title;
