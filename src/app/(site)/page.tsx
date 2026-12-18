import Link from "next/link";
import { Btn, Container, Heading, Pill } from "@/components/ui";
import { Icon } from "@/components/Icons";
import { HourChart, PriceGuideCard } from "@/components/visuals";
import { GUIDES, PRODUCTS } from "@/lib/site";
import { LISTINGS } from "@/lib/data";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-accent/20 blur-3xl" />
        <Container className="relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="eyebrow rise mb-5"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> An independent Australian intelligence company</p>
            <h1 className="rise rise-2 font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
              Intelligence to <span className="text-accent">decide</span> with.
            </h1>
            <p className="rise rise-3 mt-6 max-w-xl text-lg text-ink-soft sm:text-xl">
              Trueread reads the figures behind decisions that cost money, and shows where each one came from.
            </p>
            <div className="rise rise-3 mt-8 flex flex-wrap gap-3">
              <Btn href="/app">Build a proposal, free</Btn>
              <Btn href="/property" variant="ghost">Add Property to Chrome <Icon name="arrow" className="h-4 w-4" /></Btn>
            </div>
          </div>
          <div className="rise rise-3 relative">
            <PriceGuideCard l={LISTINGS[0]} className="lg:rotate-1" />
            <p className="mt-3 text-center text-xs text-ink-soft">A sample listing. The address and figures are made up.</p>
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container>
          <Heading eyebrow="What we read" title="Four ways to read the figure that matters." />
          <ul className="mt-12 divide-y divide-line border-y border-line">
            {PRODUCTS.map((p, i) => (
              <li key={p.slug}>
                <Link href={p.href} className="group grid items-center gap-3 py-8 transition-colors hover:bg-tint/60 sm:grid-cols-[3rem_1fr_1.2fr_auto] sm:gap-8 sm:px-4">
                  <span className="font-mono text-sm text-ink-soft">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight">Trueread {p.name}</h3>
                    <div className="mt-2"><Pill tone={p.slug === "property" || p.slug === "law" ? "accent" : "tint"}>{p.status}</Pill></div>
                  </div>
                  <div>
                    <p className="font-semibold">{p.line}</p>
                    <p className="mt-1 text-ink-soft">{p.body}</p>
                  </div>
                  <Icon name="arrow" className="hidden h-6 w-6 text-ink-soft transition-transform group-hover:translate-x-1 group-hover:text-accent sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="band-night py-20 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Heading eyebrow="Weather Intelligence" title="Know tomorrow’s trade before you write the roster." lead="For cafés, pubs, bars and ice-cream shops whose trade moves with the weather. Each trading hour forecast for the next 14 days, then who to add or take off." />
            <div className="mt-8"><Btn href="/weather">See a day in detail</Btn></div>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-6">
            <p className="eyebrow">Saturday · the whole day</p>
            <p className="mt-2 font-display text-4xl font-extrabold text-accent">+33%</p>
            <p className="mb-6 text-ink-soft">Busier than a usual Saturday: $6,120 forecast against $4,600.</p>
            <HourChart />
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-3">
            {[
              ["Where it came from", "Every figure carries its source and the date it was read. If we can’t say where it came from, we don’t show it."],
              ["What it can’t tell you", "Each reading says what it doesn’t cover, so you know how far to lean on it."],
              ["Beats a rule of thumb, or doesn’t go live", "A forecast has to beat the average of the last four weeks on your own history. If it doesn’t, we say so."],
            ].map(([t, b]) => (
              <div key={t}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20"><Icon name="check" className="h-5 w-5" /></span>
                <h3 className="mt-5 font-display text-xl font-extrabold">{t}</h3>
                <p className="mt-2 text-ink-soft">{b}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-line py-20">
        <Container>
          <div className="flex items-end justify-between gap-6">
            <Heading eyebrow="Guides" title="Plain-English guides." />
            <Link href="/guides" className="hidden text-sm font-bold text-accent hover:underline sm:block">All guides →</Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {GUIDES.slice(0, 2).map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="rounded-2xl border border-line bg-surface p-7 transition-colors hover:bg-tint">
                <p className="eyebrow">{g.minutes} min read</p>
                <h3 className="mt-3 font-display text-xl font-extrabold">{g.title}</h3>
                <p className="mt-2 text-ink-soft">{g.summary}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
