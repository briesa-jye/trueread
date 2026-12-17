import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy" lead="Last updated 18 December 2026. A plain-English summary; the final text is reviewed before launch." />
      <Container className="max-w-3xl space-y-5 py-16 text-lg">
        <p>Trueread is operated from Sydney, Australia. Questions about this page go to <a className="font-semibold text-accent hover:underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        <p className="text-ink-soft">This dashboard is a browser-only demo. What you enter is kept on your device and is not sent to Trueread.</p>
      </Container>
    </>
  );
}
