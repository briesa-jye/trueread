import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { LawShelf } from "@/components/LawShelf";
import { CopyLink } from "@/components/CopyLink";

export const metadata: Metadata = { title: "The shelf" };

export default function Page() {
  return (
    <>
      <PageHead title="The shelf" lead="Australian Acts, regulations and rules from the nine official registers. Each shows its register, status and the date its text is current to." />
      <LawShelf />
      <p className="mt-10 font-mono text-[11px] uppercase tracking-widest text-ink-soft">Paste into any AI</p>
      <CopyLink value="https://trueread.com.au/law/llms.txt" />
    </>
  );
}
