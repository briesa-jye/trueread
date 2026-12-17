import type { Metadata } from "next";
import { Btn, Container, Heading, PageHero, Steps } from "@/components/ui";
import { HourChart } from "@/components/visuals";
import { HOURS, ROSTER, dayTotals } from "@/lib/data";

export const metadata: Metadata = {
  title: "Weather Intelligence · Hourly sales forecasts and rosters",
  description: "Hourly sales forecasts and roster suggestions for cafés, pubs, bars and ice-cream shops whose trade moves with the weather.",
};

export default function Weather() {
  const t = dayTotals(HOURS);
  const pct = Math.round(((t.forecast - t.usual) / t.usual) * 100);
  return (
    <>
      <PageHero eyebrow="Trueread Weather · Launching soon" title="Know tomorrow’s trade before you write the roster." lead="For cafés, pubs, bars and ice-cream shops whose trade moves with the weather. Trueread forecasts each trading hour’s sales for the next 14 days, then says who to add to the roster or take off.">
        <Btn href="/custom#enquire">Become a founding venue</Btn>
        <Btn href="/guides/weather-and-hospitality-sales" variant="ghost">Read how it works</Btn>
        <p className="w-full text-sm text-ink-soft">$34 a week per venue. Founding venues get 90 days free. In private testing now.</p>
      </PageHero>

      <section className="py-20">
        <Container>
          <Heading eyebrow="What a day looks like" title="Saturday, the whole day" />
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <p className="font-display text-4xl font-extrabold text-accent">+{pct}%</p>
              <p className="text-ink-soft">Busier than a usual Saturday: ${t.forecast.toLocaleString()} forecast for the day, against ${t.usual.toLocaleString()}.</p>
              <p className="mb-6 mt-1 text-sm text-ink-soft">Hot and sunny all day · Trading 11am to 11pm</p>
              <HourChart />
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <p className="eyebrow">Who to add or take off</p>
              <ul className="mt-5 space-y-4">
                {ROSTER.map((r) => (
                  <li key={r.role} className="flex items-start gap-4">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-sm font-medium ${r.change ? "bg-accent/25" : "bg-tint text-ink-soft"}`}>{r.change > 0 ? `+${r.change}` : r.change}</span>
                    <p><span className="font-bold">{r.role}:</span> <span className="text-ink-soft">{r.note}</span></p>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs text-ink-soft">Example figures for a fictional pub.</p>
            </div>
          </div>

          <details className="mt-6 rounded-2xl border border-line bg-surface">
            <summary className="cursor-pointer px-6 py-4 font-semibold">The hourly figures behind the chart</summary>
            <div className="overflow-x-auto px-6 pb-6">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-ink-soft"><tr><th className="py-2">Hour</th><th>Usual Saturday</th><th>Forecast</th><th>Change</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {HOURS.map((h) => {
                    const c = Math.round(((h.forecast - h.usual) / h.usual) * 100);
                    return <tr key={h.hour}><td className="py-2 font-medium">{h.hour}</td><td>${h.usual}</td><td>${h.forecast}</td><td className="font-mono">{c >= 0 ? "+" : ""}{c}% <span className="font-sans text-ink-soft">{c >= 15 ? "busier" : c <= -15 ? "quieter" : "about usual"}</span></td></tr>;
                  })}
                </tbody>
              </table>
            </div>
          </details>
        </Container>
      </section>

      <section className="band-night py-20">
        <Container>
          <Heading title="Where the forecast comes from." lead="Google’s WeatherNext weather forecast for the venue’s area, its own sales history, the weekday, and public and school holidays." />
          <div className="mt-10"><Steps items={["Tell us your venue and trading hours.", "Connect your sales history.", "Get the next 14 days, hour by hour."]} /></div>
        </Container>
      </section>
    </>
  );
}
