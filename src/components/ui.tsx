import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icons";

export function Btn({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all hover:-translate-y-px";
  const look =
    variant === "primary"
      ? "bg-accent text-[#0d0d0e] hover:brightness-105"
      : "border border-line bg-surface text-ink hover:bg-tint";
  return (
    <Link href={href} className={`${base} ${look} ${className}`}>
      {children}
    </Link>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Heading({ eyebrow, title, lead, center }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl">{title}</h2>
      {lead && <p className="mt-4 text-lg text-ink-soft">{lead}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, lead, children }: { eyebrow: string; title: ReactNode; lead: ReactNode; children?: ReactNode }) {
  return (
    <section className="border-b border-line">
      <Container className="py-16 sm:py-24">
        <p className="eyebrow rise mb-5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {eyebrow}
        </p>
        <h1 className="rise rise-2 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">{title}</h1>
        <p className="rise rise-3 mt-6 max-w-2xl text-lg text-ink-soft sm:text-xl">{lead}</p>
        {children && <div className="rise rise-3 mt-8 flex flex-wrap items-center gap-3">{children}</div>}
      </Container>
    </section>
  );
}

export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-3">
      {items.map((s, i) => (
        <li key={s} className="rounded-2xl border border-line bg-surface p-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/20 font-mono text-sm font-medium">{i + 1}</span>
          <p className="mt-4 font-semibold">{s}</p>
        </li>
      ))}
    </ol>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {items.map((f) => (
        <details key={f.q} className="group px-6 py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
            {f.q}
            <Icon name="down" className="h-5 w-5 shrink-0 text-ink-soft transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Pill({ children, tone = "tint" }: { children: ReactNode; tone?: "tint" | "accent" | "mercury" }) {
  const t = tone === "accent" ? "bg-accent/20 text-ink" : tone === "mercury" ? "bg-mercury/15 text-mercury" : "bg-tint text-ink-soft";
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${t}`}>{children}</span>;
}
