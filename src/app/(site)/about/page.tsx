import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { ABN, EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "About Trueread", description: "Trueread is an independent Australian intelligence company." };

export default function About() {
  return (
    <>
      <PageHero eyebrow="About" title="The figure that matters, and where it came from." lead="Trueread is an independent Australian intelligence company. It reads the figures behind decisions that cost money and shows where each one came from." />
      <Container className="max-w-3xl space-y-5 py-16 text-lg">
        <p>We build four things: Property Intelligence, a free Chrome extension; Weather Intelligence, hourly sales forecasts for venues; Custom Intelligence, readings built from a company’s own data; and Law Intelligence, Australian legislation on one shelf, readable by AI.</p>
        <p>Each one follows the same rule. A figure is shown with its source, the date it was read, and what it can’t tell you.</p>
        <p className="text-ink-soft">Trueread is independent and isn’t affiliated with Domain, realestate.com.au, any government or any weather or point-of-sale company. ABN {ABN}, Sydney, Australia. Write to <a className="font-semibold text-accent hover:underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
      </Container>
    </>
  );
}
