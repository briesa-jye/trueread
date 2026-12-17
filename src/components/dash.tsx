import type { ReactNode } from "react";

export function PageHead({ title, lead, actions }: { title: string; lead?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-ink-soft">{lead}</p>}
      </div>
      {actions && <div className="app-actions flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-bg p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-bg p-5">
      <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">{value}</p>
      {note && <p className="mt-1 text-xs text-ink-soft">{note}</p>}
    </div>
  );
}

export const btn = "inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-colors";
export const btnPrimary = `${btn} bg-accent text-[#0d0d0e] hover:brightness-105`;
export const btnGhost = `${btn} border border-line bg-surface hover:bg-tint`;
export const input = "h-11 w-full rounded-xl border border-line bg-bg px-4 text-base focus:border-accent focus:ring-2 focus:ring-accent/30";

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="mb-8 flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold ${value === t.id ? "border-accent text-ink" : "border-transparent text-ink-soft hover:text-ink"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
