import type { Metadata } from "next";
import { Btn, Container, Faq, Heading, PageHero, Pill, Steps } from "@/components/ui";
import { Icon } from "@/components/Icons";
import { PriceGuideCard } from "@/components/visuals";
import { LISTINGS } from "@/lib/data";
import { CHROME_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Property Intelligence · The price guide behind “Contact Agent”",
  description: "A free Chrome extension that shows the price guide behind “Contact Agent” and “Auction” listings on domain.com.au, realestate.com.au and allhomes.com.au, and where it came from.",
};

const PLANS = [
  { name: "Free", who: "For buyers", price: "$0", note: "50 price guide checks a month. Prices on search results don’t count.", features: ["Price guide on every listing", "Suburb median comparison", "Shortlist and alerts"] },
  { name: "Trueread Pro", who: "For buyers", price: "$9.99", per: "a month", note: "Unlimited price guide checks. Cancel any time.", features: ["Everything in Free", "Unlimited checks", "Price change history"], hot: true },
  { name: "Agent", who: "For agents", price: "$0", note: "Your own listings, the way buyers see them.", features: ["See your listing as buyers do", "Check your guide against the suburb"] },
  { name: "Agent Pro", who: "For agents", price: "$29.90", per: "a month", note: "Guide check, the price for the filter, CSV and unlimited alerts.", features: ["Everything in Agent", "CSV export", "Unlimited alerts"] },
];

export default function Property() {
  return (
    <>
      <PageHero eyebrow="Trueread Property Intelligence" title={<>See the price guide behind “Contact&nbsp;Agent”.</>} lead="Trueread shows the figure the agent entered on Domain, next to what the ad says, and where every figure came from. Free for 50 price guide checks a month.">
        <Btn href={CHROME_URL}>Add to Chrome, free</Btn>
        <Btn href="/app/property" variant="ghost">Try it in the dashboard</Btn>
        <p className="w-full text-sm text-ink-soft">For Chrome on a computer. Works on domain.com.au, realestate.com.au and allhomes.com.au.</p>
      </PageHero>

      <section className="py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <PriceGuideCard l={LISTINGS[0]} />
          <div>
            <Heading title="Three steps. There’s no step four." />
            <div className="mt-8"><Steps items={["Add Trueread to Chrome.", "Sign up free with your email.", "Open any listing on Domain or realestate.com.au."]} /></div>
            <p className="mt-4 text-xs text-ink-soft">A sample listing. The address and figures are made up.</p>
          </div>
        </Container>
      </section>

      <section className="band-night py-20">
        <Container>
          <Heading eyebrow="Pricing" title="Free to start. One price for more." />
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((p) => (
              <div key={p.name} className={`flex flex-col rounded-2xl border p-6 ${p.hot ? "border-accent bg-surface" : "border-line bg-surface"}`}>
                <div className="flex items-center justify-between"><p className="eyebrow">{p.who}</p>{p.hot && <Pill tone="accent">Popular</Pill>}</div>
                <h3 className="mt-3 font-display text-xl font-extrabold">{p.name}</h3>
                <p className="mt-3 font-display text-4xl font-extrabold">{p.price}<span className="text-base font-semibold text-ink-soft"> {p.per}</span></p>
                <p className="mt-3 text-sm text-ink-soft">{p.note}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {p.features.map((f) => <li key={f} className="flex gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{f}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-soft">Agent Pro Plus, $79 a month, adds Find buyers, seller leads and the presentation PDF.</p>
        </Container>
      </section>

      <section className="py-20">
        <Container className="max-w-3xl">
          <Heading title="Questions" />
          <div className="mt-8">
            <Faq items={[
              { q: "Is the price guide what the home will sell for?", a: "No. It’s the figure the agent entered so buyers searching by price can find the home. It’s a fair question to ask the agent how they got to it." },
              { q: "Where does each figure come from?", a: "The price guide comes from the listing itself, the median from public sales records for the suburb. Each one is shown with its source." },
              { q: "Is Trueread connected to Domain or realestate.com.au?", a: "No. Trueread is independent and isn’t affiliated with Domain, realestate.com.au, allhomes.com.au or any government." },
              { q: "Does it work on my phone?", a: "The extension is for Chrome on a computer. The Trueread dashboard works on any device." },
            ]} />
          </div>
        </Container>
      </section>
    </>
  );
}
