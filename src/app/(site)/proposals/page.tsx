import type { Metadata } from "next";
import { Btn, Container, Heading, PageHero, Steps } from "@/components/ui";
import { Icon, type IconName } from "@/components/Icons";
import { TemplateThumb } from "@/components/proposal/Thumb";
import { TEMPLATES } from "@/lib/proposals/library";
import { photoUrl } from "@/lib/proposals/photos";

export const metadata: Metadata = {
  title: "Proposals · Digital proposals for real estate agents",
  description: "Build sales appraisals, CMAs, vendor proposals and brochures from templates. Send one link, see when it’s opened, and let clients accept online.",
};

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  { icon: "layers", title: "Templates that work", body: "Sales appraisals, vendor proposals, CMAs, just-listed brochures and rental appraisals, ready to make your own." },
  { icon: "type", title: "Click anything to edit", body: "Edit in place. Add sections and elements, reorder them, swap photos, and see the mobile view as you go." },
  { icon: "pin", title: "Fills itself in", body: "Merge fields such as [Client_name] and [Property_address] fill from your inventory, so nothing is retyped." },
  { icon: "link", title: "One link, no attachments", body: "Switch a proposal online and send a single link. Clients read it on any device. Or save it as a PDF." },
  { icon: "check", title: "Accept online", body: "Clients accept with their name, or ask for a call back. You hear straight away." },
  { icon: "users", title: "Built for teams", body: "Admins and creators, shared proposals, labels and a team inventory." },
];

export default function Proposals() {
  return (
    <>
      <PageHero eyebrow="Trueread Proposals" title={<>Proposals that win the <span className="text-accent">listing</span>.</>} lead="Build beautiful digital proposals, CMAs and brochures in minutes. Send one link. See when it’s opened, accepted, or when your client wants a call.">
        <Btn href="/app">Start building, free</Btn>
        <Btn href="/app/templates" variant="ghost">Browse templates</Btn>
        <p className="w-full text-sm text-ink-soft">No sign-up in the demo. Everything stays on your device.</p>
      </PageHero>

      <section className="relative isolate overflow-hidden py-16 sm:py-24">
        <div className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: `url(${photoUrl("house", "showcase", 2000)})` }} />
        <div className="absolute inset-0 -z-10 bg-[#0c1a14]/75" />
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
            <div className="min-w-0 overflow-hidden rounded-xl border border-white/15 shadow-2xl"><TemplateThumb t={TEMPLATES[0]} sections={4} ratio={0.78} /></div>
            <div className="hidden min-w-0 lg:block">
              <div className="overflow-hidden rounded-xl border border-white/15 shadow-2xl"><TemplateThumb t={TEMPLATES[2]} sections={2} ratio={1.1} /></div>
              <p className="mt-6 font-display text-2xl font-extrabold leading-tight text-white">Real photography. Your brand. Your words.</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <Heading eyebrow="Templates" title="Start from a layout that already looks right." />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATES.slice(0, 4).map((t) => (
              <li key={t.id}>
                <div className="overflow-hidden rounded-2xl border border-line shadow-sm"><TemplateThumb t={t} sections={3} ratio={1} /></div>
                <p className="mt-3 font-display font-extrabold">{t.name}</p><p className="text-sm text-ink-soft">{t.blurb}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="band-night py-20">
        <Container>
          <Heading eyebrow="Everything in one place" title="From blank page to accepted." />
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title}><span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20"><Icon name={f.icon} className="h-5 w-5" /></span><h3 className="mt-4 font-display text-lg font-extrabold">{f.title}</h3><p className="mt-1 text-ink-soft">{f.body}</p></li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <Heading title="Three steps to your first proposal." />
          <div className="mt-8"><Steps items={["Pick a template, a property and your client.", "Edit it, add your photos, and switch it online.", "Send one link and hear back when it’s opened."]} /></div>
          <div className="mt-10"><Btn href="/app">Open Trueread Proposals</Btn></div>
        </Container>
      </section>
    </>
  );
}
