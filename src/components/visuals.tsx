import { HOURS, type Hour, type Listing, money, short, vsMedian } from "@/lib/data";
import { Pill } from "./ui";

/** The price guide card: the figure the agent entered, next to what the ad says. */
export function PriceGuideCard({ l, className = "" }: { l: Listing; className?: string }) {
  const diff = vsMedian(l);
  return (
    <div className={`overflow-hidden rounded-2xl border border-line bg-surface shadow-sm ${className}`}>
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="eyebrow">Trueread Property</span>
        <Pill tone="accent">{l.site}</Pill>
      </div>
      <div className="p-5">
        <p className="font-display text-lg font-extrabold">
          {l.address}, {l.suburb} {l.state} {l.postcode}
        </p>
        <p className="mt-0.5 text-sm text-ink-soft">
          {l.type} · {l.beds} bed · {l.baths} bath · {l.cars} car · {l.method} · listed {l.daysListed} days
        </p>
        <div className="mt-5 rounded-xl bg-accent/15 p-4">
          <p className="eyebrow">Price guide · {l.guideKind}</p>
          <p className="mt-1 font-display text-3xl font-extrabold tracking-tight">
            {money(l.guide)}
            {l.guideHigh ? ` – ${money(l.guideHigh)}` : ""}
          </p>
          <p className="mt-1 text-xs text-ink-soft">The price guide the agent entered on {l.site.split(".")[0][0].toUpperCase() + l.site.split(".")[0].slice(1)}.</p>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-tint p-3">
            <dt className="text-xs text-ink-soft">Advertised</dt>
            <dd className="font-bold">{l.advertised}</dd>
            <dd className="text-xs text-ink-soft">No price in the ad</dd>
          </div>
          <div className="rounded-xl bg-tint p-3">
            <dt className="text-xs text-ink-soft">{l.suburb} median</dt>
            <dd className="font-bold">{short(l.median)}</dd>
            <dd className="text-xs text-ink-soft">
              This home is {Math.abs(diff).toFixed(1)}% {diff < 0 ? "under" : "over"}
            </dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill>Fits what you look for {l.fit}%</Pill>
          {l.change ? <Pill tone="mercury">Price changes {l.change < 0 ? "Down" : "Up"} ${Math.abs(l.change) / 1000}k</Pill> : null}
        </div>
      </div>
    </div>
  );
}

/** Sales by hour against a usual day. Each bar's full height is the forecast. */
export function HourChart({ hours = HOURS, className = "" }: { hours?: Hour[]; className?: string }) {
  const max = Math.max(...hours.map((h) => Math.max(h.usual, h.forecast)));
  const ticks = [0, 0.5, 1].map((t) => Math.round((max * t) / 100) * 100);
  return (
    <figure className={className} aria-label="Forecast sales by hour against a usual day">
      <div className="flex gap-3">
        <div className="flex h-44 flex-col-reverse justify-between pb-0 font-mono text-[10px] text-ink-soft">
          {ticks.map((t) => (
            <span key={t}>${t}</span>
          ))}
        </div>
        <div className="grid h-44 flex-1 grid-flow-col auto-cols-fr items-end gap-1.5 border-b border-line sm:gap-2">
          {hours.map((h, i) => {
            const up = h.forecast >= h.usual;
            return (
              <div key={h.hour} className="relative flex h-full items-end" title={`${h.hour}: usual $${h.usual}, forecast $${h.forecast}`}>
                <div
                  className={`bar w-full rounded-t-md ${up ? "bg-accent" : "bg-mercury"}`}
                  style={{ height: `${(h.forecast / max) * 100}%`, animationDelay: `${i * 40}ms` }}
                />
                <div
                  className="absolute inset-x-0 border-t-2 border-dashed border-ink/60"
                  style={{ bottom: `${(h.usual / max) * 100}%` }}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="ml-10 mt-2 grid grid-flow-col auto-cols-fr gap-1.5 font-mono text-[10px] text-ink-soft sm:gap-2">
        {hours.map((h) => (
          <span key={h.hour} className="text-center">{h.hour.replace(/(am|pm)/, "")}</span>
        ))}
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-soft">
        <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-accent" /> Forecast, above usual</span>
        <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-mercury" /> Forecast, below usual</span>
        <span className="flex items-center gap-2"><i className="w-4 border-t-2 border-dashed border-ink/60" /> Usual</span>
      </figcaption>
    </figure>
  );
}

/** A reading: one figure, set against a usual week. */
export function ReadingBars({ usual, now, label }: { usual: number; now: number; label: string }) {
  const max = Math.max(usual, now) * 1.15;
  return (
    <div className="space-y-2" role="img" aria-label={`${label}: usual ${usual}, now ${now}`}>
      {[["Usual week", usual, "bg-ink-soft/40"], ["This week", now, "bg-accent"]].map(([k, v, c]) => (
        <div key={k as string} className="flex items-center gap-3 text-xs">
          <span className="w-16 shrink-0 text-ink-soft">{k}</span>
          <div className="h-3 flex-1 rounded-full bg-tint">
            <div className={`h-3 rounded-full ${c}`} style={{ width: `${((v as number) / max) * 100}%` }} />
          </div>
          <span className="w-8 text-right font-mono font-medium">{v}</span>
        </div>
      ))}
    </div>
  );
}
