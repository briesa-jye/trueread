"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "../Icons";
import { useProposals } from "@/lib/proposals/store";
import { ProposalDoc } from "./Doc";

/** The owner's preview, exactly as the client sees it. With ?print=1 it opens the print dialog, to save as a PDF. */
export function PreviewView({ id }: { id: string }) {
  const { list } = useProposals();
  const p = list.find((x) => x.id === id);
  const print = useSearchParams().get("print") === "1";
  useEffect(() => { if (print && p) { const t = setTimeout(() => window.print(), 600); return () => clearTimeout(t); } }, [print, p]);
  if (!p) return <div className="flex min-h-screen items-center justify-center bg-bg text-ink-soft">That proposal isn’t on this device. <Link href="/app" className="ml-2 font-semibold text-accent">Back</Link></div>;
  return (
    <div className="min-h-screen bg-[#eceef2]">
      <div data-no-print className="sticky top-0 z-40 flex h-14 items-center gap-3 bg-[#1d2330] px-4 text-white">
        <Link href={`/app/p/${p.id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold hover:bg-white/10"><Icon name="chevL" className="h-4 w-4" /> Back to editor</Link>
        <span className="mx-auto hidden text-sm text-white/70 sm:block">Preview · this is what your client sees</span>
        <button type="button" onClick={() => window.print()} className="ml-auto rounded-lg bg-white px-4 py-2 text-sm font-bold text-black sm:ml-0">Save as PDF</button>
      </div>
      <div className="mx-auto max-w-[1180px] bg-white shadow-sm print:max-w-none print:shadow-none"><ProposalDoc live p={p} /></div>
    </div>
  );
}
