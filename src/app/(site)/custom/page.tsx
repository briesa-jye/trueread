import type { Metadata } from "next";
import { Container, Heading, PageHero, Steps } from "@/components/ui";
import { ReadingBars } from "@/components/visuals";
import { EnquiryForm } from "@/components/EnquiryForm";
import { READINGS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Custom Intelligence · Intelligence from your own data",
  description: "Forecasts built from your own figures, tested on your own history, with where every figure came from.",
};

export default function Custom() {
  const r = READINGS[0];
  return (
    <>
      <PageHero eyebrow="Trueread Custom · Taking enquiries" title="Forecasts built from your own figures." lead="For a decision your company makes often, such as how many people to roster or how much to order. Trueread builds a reading from the records you already keep, tests it on your own history, and says where every figure came from. Priced by quote, before any work starts." />
      <section className="py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-7">
            <p className="eyebrow">{r.name}</p>
            <p className="mt-2 font-display text-5xl font-extrabold">{r.figure} <span className="text-lg font-semibold text-accent">+{Math.round(((r.now - r.usual) / r.usual) * 100)}%</span></p>
            <p className="mb-5 text-ink-soft">{r.unit}, on a usual week.</p>
            <ReadingBars usual={r.usual} now={r.now} label={r.name} />
            <p className="mt-6 text-sm"><b>Source:</b> <span className="text-ink-soft">{r.source}</span></p>
            <p className="mt-2 text-sm"><b>Limits:</b> <span className="text-ink-soft">{r.limits}</span></p>
            <p className="mt-4 text-xs text-ink-soft">A made-up company. The figures are examples.</p>
          </div>
          <div>
            <Heading title="What a reading looks like." lead="One figure, set against a usual week, with where it came from and what it can’t tell you." />
            <div className="mt-8"><Steps items={["Tell us the decision and who makes it.", "We build the reading from your records and test it on your past.", "It arrives before the decision, every time."]} /></div>
            <p className="mt-6 text-ink-soft">It has to beat a plain rule of thumb, such as the average of the last four weeks, on your own history. If it doesn’t, we tell you and it doesn’t go live. Your data is used only for your reading, kept where we agree, and settled at the end.</p>
          </div>
        </Container>
      </section>
      <section id="enquire" className="band-night py-20">
        <Container className="max-w-3xl">
          <Heading title="Tell us the decision you want read." lead="A few lines is plenty: the decision, the figures behind it and where they live now. We’ll reply by email." />
          <EnquiryForm />
        </Container>
      </section>
    </>
  );
}
