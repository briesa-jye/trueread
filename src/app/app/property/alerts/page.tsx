import type { Metadata } from "next";
import { Card, PageHead } from "@/components/dash";
import { ALERTS } from "@/lib/data";

export const metadata: Metadata = { title: "Alerts" };

export default function Page() {
  return (
    <>
      <PageHead title="Alerts" lead="Price changes and new listings that match your shortlist." />
      <Card>
        <ul className="divide-y divide-line">
          {ALERTS.map((a) => (
            <li key={a.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
              <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${a.tone === "down" ? "bg-mercury" : "bg-accent"}`} />
              <div><p className="font-semibold">{a.text}</p><p className="text-sm text-ink-soft">{a.when}</p></div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
