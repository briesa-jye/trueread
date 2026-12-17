"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { HOMES, KINDS, STATES, fullAddress, lastChange, money, specs, type Home } from "@/lib/homes";
import { useSavedSearches } from "@/lib/app-state";
import { Empty, Field, Select, btnGhost, btnPrimary, input } from "./dash";
import { HomeSheet } from "./HomeSheet";
import { Pill } from "./ui";

type F = { address: string; suburb: string; state: string; kind: string; beds: string; min: string; max: string };
const EMPTY: F = { address: "", suburb: "", state: "", kind: "", beds: "", min: "", max: "" };
const num = (s: string) => {
  const t = s.trim().toLowerCase().replace(/[$,\s]/g, "");
  if (!t) return null;
  const n = parseFloat(t) * (t.endsWith("m") ? 1_000_000 : t.endsWith("k") ? 1000 : 1);
  return Number.isFinite(n) ? n : null;
};

export function applyFilters(f: F): Home[] {
  const min = num(f.min);
  const max = num(f.max);
  return HOMES.filter((h) => {
    if (f.address && !`${h.address} ${h.suburb} ${h.postcode}`.toLowerCase().includes(f.address.toLowerCase())) return false;
    if (f.suburb && !f.suburb.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean).some((s) => h.suburb.toLowerCase().includes(s))) return false;
    if (f.state && h.state !== f.state) return false;
    if (f.kind && h.kind !== f.kind) return false;
    if (f.beds && (h.beds ?? 0) < Number(f.beds)) return false;
    if (min != null && (h.guide ?? -1) < min) return false;
    if (max != null && (h.guide ?? Infinity) > max) return false;
    return true;
  });
}

export function SearchView() {
  const sp = useSearchParams();
  const init: F = { ...EMPTY, address: sp.get("q") ?? "", suburb: sp.get("suburb") ?? "", kind: sp.get("kind") ?? "", min: sp.get("min") ?? "" };
  const [draft, setDraft] = useState<F>(init);
  const [applied, setApplied] = useState<F>(init);
  const [open, setOpen] = useState<Home | null>(null);
  const [, setSaved] = useSavedSearches();
  const [savedNote, setSavedNote] = useState(false);
  const rows = useMemo(() => applyFilters(applied), [applied]);
  const filtered = JSON.stringify(applied) !== JSON.stringify(EMPTY);
  const set = (k: keyof F) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <>
      <form
        onSubmit={(e) => { e.preventDefault(); setApplied(draft); }}
        className="rounded-2xl border border-line bg-bg p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Address" hint="A street address, or part of one." className="lg:col-span-1">
            <input className={input} value={draft.address} onChange={(e) => set("address")(e.target.value)} placeholder="44 Queens Road, Five Dock" />
          </Field>
          <Field label="Suburb" hint="Separate suburbs with commas.">
            <input className={input} value={draft.suburb} onChange={(e) => set("suburb")(e.target.value)} placeholder="Kiama, Shell Cove" />
          </Field>
          <Field label="State"><Select label="State" value={draft.state} onChange={set("state")} options={[{ value: "", label: "Any" }, ...STATES.map((s) => ({ value: s, label: s }))]} /></Field>
          <Field label="Kind of home"><Select label="Kind of home" value={draft.kind} onChange={set("kind")} options={[{ value: "", label: "Any" }, ...KINDS.map((s) => ({ value: s, label: s }))]} /></Field>
          <Field label="Bedrooms"><Select label="Bedrooms" value={draft.beds} onChange={set("beds")} options={[{ value: "", label: "Any" }, ...[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n}+` }))]} /></Field>
          <Field label="Guide from"><input className={input} inputMode="numeric" value={draft.min} onChange={(e) => set("min")(e.target.value)} placeholder="$800,000" /></Field>
          <Field label="Guide to"><input className={input} inputMode="numeric" value={draft.max} onChange={(e) => set("max")(e.target.value)} placeholder="$1.5m" /></Field>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button className={btnPrimary}>Search</button>
          <button type="button" className="text-sm font-semibold underline underline-offset-4 hover:text-accent" onClick={() => { setDraft(EMPTY); setApplied(EMPTY); }}>Clear</button>
          {filtered && (
            <button
              type="button"
              className={`${btnGhost} ml-auto`}
              onClick={() => {
                const parts = [applied.address, applied.suburb, applied.state, applied.kind, applied.beds && `${applied.beds}+ bed`, applied.min && `from ${applied.min}`, applied.max && `to ${applied.max}`].filter(Boolean);
                setSaved((s) => [...s, { id: `s${Date.now()}`, label: parts.join(" · "), query: new URLSearchParams(Object.entries(applied).filter(([, v]) => v)).toString() }]);
                setSavedNote(true);
                setTimeout(() => setSavedNote(false), 1800);
              }}
            >
              {savedNote ? "Saved" : "Save this search"}
            </button>
          )}
        </div>
      </form>

      <p className="mb-3 mt-8 text-sm text-ink-soft" aria-live="polite">
        {filtered ? `${rows.length} ${rows.length === 1 ? "home matches" : "homes match"}.` : `The homes seen most recently. Showing ${rows.length} homes.`}
      </p>

      {rows.length === 0 ? (
        <Empty title="No home matches those filters">Try fewer filters, a wider guide range, or another suburb.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-bg">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b border-line text-xs text-ink-soft">
              <tr>
                {["Address", "Home", "Price guide", "Advertised", "Status", "Guide changes", "Last seen"].map((c, i) => (
                  <th key={c} scope="col" className={`px-4 py-3 font-semibold ${i === 2 || i === 5 ? "text-right" : ""}`}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((h) => {
                const c = lastChange(h);
                return (
                  <tr key={h.id} className="transition-colors hover:bg-tint/60">
                    <td className="px-4 py-3.5">
                      <button type="button" onClick={() => setOpen(h)} className="text-left font-bold underline decoration-line underline-offset-4 hover:decoration-accent">{h.address}, {h.suburb}</button>
                      <p className="text-xs text-ink-soft">{h.suburb} {h.state} {h.postcode}</p>
                    </td>
                    <td className="px-4 py-3.5 text-ink-soft">{specs(h) || "—"}</td>
                    <td className="px-4 py-3.5 text-right"><span className="font-bold">{money(h.guide)}</span>{h.guideSource && <span className="block text-xs text-ink-soft">{h.guideSource}</span>}</td>
                    <td className="px-4 py-3.5 text-ink-soft">{h.advertised}</td>
                    <td className="px-4 py-3.5">{h.status === "For sale" ? "For sale" : <Pill tone="mercury">{h.status}{h.method ? ` · ${h.method}` : ""}</Pill>}</td>
                    <td className="px-4 py-3.5 text-right">{c ? <span className={`font-bold ${c.pct! < 0 ? "text-mercury" : "text-accent"}`}>{c.pct! < 0 ? "▼" : "▲"} {Math.abs(c.pct!).toFixed(1)}%</span> : <span className="text-ink-soft">None</span>}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-ink-soft">{h.lastSeen}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {open && <HomeSheet home={open} onClose={() => setOpen(null)} />}
      <span className="hidden">{fullAddress(HOMES[0])}</span>
    </>
  );
}
