"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { HOMES, KINDS, STATES, fullAddress, money, percentile, type Home } from "@/lib/homes";
import { Card, Choice, Field, Select, btnPrimary, input } from "./dash";
import { HomeSheet } from "./HomeSheet";

type Win = "7" | "30" | "90";
type Dir = "both" | "up" | "down";
type Q = { suburb: string; state: string; kind: string; win: Win; dir: Dir };
const signed = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(1)}%`;

export function ChangesView() {
  const sp = useSearchParams();
  const [draft, setDraft] = useState<Q>({ suburb: sp.get("suburb") ?? "", state: "", kind: "", win: "30", dir: sp.get("dir") === "down" ? "down" : sp.get("dir") === "up" ? "up" : "both" });
  const [q, setQ] = useState(draft);
  const [open, setOpen] = useState<Home | null>(null);

  const moves = useMemo(() => {
    const subs = q.suburb.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
    return HOMES.filter((h) => (!subs.length || subs.some((s) => h.suburb.toLowerCase().includes(s))) && (!q.state || h.state === q.state) && (!q.kind || h.kind === q.kind))
      .flatMap((h) => h.history.filter((e) => e.pct != null && e.daysAgo <= Number(q.win)).slice(0, 1).map((e) => ({ h, pct: e.pct as number, date: e.date })))
      .filter((m) => (q.dir === "both" ? true : q.dir === "up" ? m.pct > 0 : m.pct < 0));
  }, [q]);

  const pcts = moves.map((m) => m.pct).sort((a, b) => a - b);
  const ups = moves.filter((m) => m.pct > 0);
  const downs = moves.filter((m) => m.pct < 0);
  const P = [0.1, 0.25, 0.5, 0.75, 0.9].map((p) => percentile(pcts, p));
  const lo = pcts[0] ?? 0;
  const hi = pcts[pcts.length - 1] ?? 0;
  const span = Math.max(1, hi - lo);
  const pos = (v: number) => `${((v - lo) / span) * 100}%`;
  const rises = [...ups].sort((a, b) => b.pct - a.pct).slice(0, 5);
  const drops = [...downs].sort((a, b) => a.pct - b.pct).slice(0, 5);
  const area = q.suburb.trim() || (q.state ? q.state : "Everywhere Trueread has recorded");

  const list = (rows: typeof rises, empty: string) =>
    rows.length === 0 ? <p className="text-sm text-ink-soft">{empty}</p> : (
      <ul className="divide-y divide-line">
        {rows.map((m) => (
          <li key={m.h.id}>
            <button type="button" onClick={() => setOpen(m.h)} className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-accent">
              <span className="min-w-0"><span className="block truncate text-sm font-bold">{fullAddress(m.h)}</span><span className="text-xs text-ink-soft">{money(m.h.guide)} · {m.date}</span></span>
              <span className={`shrink-0 font-display text-lg font-extrabold ${m.pct < 0 ? "text-mercury" : "text-accent"}`}>{m.pct < 0 ? "▼" : "▲"} {Math.abs(m.pct).toFixed(1)}%</span>
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); setQ(draft); }} className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
          <Field label="Suburb, or several" hint="Separate suburbs with commas. Leave empty for everywhere."><input className={input} value={draft.suburb} onChange={(e) => setDraft({ ...draft, suburb: e.target.value })} placeholder="Five Dock, Abbotsford" /></Field>
          <Field label="State"><Select label="State" value={draft.state} onChange={(v) => setDraft({ ...draft, state: v })} options={[{ value: "", label: "Any" }, ...STATES.map((s) => ({ value: s, label: s }))]} /></Field>
          <Field label="Kind of home"><Select label="Kind of home" value={draft.kind} onChange={(v) => setDraft({ ...draft, kind: v })} options={[{ value: "", label: "Any" }, ...KINDS.map((s) => ({ value: s, label: s }))]} /></Field>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div><p className="mb-2 text-xs font-semibold text-ink-soft">Over the last</p><Choice<Win> label="Over the last" value={draft.win} onChange={(v) => setDraft({ ...draft, win: v })} options={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }, { value: "90", label: "90 days" }]} /></div>
          <div><p className="mb-2 text-xs font-semibold text-ink-soft">Show</p><Choice<Dir> label="Show" value={draft.dir} onChange={(v) => setDraft({ ...draft, dir: v })} options={[{ value: "both", label: "Up and down" }, { value: "up", label: "Up" }, { value: "down", label: "Down" }]} /></div>
        </div>
        <button className={`${btnPrimary} mt-5`}>Show changes</button>
      </form>

      <h2 className="mt-10 border-b border-line pb-3 font-display text-lg font-extrabold">The area: {area}</h2>
      <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-bg lg:grid-cols-4 [&>div]:p-5 [&>div:not(:first-child)]:border-l [&>div]:border-line max-lg:[&>div:nth-child(3)]:border-l-0 max-lg:[&>div:nth-child(n+3)]:border-t">
        <div><p className="text-xs text-ink-soft">Guides that changed</p><p className="mt-1 font-display text-3xl font-extrabold">{moves.length}</p><p className="mt-1 text-xs text-ink-soft">in the last {q.win} days</p></div>
        <div><p className="text-xs text-ink-soft">Went up</p><p className="mt-1 font-display text-3xl font-extrabold text-accent">▲ {ups.length}</p></div>
        <div><p className="text-xs text-ink-soft">Went down</p><p className="mt-1 font-display text-3xl font-extrabold text-mercury">▼ {downs.length}</p></div>
        <div><p className="text-xs text-ink-soft">Median change</p><p className={`mt-1 font-display text-3xl font-extrabold ${P[2] < 0 ? "text-mercury" : "text-accent"}`}>{moves.length ? `${P[2] < 0 ? "▼" : "▲"} ${signed(P[2])}` : "—"}</p><p className="mt-1 text-xs text-ink-soft">{moves.length ? "half moved more, half less" : "Nothing moved"}</p></div>
      </div>

      {moves.length > 0 && (
        <Card className="mt-6" title="Spread · 10th to 90th percentile">
          <div className="relative mx-2 mt-4 h-8">
            <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
            <div className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-accent/40" style={{ left: pos(P[0]), right: `calc(100% - ${pos(P[4])})` }} />
            <div className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-accent" style={{ left: pos(P[1]), right: `calc(100% - ${pos(P[3])})` }} />
            <div className="absolute top-1/2 h-6 w-0.5 -translate-y-1/2 bg-ink" style={{ left: pos(P[2]) }} title="Median" />
            {lo < 0 && hi > 0 && <div className="absolute top-1/2 h-4 w-px -translate-y-1/2 bg-ink-soft" style={{ left: pos(0) }} title="No change" />}
          </div>
          <div className="mx-2 flex justify-between font-mono text-[11px] text-ink-soft"><span>{signed(P[0])}</span><span>{signed(P[4])}</span></div>
          <dl className="mt-4 divide-y divide-line text-sm">
            {[["10th percentile", P[0]], ["25th percentile", P[1]], ["Median", P[2]], ["75th percentile", P[3]], ["90th percentile", P[4]]].map(([k, v]) => (
              <div key={k as string} className="flex justify-between py-2.5"><dt className="text-ink-soft">{k}</dt><dd className="font-mono">{signed(v as number)}</dd></div>
            ))}
          </dl>
        </Card>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section><h2 className="border-b border-line pb-3 font-display text-lg font-extrabold">Biggest rises</h2><div className="mt-2">{list(rises, "No guides went up in this window.")}</div></section>
        <section><h2 className="border-b border-line pb-3 font-display text-lg font-extrabold">Biggest drops</h2><div className="mt-2">{list(drops, "No guides went down in this window.")}</div></section>
      </div>
      {open && <HomeSheet home={open} onClose={() => setOpen(null)} />}
    </>
  );
}
