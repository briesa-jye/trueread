"use client";

import { useEffect, useState } from "react";
import { Icon } from "../Icons";
import { uid } from "@/lib/proposals/library";
import type { Proposal } from "@/lib/proposals/types";

export function ShareDialog({ p, edit, onClose, encode }: { p: Proposal; edit: (fn: (p: Proposal) => Proposal, record?: boolean) => void; onClose: () => void; encode: (p: Proposal) => Promise<string> }) {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let live = true;
    encode(p).then((s) => live && setLink(`${location.origin}/view#${s}`));
    return () => { live = false; };
  }, [p, encode]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  const setOnline = (online: boolean) => edit((x) => ({ ...x, online, status: online && x.status === "draft" ? "live" : x.status, activity: online ? [{ id: uid(), kind: "share", at: new Date().toISOString(), text: "Published online" }, ...x.activity] : x.activity }), false);
  const big = link.length > 200000;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-black" role="dialog" aria-modal="true" aria-label="Share proposal">
      <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close" onClick={onClose} />
      <div className="rise relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between"><div><h2 className="font-display text-xl font-extrabold">Share this proposal</h2><p className="text-sm text-black/55">One link. No attachments.</p></div><button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-black/5"><Icon name="close" className="h-5 w-5" /></button></div>

        <div className="mt-5 flex items-center justify-between rounded-2xl bg-black/[0.04] p-4">
          <div><p className="font-semibold">{p.online ? "Online" : "Offline"}</p><p className="text-xs text-black/55">{p.online ? "Anyone with the link can read it." : "Switch on to let your client open it."}</p></div>
          <button type="button" role="switch" aria-checked={p.online} aria-label="Online" onClick={() => setOnline(!p.online)} className={`relative h-7 w-12 rounded-full transition-colors ${p.online ? "bg-green-500" : "bg-black/25"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${p.online ? "left-6" : "left-1"}`} /></button>
        </div>

        <div className={`mt-4 ${p.online ? "" : "pointer-events-none opacity-40"}`}>
          <div className="flex items-center gap-2 rounded-xl border border-black/15 p-1.5 pl-4">
            <code className="min-w-0 flex-1 truncate text-xs">{link || "Preparing link…"}</code>
            <button type="button" disabled={!link} onClick={async () => { try { await navigator.clipboard.writeText(link); } catch { /* selectable */ } setCopied(true); setTimeout(() => setCopied(false), 1600); }} className="flex h-10 items-center gap-2 rounded-lg bg-[#1d2330] px-4 text-sm font-semibold text-white"><Icon name={copied ? "check" : "link"} className="h-4 w-4" />{copied ? "Copied" : "Copy link"}</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={`mailto:${p.client.email}?subject=${encodeURIComponent(`Your proposal: ${p.title}`)}&body=${encodeURIComponent(`Hi ${p.client.name || "there"},\n\nHere is your proposal:\n${link}\n\n${p.agent.name}\n${p.agent.phone}`)}`} className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold hover:bg-black/5">Email to client</a>
            <a href={`/app/p/${p.id}/preview?print=1`} target="_blank" className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold hover:bg-black/5">Save as PDF</a>
          </div>
          {big && <p className="mt-3 text-xs text-amber-700">This link is long because of the photos in it. Some apps may cut it off. Use fewer or smaller photos, or send the PDF.</p>}
          <p className="mt-3 text-xs text-black/50">The proposal travels inside the link, so it opens on any device. Views and accepts are counted on the device that opens it until accounts are switched on.</p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          {[[p.views, "views"], [p.status === "accepted" ? "Yes" : "No", "accepted"], [p.callback ? "Yes" : "No", "call back"]].map(([n, l]) => <div key={l as string} className="rounded-2xl border border-black/10 p-3"><p className="text-2xl font-extrabold">{n}</p><p className="text-xs text-black/55">{l}</p></div>)}
        </div>
      </div>
    </div>
  );
}
