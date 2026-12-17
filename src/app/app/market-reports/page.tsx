import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";

export const metadata: Metadata = { title: "Market reports" };

export default function Page() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/20"><Icon name="chart" className="h-8 w-8 text-accent" /></span>
      <h1 className="mt-6 font-display text-3xl font-extrabold">Market reports are coming soon.</h1>
      <p className="mt-3 text-ink-soft">A monthly read on how price guides are moving in the suburbs you watch, with where each figure came from.</p>
      <Link href="/app/alerts" className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-bold text-[#0d0d0e]">Watch a suburb meanwhile</Link>
    </div>
  );
}
