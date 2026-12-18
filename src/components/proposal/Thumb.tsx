"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { makeProposal, DEFAULT_SETTINGS, type Template } from "@/lib/proposals/library";
import type { Proposal } from "@/lib/proposals/types";
import { ProposalDoc } from "./Doc";
import { ClientOnly } from "../ClientOnly";

/** A live miniature of a proposal: the real document, scaled down. */
export function DocThumb(props: { proposal: Proposal; sections?: number; ratio?: number }) {
  return <ClientOnly fallback={<div className="w-full bg-[#e5e2dc]" style={{ aspectRatio: `1 / ${props.ratio ?? 0.72}` }} />}><DocThumbInner {...props} /></ClientOnly>;
}

function DocThumbInner({ proposal, sections = 2, ratio = 0.72 }: { proposal: Proposal; sections?: number; ratio?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.25);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(el.clientWidth / 1100));
    ro.observe(el);
    setK(el.clientWidth / 1100);
    return () => ro.disconnect();
  }, []);
  const cut = useMemo(() => ({ ...proposal, sections: proposal.sections.slice(0, sections) }), [proposal, sections]);
  return (
    <div ref={box} className="pointer-events-none relative w-full select-none overflow-hidden bg-white" style={{ aspectRatio: `1 / ${ratio}` }} aria-hidden="true">
      <div style={{ width: 1100, transform: `scale(${k})`, transformOrigin: "top left" }}><ProposalDoc p={cut} /></div>
    </div>
  );
}

export function TemplateThumb(props: { t: Template; sections?: number; ratio?: number }) {
  return <ClientOnly fallback={<div className="w-full bg-[#e5e2dc]" style={{ aspectRatio: `1 / ${props.ratio ?? 0.72}` }} />}><TemplateThumbInner {...props} /></ClientOnly>;
}

function TemplateThumbInner({ t, sections = 2, ratio }: { t: Template; sections?: number; ratio?: number }) {
  const p = useMemo(() => makeProposal({ template: t, settings: DEFAULT_SETTINGS, client: { name: "Alex Morgan", email: "" } }), [t]);
  return <DocThumb proposal={p} sections={sections} ratio={ratio} />;
}
