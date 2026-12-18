"use client";

import { useEffect, useState } from "react";
import { decodeProposal, useProposals } from "@/lib/proposals/store";
import { uid } from "@/lib/proposals/library";
import type { Proposal } from "@/lib/proposals/types";
import { ProposalDoc } from "./Doc";
import { Mark } from "../Icons";

/** What a client sees at the shared link. The proposal is read from the link itself. */
export function PublicView() {
  const [p, setP] = useState<Proposal | null | undefined>(undefined);
  const [local, setLocal] = useState<Partial<Proposal>>({});
  const { list, update } = useProposals();

  useEffect(() => {
    const read = async () => setP(location.hash.length > 2 ? await decodeProposal(location.hash.slice(1)) : null);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // count the view on this device if the owner's copy is here
  const id = p?.id;
  useEffect(() => {
    if (!id) return;
    const key = `trueread:viewed:${id}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    update(id, (x) => ({ ...x, views: x.views + 1, activity: [{ id: uid(), kind: "view", at: new Date().toISOString(), text: "Opened the link" }, ...x.activity] }));
  }, [id, update]);

  if (p === undefined) return <div className="flex min-h-screen items-center justify-center bg-white text-black/50">Opening your proposal…</div>;
  if (!p) return <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-white p-6 text-center text-black"><Mark className="h-12 w-12" /><p className="mt-4 text-xl font-extrabold">This link doesn’t open a proposal.</p><p className="max-w-sm text-black/55">It may have been cut off when it was pasted. Ask the agent to send it again.</p></div>;

  const mine = list.find((x) => x.id === p.id);
  const shown: Proposal = mine ? { ...p, status: mine.status, acceptedBy: mine.acceptedBy, callback: mine.callback } : p;
  const view = { ...shown, ...local } as Proposal;

  return (
    <div className="min-h-screen bg-white text-black">
      <div data-no-print className="sticky top-0 z-40 flex h-12 items-center gap-3 border-b border-black/10 bg-white/90 px-4 backdrop-blur">
        <span className="text-sm font-bold">{p.brand.agency}</span>
        <button type="button" onClick={() => window.print()} className="ml-auto rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/5">Save as PDF</button>
      </div>
      <ProposalDoc live p={view} actions={{
        onAccept: (name) => {
          const at = new Date().toISOString();
          setLocal({ status: "accepted", acceptedBy: name, acceptedAt: at });
          if (mine) update(p.id, (x) => ({ ...x, status: "accepted", acceptedBy: name, acceptedAt: at, activity: [{ id: uid(), kind: "accept", at, text: `${name} accepted this proposal` }, ...x.activity] }));
          location.href = `mailto:${p.agent.email}?subject=${encodeURIComponent(`Accepted: ${p.title}`)}&body=${encodeURIComponent(`${name} has accepted the proposal for ${p.property.address}, ${p.property.suburb}.`)}`;
        },
        onCallback: (name, phone) => {
          const at = new Date().toISOString();
          setLocal({ status: "callback", callback: { name, phone, at } });
          if (mine) update(p.id, (x) => ({ ...x, status: x.status === "accepted" ? x.status : "callback", callback: { name, phone, at }, activity: [{ id: uid(), kind: "callback", at, text: `${name} asked for a call back on ${phone}` }, ...x.activity] }));
          location.href = `mailto:${p.agent.email}?subject=${encodeURIComponent(`Call back request: ${p.title}`)}&body=${encodeURIComponent(`${name} asked for a call back on ${phone}.`)}`;
        },
      }} />
    </div>
  );
}
