"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TEMPLATES, makeProposal, type Template } from "@/lib/proposals/library";
import { useInventory, useProposals, useSettings } from "@/lib/proposals/store";
import { Icon } from "../Icons";
import { Field, Select, btnPrimary, input } from "../dash";
import { TemplateThumb } from "./Thumb";

/** Pick a template, a property and a client, then land in the editor. */
export function NewProposal({ onClose, template }: { onClose: () => void; template?: Template }) {
  const router = useRouter();
  const [settings] = useSettings();
  const [inventory] = useInventory();
  const { add } = useProposals();
  const [tid, setTid] = useState(template?.id ?? "sales-appraisal");
  const [pid, setPid] = useState(inventory[0]?.id ?? "");
  const [client, setClient] = useState("");
  const t = TEMPLATES.find((x) => x.id === tid)!;
  const prop = inventory.find((i) => i.id === pid);
  const create = (blank: boolean) => {
    const p = makeProposal({ template: blank ? undefined : t, keys: blank ? [] : undefined, settings, property: prop, client: { name: client.trim(), email: "" } });
    add(p);
    router.push(`/app/p/${p.id}`);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="New proposal">
      <button type="button" className="absolute inset-0 bg-overlay" aria-label="Close" onClick={onClose} />
      <div className="rise relative grid max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-line bg-surface shadow-2xl md:grid-cols-[1.1fr_1fr]">
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between"><div><h2 className="font-display text-2xl font-extrabold">New proposal</h2><p className="mt-1 text-sm text-ink-soft">Start from a template. You can change everything.</p></div><button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-tint md:hidden"><Icon name="close" className="h-5 w-5" /></button></div>
          <div className="mt-6 space-y-4">
            <Field label="Template"><Select label="Template" value={tid} onChange={setTid} options={TEMPLATES.map((x) => ({ value: x.id, label: `${x.name} · ${x.category}` }))} /></Field>
            <Field label="Property" hint="From your inventory. You can change it in the editor."><Select label="Property" value={pid} onChange={setPid} options={inventory.map((i) => ({ value: i.id, label: `${i.address}, ${i.suburb}` }))} /></Field>
            <Field label="Client name" hint="Fills [Client_name] throughout."><input className={input} value={client} onChange={(e) => setClient(e.target.value)} placeholder="Alex Morgan" /></Field>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button type="button" className={btnPrimary} onClick={() => create(false)}>Create proposal</button>
            <button type="button" onClick={() => create(true)} className="text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-ink">Start blank</button>
          </div>
        </div>
        <div className="hidden bg-tint p-6 md:block">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-ink-soft">{t.name}</p>
          <div className="overflow-hidden rounded-xl border border-line shadow-md"><TemplateThumb key={t.id} t={t} sections={3} ratio={1.25} /></div>
          <p className="mt-3 text-sm text-ink-soft">{t.blurb}</p>
          <p className="mt-1 text-xs text-ink-soft">{t.keys.length} sections</p>
        </div>
      </div>
    </div>
  );
}
