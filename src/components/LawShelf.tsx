"use client";

import { useMemo, useState } from "react";
import { LAWS } from "@/lib/data";
import { Icon } from "./Icons";
import { Pill } from "./ui";

/** The shelf: filter by title, and by whether the law is in force. Used on the website and in the dashboard. */
export function LawShelf({ compact = false }: { compact?: boolean }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "In force" | "Repealed">("all");
  const rows = useMemo(
    () =>
      LAWS.filter(
        (l) =>
          (status === "all" || l.status === status) &&
          `${l.title} ${l.jurisdiction}`.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [q, status],
  );
  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Filter by title</span>
          <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title or state" className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-base focus:border-accent focus:ring-2 focus:ring-accent/30" />
        </label>
        <div className="flex gap-1 rounded-full bg-tint p-1" role="group" aria-label="Status">
          {(["all", "In force", "Repealed"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)} className={`rounded-full px-4 py-2 text-sm font-semibold ${status === s ? "bg-surface shadow-sm" : "text-ink-soft"}`}>
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>
      </div>
      <ul className={`mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface ${compact ? "" : ""}`}>
        {rows.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-display font-extrabold">{l.title}</p>
              <p className="text-sm text-ink-soft">{l.jurisdiction} · {l.register} · {l.kind}</p>
            </div>
            <Pill tone={l.status === "In force" ? "accent" : "tint"}>{l.status}</Pill>
            <span className="w-28 text-right text-xs text-ink-soft">{l.text}<br />Current to {l.current}</span>
          </li>
        ))}
        {rows.length === 0 && <li className="px-5 py-10 text-center text-ink-soft">No law matches “{q}”.</li>}
      </ul>
    </div>
  );
}
