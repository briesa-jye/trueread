import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { Pill } from "@/components/ui";
import { CHANGES } from "@/lib/data";

export const metadata: Metadata = { title: "This week’s changes" };

export default function Page() {
  return (
    <>
      <PageHead title="This week’s changes" lead="Every week the library reads the registers again. These are ranked by how big the change is and how often people look the law up." />
      <ul className="space-y-3">
        {CHANGES.map((c) => (
          <li key={c.id} className="rounded-2xl border border-line bg-bg p-5">
            <div className="flex items-center justify-between gap-3"><p className="eyebrow">{c.kind}</p><Pill tone="accent">Weight {c.weight}</Pill></div>
            <p className="mt-2 font-display text-xl font-extrabold">{c.title}</p>
            <p className="text-ink-soft">{c.detail}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
