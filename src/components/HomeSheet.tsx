"use client";

import { useEffect } from "react";
import { fullAddress, money, specs, type Home } from "@/lib/homes";
import { useLists } from "@/lib/app-state";
import { Icon } from "./Icons";
import { Pill } from "./ui";
import { btnGhost } from "./dash";

/** The side panel for one home: its guide, its history, and which lists it is on. */
export function HomeSheet({ home, onClose }: { home: Home; onClose: () => void }) {
  const [lists, setLists] = useLists();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  const toggle = (id: string) =>
    setLists((ls) => ls.map((l) => (l.id === id ? { ...l, homes: l.homes.includes(home.id) ? l.homes.filter((x) => x !== home.id) : [...l.homes, home.id] } : l)));
  const prices = home.history.map((e) => e.guide);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={fullAddress(home)}>
      <button type="button" aria-label="Close" className="absolute inset-0 bg-overlay" onClick={onClose} />
      <aside className="rise absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto border-l border-line bg-surface p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{home.status}{home.method ? ` · ${home.method}` : ""}</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight">{fullAddress(home)}</h2>
            <p className="mt-1 text-sm text-ink-soft">{specs(home) || "Details not in the ad"}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-tint"><Icon name="close" className="h-5 w-5" /></button>
        </div>

        <div className="mt-6 rounded-2xl bg-accent/15 p-5">
          <p className="eyebrow">Price guide</p>
          <p className="mt-1 font-display text-4xl font-extrabold tracking-tight">{money(home.guide)}</p>
          <p className="mt-1 text-xs text-ink-soft">{home.guideSource ?? "No price guide recorded for this home yet"}</p>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-tint p-3"><dt className="text-xs text-ink-soft">Advertised</dt><dd className="font-bold">{home.advertised}</dd></div>
          <div className="rounded-xl bg-tint p-3"><dt className="text-xs text-ink-soft">Last seen</dt><dd className="font-bold">{home.lastSeen}</dd></div>
        </dl>

        <h3 className="mb-3 mt-8 font-mono text-[11px] uppercase tracking-widest text-ink-soft">How the guide has moved</h3>
        {home.history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-4 text-sm text-ink-soft">The guide hasn’t moved since Trueread first saw this home.</p>
        ) : (
          <>
            {home.history.length > 1 && (
              <svg viewBox="0 0 200 60" className="mb-4 h-16 w-full" role="img" aria-label="Price guide over time">
                <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={home.history.map((e, i) => `${(i / (home.history.length - 1)) * 190 + 5},${54 - ((e.guide - lo) / Math.max(1, hi - lo)) * 48}`).join(" ")} />
                {home.history.map((e, i) => <circle key={i} cx={(i / (home.history.length - 1)) * 190 + 5} cy={54 - ((e.guide - lo) / Math.max(1, hi - lo)) * 48} r="3.5" fill="var(--accent)" />)}
              </svg>
            )}
            <ol className="space-y-3">
              {[...home.history].reverse().map((e) => (
                <li key={e.date} className="flex items-center justify-between rounded-xl border border-line p-3 text-sm">
                  <span className="text-ink-soft">{e.date}</span>
                  <span className="font-bold">{money(e.guide)}</span>
                  {e.pct != null ? <Pill tone={e.pct < 0 ? "mercury" : "accent"}>{e.pct < 0 ? "▼" : "▲"} {Math.abs(e.pct).toFixed(1)}%</Pill> : <Pill>First seen</Pill>}
                </li>
              ))}
            </ol>
          </>
        )}

        <h3 className="mb-3 mt-8 font-mono text-[11px] uppercase tracking-widest text-ink-soft">Add to a list</h3>
        <div className="flex flex-wrap gap-2">
          {lists.map((l) => {
            const on = l.homes.includes(home.id);
            return (
              <button key={l.id} type="button" aria-pressed={on} onClick={() => toggle(l.id)} className={`flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${on ? "border-accent bg-accent/20" : "border-line hover:bg-tint"}`}>
                {on && <Icon name="check" className="h-4 w-4" />} {l.name}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={onClose} className={`${btnGhost} mt-8 w-full`}>Done</button>
      </aside>
    </div>
  );
}
