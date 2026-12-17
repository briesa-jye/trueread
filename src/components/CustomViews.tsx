"use client";

import { useState } from "react";
import { ENQUIRIES, READINGS } from "@/lib/data";
import { useStored } from "@/lib/store";
import { Card, btnPrimary, input } from "./dash";
import { ReadingBars } from "./visuals";
import { Pill } from "./ui";

export function ReadingsView() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {READINGS.map((r) => {
        const c = Math.round(((r.now - r.usual) / r.usual) * 100);
        return (
          <Card key={r.id} title={r.name} action={<Pill tone={r.status === "Live" ? "accent" : "tint"}>{r.status}</Pill>}>
            <p className="text-sm text-ink-soft">{r.decision}</p>
            <p className="mt-3 font-display text-4xl font-extrabold">{r.figure} <span className={`text-base font-bold ${c >= 0 ? "text-accent" : "text-mercury"}`}>{c >= 0 ? "+" : ""}{c}%</span></p>
            <p className="mb-4 text-sm text-ink-soft">{r.unit}</p>
            <ReadingBars usual={r.usual} now={r.now} label={r.name} />
            <dl className="mt-5 space-y-2 text-sm">
              <div><dt className="inline font-bold">Source: </dt><dd className="inline text-ink-soft">{r.source}</dd></div>
              <div><dt className="inline font-bold">Limits: </dt><dd className="inline text-ink-soft">{r.limits}</dd></div>
              <div><dt className="inline font-bold">Against a rule of thumb: </dt><dd className="inline text-ink-soft">{r.beats}</dd></div>
            </dl>
          </Card>
        );
      })}
    </div>
  );
}

export function EnquiriesView() {
  const [mine, setMine] = useStored<{ id: string; company: string; decision: string; date: string; status: string }[]>("enquiries", []);
  const [company, setCompany] = useState("");
  const [decision, setDecision] = useState("");
  const rows = [...mine, ...ENQUIRIES];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <ul className="space-y-3">
        {rows.map((e) => (
          <li key={e.id} className="rounded-2xl border border-line bg-bg p-5">
            <div className="flex items-center justify-between gap-3"><p className="font-bold">{e.company}</p><Pill tone={e.status === "New" ? "accent" : "tint"}>{e.status}</Pill></div>
            <p className="mt-1 text-sm text-ink-soft">{e.decision}</p>
            <p className="mt-2 text-xs text-ink-soft">{e.date}</p>
          </li>
        ))}
      </ul>
      <form
        className="space-y-3 self-start rounded-2xl border border-line bg-bg p-5"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (!decision.trim()) return;
          setMine((m) => [{ id: `n${Date.now()}`, company: company.trim() || "Your company", decision: decision.trim(), date: "Just now", status: "New" }, ...m]);
          setCompany("");
          setDecision("");
        }}
      >
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Tell us a decision</p>
        <input className={input} placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} aria-label="Company" />
        <textarea className={`${input} h-28 py-3`} placeholder="The decision you want read, and where the figures live now." value={decision} onChange={(e) => setDecision(e.target.value)} aria-label="The decision" />
        <button className={`${btnPrimary} w-full`}>Add enquiry</button>
        <p className="text-xs text-ink-soft">Saved on this device. To send one to Trueread, use the form on the Custom page.</p>
      </form>
    </div>
  );
}
