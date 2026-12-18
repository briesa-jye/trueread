"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../Icons";
import { TEMPLATES, uid, type Template } from "@/lib/proposals/library";
import { encodeProposal, useProposals } from "@/lib/proposals/store";
import type { Proposal } from "@/lib/proposals/types";
import { Empty, btnPrimary } from "../dash";
import { NewProposal } from "./NewProposal";
import { TemplateThumb } from "./Thumb";

type Tab = "all" | "draft" | "live" | "accepted" | "callback" | "fav";
const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
const ago = (iso: string, now: number) => { const m = Math.max(0, (now - new Date(iso).getTime()) / 60000); return m < 60 ? `${Math.round(m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

const STATUS: Record<Proposal["status"], { label: string; cls: string }> = {
  draft: { label: "Draft", cls: "bg-tint text-ink-soft" },
  live: { label: "Live", cls: "bg-mercury/15 text-mercury" },
  accepted: { label: "Accepted", cls: "bg-green-500/15 text-green-600 dark:text-green-400" },
  callback: { label: "Call back", cls: "bg-accent/20 text-ink" },
};

export function ProposalsView({ archived = false }: { archived?: boolean }) {
  const router = useRouter();
  const { list, update, remove, duplicate } = useProposals();
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState<Template | true | null>(null);
  const [activity, setActivity] = useState<Proposal | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const base = list.filter((p) => p.archived === archived);
  const count = (f: (p: Proposal) => boolean) => base.filter(f).length;
  const tabs: { id: Tab; label: string; n: number; f: (p: Proposal) => boolean }[] = [
    { id: "all", label: "All", n: base.length, f: () => true },
    { id: "draft", label: "Draft", n: count((p) => p.status === "draft"), f: (p) => p.status === "draft" },
    { id: "live", label: "Live", n: count((p) => p.online), f: (p) => p.online },
    { id: "accepted", label: "Accepted", n: count((p) => p.status === "accepted"), f: (p) => p.status === "accepted" },
    { id: "callback", label: "Callback", n: count((p) => !!p.callback), f: (p) => !!p.callback },
    { id: "fav", label: "Favourites", n: count((p) => p.favourite), f: (p) => p.favourite },
  ];
  const rows = useMemo(() => {
    const f = tabs.find((t) => t.id === tab)!.f;
    const s = q.trim().toLowerCase();
    return base.filter((p) => f(p) && (!s || `${p.title} ${p.client.name} ${p.labels.join(" ")}`.toLowerCase().includes(s))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, tab, q]);

  useEffect(() => {
    if (!menu) return;
    const c = () => setMenu(null);
    document.addEventListener("click", c);
    return () => document.removeEventListener("click", c);
  }, [menu]);

  const copyLink = async (p: Proposal) => {
    const s = await encodeProposal(p);
    try { await navigator.clipboard.writeText(`${location.origin}/view#${s}`); } catch { /* the Share dialog shows it */ }
    if (!p.online) update(p.id, (x) => ({ ...x, online: true, status: x.status === "draft" ? "live" : x.status, activity: [{ id: uid(), kind: "share", at: new Date().toISOString(), text: "Published online" }, ...x.activity] }));
    setCopied(p.id);
    setTimeout(() => setCopied(null), 1800);
  };
  const ib = "flex h-10 w-10 items-center justify-center rounded-xl bg-tint text-ink transition-colors hover:bg-accent/25";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">{archived ? "Archive" : "Current proposals"}</h1>
        {!archived && <button type="button" onClick={() => setCreating(true)} className={`${btnPrimary} h-11 px-6`}><Icon name="plus" className="h-4 w-4" /> New proposal</button>}
        {archived && <Link href="/app" className="text-sm font-semibold text-accent hover:underline">Back to proposals</Link>}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <label className="relative">
          <span className="sr-only">Search proposals</span>
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="h-10 w-40 rounded-full border border-line bg-bg pl-10 pr-3 text-sm transition-all focus:w-64 focus:border-accent focus:ring-2 focus:ring-accent/30 sm:w-48" />
        </label>
        <div role="tablist" className="flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${tab === t.id ? "bg-accent/20 text-ink" : "text-ink-soft hover:bg-tint hover:text-ink"}`}>{t.label} <span className="font-semibold opacity-60">({t.n})</span></button>
          ))}
        </div>
      </div>

      {!archived && tab === "all" && !q && (
        <section className="mb-6 rounded-2xl border border-line bg-bg p-5">
          <div className="mb-4 flex items-baseline gap-4"><h2 className="font-display text-base font-extrabold">Create from a template</h2><Link href="/app/templates" className="text-sm font-semibold text-accent hover:underline">Browse all</Link></div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {TEMPLATES.slice(0, 5).map((t) => (
              <button key={t.id} type="button" onClick={() => setCreating(t)} className="group w-56 shrink-0 text-left" aria-label={`Create from ${t.name}`}>
                <div className="overflow-hidden rounded-xl border border-line shadow-sm transition-all group-hover:-translate-y-1 group-hover:border-accent group-hover:shadow-lg"><TemplateThumb t={t} /></div>
                <p className="mt-2 text-sm font-bold">{t.name}</p><p className="text-xs text-ink-soft">{t.category}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {rows.length === 0 ? (
        <Empty title={archived ? "Nothing archived" : q ? `No proposal matches “${q}”` : "No proposals here yet"} action={!archived && <button type="button" className={btnPrimary} onClick={() => setCreating(true)}>New proposal</button>}>{archived ? "Proposals you archive wait here until you restore them." : "Start from a template and your first proposal is a minute away."}</Empty>
      ) : (
        <ul className="space-y-4">
          {rows.map((p) => {
            const st = STATUS[p.status];
            return (
              <li key={p.id} className="relative rounded-2xl border border-line bg-bg p-5 transition-shadow hover:shadow-md sm:p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={`rounded-md px-2.5 py-1 font-semibold ${p.online ? "bg-green-500/20 text-green-700 dark:text-green-300" : "bg-tint text-ink-soft"}`}>{p.online ? "Online" : "Offline"}</span>
                  <span className={`rounded-md px-2.5 py-1 font-semibold ${st.cls}`}>{st.label}</span>
                  <span className="text-ink-soft">Created: <span className="text-ink">{fmt(p.createdAt)}</span></span>
                  <div className="relative ml-auto">
                    <button type="button" aria-label="More actions" onClick={(e) => { e.stopPropagation(); setMenu(menu === p.id ? null : p.id); }} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-tint"><Icon name="dots" className="h-5 w-5" /></button>
                    {menu === p.id && (
                      <div className="absolute right-0 top-9 z-20 w-52 rounded-2xl border border-line bg-surface p-1.5 text-sm shadow-xl">
                        {[
                          ["Open", () => router.push(`/app/p/${p.id}`)],
                          ["Duplicate", () => router.push(`/app/p/${duplicate(p.id)}`)],
                          [p.favourite ? "Remove favourite" : "Add to favourites", () => update(p.id, (x) => ({ ...x, favourite: !x.favourite }))],
                          [archived ? "Restore" : "Archive", () => update(p.id, (x) => ({ ...x, archived: !x.archived }))],
                          ["Delete", () => { if (confirm(`Delete “${p.title}” for good?`)) remove(p.id); }],
                        ].map(([l, f]) => <button key={l as string} type="button" onClick={f as () => void} className={`block w-full rounded-lg px-3 py-2 text-left font-semibold hover:bg-tint ${l === "Delete" ? "text-red-500" : ""}`}>{l as string}</button>)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="flex items-center gap-2 truncate font-display text-xl font-extrabold"><Link href={`/app/p/${p.id}`} className="truncate hover:text-accent">{p.title}</Link>{p.favourite && <Icon name="star" className="h-4 w-4 shrink-0 text-accent [&_path]:fill-current" />}</h2>
                    <p className="mt-2 text-xs text-ink-soft">Owner: <span className="text-ink">{p.owner}</span>{p.client.name && <> · Client: <span className="text-ink">{p.client.name}</span></>}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                      Shared with:
                      {p.collaborators.map((c) => <span key={c} className="rounded-full bg-tint px-2.5 py-0.5 text-ink">{c}</span>)}
                      <AddInline label="Add collaborator" type="email" placeholder="email@agency.com.au" onAdd={(v) => update(p.id, (x) => ({ ...x, collaborators: [...x.collaborators, v] }))} />
                      {p.labels.map((l) => <span key={l} className="flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-ink">{l}<button type="button" aria-label={`Remove label ${l}`} onClick={() => update(p.id, (x) => ({ ...x, labels: x.labels.filter((y) => y !== l) }))} className="opacity-50 hover:opacity-100"><Icon name="close" className="h-3 w-3" /></button></span>)}
                      <AddInline label="Add label" placeholder="Label" onAdd={(v) => update(p.id, (x) => ({ ...x, labels: [...x.labels, v] }))} />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="mr-1 flex items-baseline gap-1.5"><span className="font-display text-4xl font-extrabold leading-none">{p.views}</span><span className="text-xs text-ink-soft">{p.views === 1 ? "view" : "views"}</span></div>
                    <button type="button" className={ib} title="Duplicate" aria-label="Duplicate" onClick={() => router.push(`/app/p/${duplicate(p.id)}`)}><Icon name="copy" className="h-[18px] w-[18px]" /></button>
                    <button type="button" className={`${ib} ${p.views ? "" : "opacity-50"}`} title="Activity" aria-label="Activity" onClick={() => setActivity(p)}><Icon name="chart" className="h-[18px] w-[18px]" /></button>
                    <Link href={`/app/p/${p.id}/preview`} className={ib} title="Preview" aria-label="Preview"><Icon name="eye" className="h-[18px] w-[18px]" /></Link>
                    <button type="button" className={`${ib} !bg-[#1d2330] !text-white hover:!bg-[#2a3142]`} title="Copy link" aria-label="Copy shareable link" onClick={() => copyLink(p)}><Icon name={copied === p.id ? "check" : "link"} className="h-[18px] w-[18px]" /></button>
                  </div>
                </div>
                {copied === p.id && <p role="status" className="absolute bottom-3 right-6 rounded-full bg-[#1d2330] px-3 py-1 text-xs font-semibold text-white">Link copied. It’s online now.</p>}
              </li>
            );
          })}
        </ul>
      )}

      {creating && <NewProposal template={creating === true ? undefined : creating} onClose={() => setCreating(null)} />}
      {activity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Activity">
          <button type="button" className="absolute inset-0 bg-overlay" aria-label="Close" onClick={() => setActivity(null)} />
          <div className="rise relative w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between"><div><h2 className="font-display text-xl font-extrabold">{activity.title}</h2><p className="text-sm text-ink-soft">{activity.views} {activity.views === 1 ? "view" : "views"}</p></div><button type="button" aria-label="Close" onClick={() => setActivity(null)} className="rounded-full p-2 hover:bg-tint"><Icon name="close" className="h-5 w-5" /></button></div>
            <ol className="mt-5 space-y-3">{(list.find((x) => x.id === activity.id) ?? activity).activity.slice(0, 8).map((a) => <li key={a.id} className="flex gap-3 text-sm"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.kind === "accept" ? "bg-green-500" : a.kind === "callback" ? "bg-accent" : a.kind === "view" ? "bg-mercury" : "bg-ink-soft"}`} /><span><span className="block font-semibold">{a.text}</span><span className="text-xs text-ink-soft">{ago(a.at, now)}</span></span></li>)}</ol>
          </div>
        </div>
      )}
    </>
  );
}

function AddInline({ label, onAdd, placeholder, type = "text" }: { label: string; onAdd: (v: string) => void; placeholder: string; type?: string }) {
  const [on, setOn] = useState(false);
  const [v, setV] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  if (!on) return <button type="button" onClick={() => setOn(true)} className="font-semibold text-accent underline underline-offset-2 hover:brightness-110">{label}</button>;
  return (
    <form className="inline-flex" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onAdd(v.trim()); setV(""); setOn(false); }}>
      <input ref={ref} autoFocus type={type} value={v} onChange={(e) => setV(e.target.value)} onBlur={() => !v && setOn(false)} placeholder={placeholder} aria-label={label} className="h-7 w-40 rounded-full border border-line bg-surface px-3 text-xs text-ink focus:border-accent focus:outline-none" />
    </form>
  );
}
