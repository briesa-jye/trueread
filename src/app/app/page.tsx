import Link from "next/link";
import { Card, PageHead, Stat } from "@/components/dash";
import { Pill } from "@/components/ui";
import { ReadingBars } from "@/components/visuals";
import { ALERTS, CHANGES, FORECAST_DAYS, LISTINGS, READINGS, short } from "@/lib/data";
import { Greeting } from "@/components/Greeting";

export default function Dashboard() {
  const saved = LISTINGS.filter((l) => l.saved);
  const max = Math.max(...FORECAST_DAYS.map((d) => Math.max(d.usual, d.forecast)));
  return (
    <>
      <PageHead title="Dashboard" lead="Your figures across Property, Weather, Custom and Law, each with where it came from." />
      <Greeting />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Checks this month" value="14" note="of 50 on the Free plan" />
        <Stat label="Shortlisted" value={String(saved.length)} note="homes" />
        <Stat label="Next Saturday" value="+33%" note="busier than usual" />
        <Stat label="Law changes" value={String(CHANGES.length)} note="this week" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Needs your attention" action={<Link href="/app/property/alerts" className="text-xs font-bold text-accent hover:underline">All alerts</Link>}>
          <ul className="divide-y divide-line">
            {ALERTS.map((a) => (
              <li key={a.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${a.tone === "down" ? "bg-mercury" : "bg-accent"}`} />
                <div>
                  <p className="text-sm font-semibold">{a.text}</p>
                  <p className="text-xs text-ink-soft">{a.when}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="The week ahead" action={<Link href="/app/weather" className="text-xs font-bold text-accent hover:underline">Open forecast</Link>}>
          <div className="grid h-36 grid-cols-7 items-end gap-2">
            {FORECAST_DAYS.map((d) => (
              <div key={d.label} className="flex h-full flex-col items-center justify-end gap-1" title={`${d.label}: $${d.forecast} forecast, $${d.usual} usual`}>
                <div className="relative flex w-full flex-1 items-end">
                  <div className={`bar w-full rounded-t-md ${d.forecast >= d.usual ? "bg-accent" : "bg-mercury"}`} style={{ height: `${(d.forecast / max) * 100}%` }} />
                  <div className="absolute inset-x-0 border-t-2 border-dashed border-ink/50" style={{ bottom: `${(d.usual / max) * 100}%` }} />
                </div>
                <span className="font-mono text-[10px] text-ink-soft">{d.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-soft">Forecast against a usual day, for The Corner Hotel (sample).</p>
        </Card>

        <Card title="Shortlist" action={<Link href="/app/property/shortlist" className="text-xs font-bold text-accent hover:underline">View all</Link>}>
          <ul className="divide-y divide-line">
            {saved.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{l.address}, {l.suburb}</p>
                  <p className="text-xs text-ink-soft">{l.advertised} · guide {short(l.guide)}{l.guideHigh ? `–${short(l.guideHigh)}` : ""}</p>
                </div>
                {l.change ? <Pill tone="mercury">Down ${Math.abs(l.change) / 1000}k</Pill> : null}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Readings" action={<Link href="/app/custom" className="text-xs font-bold text-accent hover:underline">All readings</Link>}>
          <div className="space-y-5">
            {READINGS.slice(0, 2).map((r) => (
              <div key={r.id}>
                <div className="mb-2 flex items-baseline justify-between"><p className="text-sm font-bold">{r.name}</p><Pill tone={r.status === "Live" ? "accent" : "tint"}>{r.status}</Pill></div>
                <ReadingBars usual={r.usual} now={r.now} label={r.name} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="This week in law" className="mt-6" action={<Link href="/app/law/changes" className="text-xs font-bold text-accent hover:underline">Every change</Link>}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {CHANGES.map((c) => (
            <li key={c.id} className="rounded-xl border border-line bg-surface p-4">
              <p className="eyebrow">{c.kind}</p>
              <p className="mt-1 text-sm font-bold">{c.title}</p>
              <p className="text-xs text-ink-soft">{c.detail}</p>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
