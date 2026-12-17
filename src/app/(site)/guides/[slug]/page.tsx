import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { GUIDES } from "@/lib/site";
import { GUIDE_BODY } from "@/lib/guides";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  return g ? { title: g.title, description: g.summary } : {};
}

export default async function Guide({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) notFound();
  return (
    <Container className="max-w-3xl py-16 sm:py-24">
      <Link href="/guides" className="text-sm font-bold text-accent hover:underline">← All guides</Link>
      <p className="eyebrow mt-8">{g.minutes} min read</p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">{g.title}</h1>
      <p className="mt-5 text-xl text-ink-soft">{g.summary}</p>
      <div className="mt-10 space-y-5 text-lg">
        {GUIDE_BODY[slug].map((p) => <p key={p}>{p}</p>)}
      </div>
    </Container>
  );
}
