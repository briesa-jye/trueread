"use client";

import { useState } from "react";
import { FORECAST_DAYS, HOURS, ROSTER, VENUES, dayTotals } from "@/lib/data";
import { useStored } from "@/lib/store";
import { Card, Stat, btnGhost, btnPrimary, input } from "./dash";
import { HourChart } from "./visuals";
import { Pill } from "./ui";

const pct = (f: number, u: number) => Math.round(((f - u) / u) * 100);

export function Forecast() {
  const [i, setI] = useState(0);
  const d = FORECAST_DAYS[i];
  // each day reuses the sample hourly shape, scaled to that day's forecast and usual totals
  const base = dayTotals(HOURS);
  const hours = HOURS.map((h) => ({ ...h, usual: Math.round((h.usual / base.usual) * d.usual), forecast: Math.round((h.forecast / base.forecast) * d.forecast) }));
  const c = pct(d.forecast, d.usual);
  return (
    <>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2" role="tablist" aria-label="Day">
        {FORECAST_DAYS.map((x, n) => {
          const p = pct(x.forecast, x.usual);
          return (
            <button key={x.label} role="tab" aria-selected={n === i} onClick={() => setI(n)} className={`rounded-2xl border p-2 text-center transition-colors sm:p-3 ${n === i ? "border-accent bg-accent/15" : "border-line bg-bg hover:bg-tint"}`}>
              <p className="font-mono text-[11px] uppercase text-ink-soft">{x.label}</p>
              <p className="font-display text-lg font-extrabold sm:text-xl">{x.temp}°</p>
              <p className={`text-xs font-bold ${p >= 0 ? "text-accent" : "text-mercury"}`}>{p >= 0 ? "+" : ""}{p}%</p>
            </button>
          );
        })}
      </div>
      <Card className="mt-6" title={`${d.label} · ${d.weather}`}>
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Stat label="Forecast" value={`$${d.forecast.toLocaleString()}`} />
          <Stat label="Usual" value={`$${d.usual.toLocaleString()}`} />
          <Stat label="Change" value={`${c >= 0 ? "+" : ""}${c}%`} note={c >= 15 ? "busier" : c <= -15 ? "quieter" : "about usual"} />
        </div>
        <HourChart hours={hours} />
      </Card>
    </>
  );
}

export function RosterView() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {FORECAST_DAYS.slice(0, 3).map((d, n) => (
        <Card key={d.label} title={`${d.label} · ${d.weather}`}>
          <p className="font-display text-2xl font-extrabold text-accent">{pct(d.forecast, d.usual) >= 0 ? "+" : ""}{pct(d.forecast, d.usual)}%</p>
          <ul className="mt-4 space-y-3">
            {ROSTER.map((r) => {
              const ch = n === 0 ? r.change : n === 1 ? (r.role === "Bar" ? 1 : 0) : 0;
              return (
                <li key={r.role} className="flex items-center gap-3 text-sm">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs ${ch ? "bg-accent/25" : "bg-tint text-ink-soft"}`}>{ch ? `+${ch}` : "0"}</span>
                  <span><b>{r.role}</b> <span className="text-ink-soft">{ch ? r.note : "no change"}</span></span>
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
    </div>
  );
}

export function VenuesView() {
  const [extra, setExtra] = useStored<{ id: string; name: string; suburb: string; kind: string; trading: string }[]>("venues", []);
  const [name, setName] = useState("");
  const [suburb, setSuburb] = useState("");
  const all = [...VENUES, ...extra];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <ul className="space-y-3">
        {all.map((v) => (
          <li key={v.id} className="flex items-center gap-4 rounded-2xl border border-line bg-bg p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20 font-display font-extrabold">{v.name[0]}</span>
            <div className="min-w-0 flex-1"><p className="truncate font-bold">{v.name}</p><p className="text-sm text-ink-soft">{v.suburb} · {v.kind} · {v.trading}</p></div>
            <Pill tone="accent">Preview</Pill>
          </li>
        ))}
      </ul>
      <form
        className="space-y-3 self-start rounded-2xl border border-line bg-bg p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          setExtra((x) => [...x, { id: `x${Date.now()}`, name: name.trim(), suburb: suburb.trim() || "Australia", kind: "Venue", trading: "Set trading hours" }]);
          setName("");
          setSuburb("");
        }}
      >
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Add a venue</p>
        <input className={input} placeholder="Venue name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Venue name" />
        <input className={input} placeholder="Suburb and state" value={suburb} onChange={(e) => setSuburb(e.target.value)} aria-label="Suburb and state" />
        <button className={`${btnPrimary} w-full`}>Add venue</button>
        <p className="text-xs text-ink-soft">$34 a week per venue. Founding venues get 90 days free.</p>
      </form>
      <span className="hidden">{btnGhost}</span>
    </div>
  );
}
