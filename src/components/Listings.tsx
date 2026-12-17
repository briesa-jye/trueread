"use client";

import { useMemo, useState } from "react";
import { LISTINGS, short } from "@/lib/data";
import { useStored } from "@/lib/store";
import { Icon } from "./Icons";
import { PriceGuideCard } from "./visuals";
import { Pill } from "./ui";
import { btnGhost, btnPrimary, input } from "./dash";

export function Listings({ onlySaved = false }: { onlySaved?: boolean }) {
  const [saved, setSaved] = useStored<string[]>("saved", LISTINGS.filter((l) => l.saved).map((l) => l.id));
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const rows = useMemo(
    () => LISTINGS.filter((l) => (!onlySaved || saved.includes(l.id)) && `${l.address} ${l.suburb} ${l.state}`.toLowerCase().includes(q.trim().toLowerCase())),
    [q, saved, onlySaved],
  );
  const active = rows.find((l) => l.id === sel) ?? rows[0];
  const toggle = (id: string) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div>
        <label className="relative block">
          <span className="sr-only">Search listings</span>
          <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search address or suburb" className={`${input} pl-11`} />
        </label>
        <ul className="mt-4 space-y-2">
          {rows.map((l) => {
            const on = active?.id === l.id;
            return (
              <li key={l.id}>
                <div className={`flex items-center gap-3 rounded-2xl border p-4 transition-colors ${on ? "border-accent bg-accent/10" : "border-line bg-bg hover:bg-tint"}`}>
                  <button type="button" onClick={() => setSel(l.id)} className="min-w-0 flex-1 text-left" aria-pressed={on}>
                    <p className="truncate font-bold">{l.address}, {l.suburb} {l.state}</p>
                    <p className="text-sm text-ink-soft">{l.advertised} · {l.type} · {l.beds} bed · {l.method}</p>
                  </button>
                  <div className="text-right">
                    <p className="font-display text-lg font-extrabold">{short(l.guide)}{l.guideHigh ? `–${short(l.guideHigh)}` : ""}</p>
                    {l.change ? <Pill tone="mercury">Down ${Math.abs(l.change) / 1000}k</Pill> : <span className="text-xs text-ink-soft">{l.checked}</span>}
                  </div>
                  <button type="button" onClick={() => toggle(l.id)} aria-label={saved.includes(l.id) ? "Remove from shortlist" : "Save to shortlist"} aria-pressed={saved.includes(l.id)} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-tint ${saved.includes(l.id) ? "text-accent" : "text-ink-soft"}`}>
                    <Icon name="bookmark" className={`h-5 w-5 ${saved.includes(l.id) ? "[&_path]:fill-current" : ""}`} />
                  </button>
                </div>
              </li>
            );
          })}
          {rows.length === 0 && <li className="rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">{onlySaved ? "Nothing saved yet. Save a home from Price guides." : `No listing matches “${q}”.`}</li>}
        </ul>
      </div>
      {active && (
        <aside className="lg:sticky lg:top-0 lg:self-start">
          <PriceGuideCard l={active} />
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => toggle(active.id)} className={`${saved.includes(active.id) ? btnGhost : btnPrimary} flex-1`}>{saved.includes(active.id) ? "Saved" : "Save to shortlist"}</button>
            <button
              type="button"
              className={btnGhost}
              onClick={async () => {
                const t = `${active.address}, ${active.suburb}: price guide ${active.guideHigh ? `$${active.guide.toLocaleString("en-AU")} to $${active.guideHigh.toLocaleString("en-AU")}` : `$${active.guide.toLocaleString("en-AU")}`}, advertised as ${active.advertised}. Via Trueread.`;
                try { await navigator.clipboard.writeText(t); } catch { /* not copied */ }
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
            >
              {copied ? "Copied" : "Copy summary"}
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
