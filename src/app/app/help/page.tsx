import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/dash";
import { Faq } from "@/components/ui";
import { EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Help" };

export default function Page() {
  return (
    <>
      <PageHead title="Help" lead="Start here, then read the guides." />
      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        {[
          ["Search", "Find any home by address, suburb, kind, bedrooms and price, then open it to see how its guide moved.", "/app/search"],
          ["Guide changes", "See the biggest rises and drops in a suburb over 7, 30 or 90 days.", "/app/changes"],
          ["Lists", "Keep homes together and add them from any home’s panel.", "/app/lists"],
          ["Buyer marketplace", "Find buyers whose search your home suits, and contact them.", "/app/marketplace"],
        ].map(([t, b, h]) => (
          <Link key={t} href={h} className="rounded-2xl border border-line bg-bg p-5 transition-colors hover:bg-tint">
            <p className="font-display text-lg font-extrabold">{t}</p>
            <p className="mt-1 text-sm text-ink-soft">{b}</p>
          </Link>
        ))}
      </div>
      <Faq items={[
        { q: "Is my data sent anywhere?", a: "No. This dashboard is a demo that runs in your browser. Your shortlist, venues and enquiries stay on this device." },
        { q: "Are the figures real?", a: "No. Every address, venue and company here is made up, so you can look around safely." },
        { q: "How do I get the real thing?", a: "Add Trueread Property to Chrome from the Property page, or write to us about Weather and Custom." },
      ]} />
      <p className="mt-8 text-sm text-ink-soft">Still stuck? Write to <a className="font-semibold text-accent hover:underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
    </>
  );
}
