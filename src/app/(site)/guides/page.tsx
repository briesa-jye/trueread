import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui";
import { GUIDES } from "@/lib/site";

export const metadata: Metadata = { title: "Guides", description: "Plain-English guides to price guides, weather and sales, forecasts and Australian law." };

export default function Guides() {
  return (
    <>
      <PageHero eyebrow="Guides" title="Plain-English guides." lead="How the figures work, where they come from, and what they can’t tell you." />
      <Container className="grid gap-4 py-16 md:grid-cols-2">
        {GUIDES.map((g) => (
          <Link key={g.slug} href={`/guides/${g.slug}`} className="rounded-2xl border border-line bg-surface p-7 transition-colors hover:bg-tint">
            <p className="eyebrow">{g.minutes} min read</p>
            <h2 className="mt-3 font-display text-xl font-extrabold">{g.title}</h2>
            <p className="mt-2 text-ink-soft">{g.summary}</p>
          </Link>
        ))}
      </Container>
    </>
  );
}
