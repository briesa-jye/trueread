import type { Metadata } from "next";
import { Btn, Container, Heading, PageHero } from "@/components/ui";
import { CopyLink } from "@/components/CopyLink";
import { LawShelf } from "@/components/LawShelf";
import { CHANGES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Law Intelligence · Australian legislation, readable by AI",
  description: "The Acts, regulations and rules of the Commonwealth and all eight states and territories, read from the nine official registers and split into sections.",
};

export default function Law() {
  return (
    <>
      <PageHero eyebrow="Trueread Law Intelligence · Free" title="Australian law, on one shelf." lead="The Acts, regulations and rules of the Commonwealth and all eight states and territories, read from the nine official registers and split into sections. Connect Claude or ChatGPT and it reads only the section it needs, then cites it with its register and date.">
        <Btn href="#shelf">Open the shelf</Btn>
        <Btn href="/guides/connect-claude-to-australian-law" variant="ghost">Connect an AI</Btn>
      </PageHero>
      <section className="py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <Heading title="Paste into any AI." lead="Copy this link into Claude or ChatGPT, then ask your question. The AI follows it to the exact section and cites it. No setup; it needs web access turned on." />
            <CopyLink value="https://trueread.com.au/law/llms.txt" />
            <p className="mt-6 text-sm text-ink-soft">Status: Free · in testing · case law coming soon.</p>
          </div>
          <div>
            <p className="eyebrow mb-3">This week’s changes</p>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
              {CHANGES.map((c) => (
                <li key={c.id} className="p-5">
                  <p className="eyebrow">{c.kind}</p>
                  <p className="mt-1 font-display text-lg font-extrabold">{c.title}</p>
                  <p className="text-sm text-ink-soft">{c.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
      <section id="shelf" className="border-t border-line py-20">
        <Container>
          <Heading eyebrow="The shelf" title="Filter by title." />
          <div className="mt-8"><LawShelf /></div>
        </Container>
      </section>
    </>
  );
}
