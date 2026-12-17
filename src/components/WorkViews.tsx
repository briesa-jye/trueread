"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BUYERS, HOMES, KINDS, LEADS, PLANS, STATES, fullAddress, money, shortMoney, specs, type Home } from "@/lib/homes";
import { useLists, useSavedSearches, useWatched } from "@/lib/app-state";
import { useStored } from "@/lib/store";
import { Icon } from "./Icons";
import { Pill } from "./ui";
import { Card, Empty, Field, Select, btnGhost, btnPrimary, input } from "./dash";
import { HomeSheet } from "./HomeSheet";

export function ListsView() {
  const [lists, setLists] = useLists();
  const [name, setName] = useState("");
  const [open, setOpen] = useState<Home | null>(null);
  return (
    <>
      <form className="mb-8 flex max-w-lg gap-2" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; setLists((l) => [...l, { id: `l${Date.now()}`, name: name.trim(), homes: [] }]); setName(""); }}>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Name a new list, like “Inspect on Saturday”" aria-label="New list name" />
        <button className={`${btnPrimary} h-11 shrink-0`}><Icon name="plus" className="h-4 w-4" /> New list</button>
      </form>
      <div className="grid gap-5 lg:grid-cols-2">
        {lists.map((l) => {
          const homes = l.homes.map((id) => HOMES.find((h) => h.id === id)).filter((h): h is Home => !!h);
          return (
            <Card key={l.id} title={`${l.name} · ${homes.length}`} action={l.id !== "shortlist" ? <button type="button" onClick={() => setLists((x) => x.filter((y) => y.id !== l.id))} className="text-xs font-semibold text-ink-soft underline underline-offset-4 hover:text-ink">Delete</button> : undefined}>
              {homes.length === 0 ? <p className="text-sm text-ink-soft">Nothing here yet. Open a home in <Link href="/app/search" className="font-semibold text-accent hover:underline">Search</Link> and add it.</p> : (
                <ul className="divide-y divide-line">
                  {homes.map((h) => (
                    <li key={h.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <button type="button" onClick={() => setOpen(h)} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-bold hover:text-accent">{fullAddress(h)}</span><span className="text-xs text-ink-soft">{specs(h) || h.advertised}</span></button>
                      <span className="font-display font-extrabold">{shortMoney(h.guide)}</span>
                      <button type="button" aria-label={`Remove ${h.address}`} onClick={() => setLists((x) => x.map((y) => (y.id === l.id ? { ...y, homes: y.homes.filter((id) => id !== h.id) } : y)))} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-tint"><Icon name="close" className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
      {open && <HomeSheet home={open} onClose={() => setOpen(null)} />}
    </>
  );
}

export function SavedSearchesView() {
  const [saved, setSaved] = useSavedSearches();
  if (saved.length === 0) return <Empty title="No saved searches yet" action={<Link href="/app/search" className={btnPrimary}>Go to Search</Link>}>Run a search, then choose “Save this search” to come back to it in one click.</Empty>;
  return (
    <ul className="space-y-3">
      {saved.map((s) => (
        <li key={s.id} className="flex items-center gap-4 rounded-2xl border border-line bg-bg p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/20"><Icon name="bookmark" className="h-5 w-5" /></span>
          <p className="min-w-0 flex-1 truncate font-bold">{s.label || "Every home"}</p>
          <Link href={`/app/search?${s.query}`} className={btnGhost}>Run</Link>
          <button type="button" aria-label={`Delete ${s.label}`} onClick={() => setSaved((x) => x.filter((y) => y.id !== s.id))} className="flex h-10 w-10 items-center justify-center rounded-full text-ink-soft hover:bg-tint"><Icon name="close" className="h-4 w-4" /></button>
        </li>
      ))}
    </ul>
  );
}

type Mine = { id: string; address: string; suburb: string; state: string; guide: string; kind: string };
export function ListingsView() {
  const [mine, setMine] = useStored<Mine[]>("my-listings", []);
  const [f, setF] = useState<Mine>({ id: "", address: "", suburb: "", state: "NSW", guide: "", kind: "House" });
  const set = (k: keyof Mine) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div>
        {mine.length === 0 ? <Empty title="You haven’t added a listing yet">Add one to see it the way buyers see it, and to find buyers whose search it fits.</Empty> : (
          <ul className="space-y-3">
            {mine.map((m) => (
              <li key={m.id} className="flex items-center gap-4 rounded-2xl border border-line bg-bg p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20"><Icon name="store" className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1"><p className="truncate font-bold">{m.address}, {m.suburb} {m.state}</p><p className="text-sm text-ink-soft">{m.kind} · guide {money(Number(m.guide.replace(/\D/g, "")) || null)}</p></div>
                <Link href="/app/find-buyers" className={btnGhost}>Find buyers</Link>
                <button type="button" aria-label="Remove" onClick={() => setMine((x) => x.filter((y) => y.id !== m.id))} className="flex h-10 w-10 items-center justify-center rounded-full text-ink-soft hover:bg-tint"><Icon name="close" className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form className="space-y-3 self-start rounded-2xl border border-line bg-bg p-5" onSubmit={(e) => { e.preventDefault(); if (!f.address.trim()) return; setMine((x) => [...x, { ...f, id: `m${Date.now()}` }]); setF({ ...f, address: "", suburb: "", guide: "" }); }}>
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Add a listing</p>
        <Field label="Address"><input className={input} value={f.address} onChange={(e) => set("address")(e.target.value)} placeholder="44 Queens Road" /></Field>
        <Field label="Suburb"><input className={input} value={f.suburb} onChange={(e) => set("suburb")(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="State"><Select label="State" value={f.state} onChange={set("state")} options={STATES.map((s) => ({ value: s, label: s }))} /></Field>
          <Field label="Kind"><Select label="Kind" value={f.kind} onChange={set("kind")} options={KINDS.map((s) => ({ value: s, label: s }))} /></Field>
        </div>
        <Field label="Price guide"><input className={input} inputMode="numeric" value={f.guide} onChange={(e) => set("guide")(e.target.value)} placeholder="$1,500,000" /></Field>
        <button className={`${btnPrimary} w-full`}>Add listing</button>
      </form>
    </div>
  );
}

export function MarketplaceView() {
  const [f, setF] = useState({ suburb: "", state: "NSW", kind: "", beds: "", price: "" });
  const [sent, setSent] = useStored<string[]>("contacted", []);
  const limit = 50;
  const rows = useMemo(() => BUYERS.filter((b) => (!f.state || b.state === f.state) && (!f.kind || b.kind === f.kind) && (!f.beds || b.beds <= Number(f.beds)) && (!f.suburb || b.suburbs.some((s) => s.toLowerCase().includes(f.suburb.toLowerCase()))) && (!f.price || b.budget >= Number(f.price.replace(/[^\d]/g, "")))), [f]);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const contacted = BUYERS.filter((b) => sent.includes(b.id));
  return (
    <>
      <div className="rounded-2xl border border-line bg-bg p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Suburb"><input className={input} value={f.suburb} onChange={(e) => set("suburb")(e.target.value)} placeholder="Any" /></Field>
          <Field label="State"><Select label="State" value={f.state} onChange={set("state")} options={[{ value: "", label: "Any" }, ...STATES.map((s) => ({ value: s, label: s }))]} /></Field>
          <Field label="Kind of home"><Select label="Kind of home" value={f.kind} onChange={set("kind")} options={[{ value: "", label: "Any" }, ...KINDS.map((s) => ({ value: s, label: s }))]} /></Field>
          <Field label="Your price" hint="Buyers whose budget reaches it."><input className={input} inputMode="numeric" value={f.price} onChange={(e) => set("price")(e.target.value)} placeholder="$1,500,000" /></Field>
        </div>
        <button type="button" className="mt-4 text-sm font-semibold underline underline-offset-4 hover:text-accent" onClick={() => setF({ suburb: "", state: "NSW", kind: "", beds: "", price: "" })}>Clear</button>
      </div>
      <p className="mb-3 mt-8 text-sm text-ink-soft">{rows.length} {rows.length === 1 ? "buyer" : "buyers"} looking{f.state ? ` in ${f.state}` : ""}. You’ve sent {sent.length} of this month’s {limit} messages.</p>
      {rows.length === 0 ? <Empty title="No buyers fit that yet">Try fewer filters, or another suburb.</Empty> : <BuyerList rows={rows} sent={sent} onContact={(id) => setSent((s) => [...s, id])} />}
      <p className="mt-4 text-xs text-ink-soft">Each buyer chose to list this. You see what they want, never who they are, until they say they’re interested.</p>
      <h2 className="mt-10 border-b border-line pb-3 font-display text-lg font-extrabold">Buyers you’ve contacted</h2>
      {contacted.length === 0 ? <p className="mt-4 text-ink-soft">None yet.</p> : <ul className="mt-2 divide-y divide-line">{contacted.map((b) => <li key={b.id} className="flex justify-between py-3 text-sm"><span>{b.kind} · {b.suburbs.join(", ")}</span><Pill tone="accent">Message sent</Pill></li>)}</ul>}
    </>
  );
}

function BuyerList({ rows, sent, onContact }: { rows: typeof BUYERS; sent: string[]; onContact: (id: string) => void }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {rows.map((b) => (
        <li key={b.id} className="flex flex-col rounded-2xl border border-line bg-bg p-5">
          <div className="flex items-center justify-between"><p className="eyebrow">Posted {b.posted.toLowerCase()}</p><Pill tone="accent">Up to {shortMoney(b.budget)}</Pill></div>
          <p className="mt-3 font-display text-lg font-extrabold">{b.kind}, {b.beds}+ bed</p>
          <p className="text-sm text-ink-soft">{b.suburbs.join(", ")} {b.state} · {b.baths}+ bath · {b.cars}+ car</p>
          <button type="button" disabled={sent.includes(b.id)} onClick={() => onContact(b.id)} className={`${sent.includes(b.id) ? btnGhost : btnPrimary} mt-4 self-start disabled:opacity-60`}>{sent.includes(b.id) ? "Message sent" : "Contact buyer"}</button>
        </li>
      ))}
    </ul>
  );
}

export function FindBuyersView() {
  const [mine] = useStored<Mine[]>("my-listings", []);
  const sample = HOMES.filter((h) => h.guide && h.status === "For sale").slice(0, 4);
  const options = [...mine.map((m) => ({ id: m.id, label: `${m.address}, ${m.suburb}`, suburb: m.suburb, guide: Number(m.guide.replace(/\D/g, "")) || 0 })), ...sample.map((h) => ({ id: h.id, label: fullAddress(h), suburb: h.suburb, guide: h.guide ?? 0 }))];
  const [sel, setSel] = useState(options[0]?.id ?? "");
  const [sent, setSent] = useStored<string[]>("contacted", []);
  const cur = options.find((o) => o.id === sel) ?? options[0];
  const rows = cur ? BUYERS.filter((b) => b.suburbs.some((s) => s.toLowerCase() === cur.suburb.toLowerCase()) || (b.budget >= cur.guide * 0.9 && b.budget <= cur.guide * 1.4)) : [];
  return (
    <>
      <div className="max-w-lg"><Field label="A listing to match"><Select label="Listing" value={cur?.id ?? ""} onChange={setSel} options={options.map((o) => ({ value: o.id, label: o.label }))} /></Field></div>
      <p className="mb-3 mt-8 text-sm text-ink-soft">{rows.length} {rows.length === 1 ? "buyer's search fits" : "buyers’ searches fit"} this home. You’ve sent {sent.length} of this month’s 50 messages.</p>
      {rows.length === 0 ? <Empty title="No buyer fits this one yet">Buyers arrive as they list what they want. Check back, or open the Buyer marketplace.</Empty> : <BuyerList rows={rows} sent={sent} onContact={(id) => setSent((s) => [...s, id])} />}
    </>
  );
}

export function SellerLeadsView() {
  const [taken, setTaken] = useStored<string[]>("leads", []);
  return (
    <ul className="space-y-3">
      {LEADS.map((l) => (
        <li key={l.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-bg p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20"><Icon name="mail" className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1"><p className="font-bold">{l.name}</p><p className="text-sm text-ink-soft">{l.detail}</p><p className="mt-1 text-xs text-ink-soft">{l.when}</p></div>
          <button type="button" disabled={taken.includes(l.id)} onClick={() => setTaken((t) => [...t, l.id])} className={`${taken.includes(l.id) ? btnGhost : btnPrimary} disabled:opacity-60`}>{taken.includes(l.id) ? "Requested" : "Request intro"}</button>
        </li>
      ))}
    </ul>
  );
}

export function AlertsView() {
  const [watched, setWatched] = useWatched();
  const [sub, setSub] = useState("");
  const [on, setOn] = useStored<{ drops: boolean; rises: boolean; listings: boolean; sold: boolean }>("alert-kinds", { drops: true, rises: false, listings: true, sold: false });
  const rows: [keyof typeof on, string, string][] = [["drops", "Price guide drops", "When a guide goes down."], ["rises", "Price guide rises", "When a guide goes up."], ["listings", "New listings", "A home Trueread hasn’t seen before."], ["sold", "Sold or under offer", "When a home leaves the market."]];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Suburbs your alerts watch">
        <ul className="mb-4 flex flex-wrap gap-2">{watched.length === 0 && <li className="text-sm text-ink-soft">No suburbs yet.</li>}{watched.map((w) => <li key={w} className="flex items-center gap-1 rounded-full bg-tint py-1.5 pl-4 pr-1.5 text-sm font-semibold">{w}<button type="button" aria-label={`Stop watching ${w}`} onClick={() => setWatched((x) => x.filter((y) => y !== w))} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-line"><Icon name="close" className="h-3.5 w-3.5" /></button></li>)}</ul>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const s = sub.trim(); if (s && !watched.includes(s)) setWatched((x) => [...x, s]); setSub(""); }}><input className={input} value={sub} onChange={(e) => setSub(e.target.value)} placeholder="Add a suburb" aria-label="Add a suburb" /><button className={`${btnPrimary} h-11`}>Add</button></form>
      </Card>
      <Card title="Tell me about">
        <ul className="divide-y divide-line">
          {rows.map(([k, t, d]) => (
            <li key={k} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
              <div className="flex-1"><p className="text-sm font-bold">{t}</p><p className="text-xs text-ink-soft">{d}</p></div>
              <button type="button" role="switch" aria-checked={on[k]} aria-label={t} onClick={() => setOn({ ...on, [k]: !on[k] })} className={`relative h-7 w-12 rounded-full transition-colors ${on[k] ? "bg-accent" : "bg-line"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on[k] ? "left-6" : "left-1"}`} /></button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export function PricingView() {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PLANS.map((p) => {
          const current = p.name === "Agent Pro Plus";
          return (
            <div key={p.name} className={`flex flex-col rounded-2xl border p-6 ${current ? "border-accent bg-accent/10" : "border-line bg-bg"}`}>
              <div className="flex items-center justify-between"><p className="eyebrow">{p.who}</p>{current ? <Pill tone="accent">Your plan</Pill> : p.hot ? <Pill tone="accent">Popular</Pill> : null}</div>
              <h2 className="mt-3 font-display text-xl font-extrabold">{p.name}</h2>
              <p className="mt-2 font-display text-4xl font-extrabold">{p.price}<span className="text-base font-semibold text-ink-soft"> {p.per}</span></p>
              <p className="mt-3 text-sm text-ink-soft">{p.note}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">{p.features.map((x) => <li key={x} className="flex gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{x}</li>)}</ul>
              <button disabled className={`${btnGhost} mt-6 opacity-70`} title="Billing isn’t switched on in the demo">{current ? "Current plan" : "Billing opens at launch"}</button>
            </div>
          );
        })}
      </div>
    </>
  );
}
