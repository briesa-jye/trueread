"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "../Icons";
import { setTheme, useTheme } from "../Theme";
import { LIBRARY, SAMPLE_PROPERTY, TEMPLATES, makeProposal, makeSection, DEFAULT_SETTINGS, uid, type Template } from "@/lib/proposals/library";
import { useInventory, useIntegrations, useMySections, useMyTemplates, useProposals, useSeen, useSettings, useTeam } from "@/lib/proposals/store";
import type { InventoryItem, Property, Proposal } from "@/lib/proposals/types";
import { Card, Empty, Field, Select, Tabs, btnGhost, btnPrimary, input } from "../dash";
import { Pill } from "../ui";
import { DocThumb, TemplateThumb } from "./Thumb";
import { NewProposal } from "./NewProposal";
import { ProposalDoc } from "./Doc";

export function Head({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>{lead && <p className="mt-2 max-w-2xl text-ink-soft">{lead}</p>}</div>
      {children}
    </div>
  );
}

/* ---------- templates ---------- */
export function TemplatesView() {
  const cats = ["All", ...new Set(TEMPLATES.map((t) => t.category))];
  const [cat, setCat] = useState("All");
  const [use, setUse] = useState<Template | null>(null);
  const router = useRouter();
  const [mine, setMine] = useMyTemplates();
  const [settings] = useSettings();
  const { add } = useProposals();
  const openMine = (t: (typeof mine)[number]) => {
    const base = makeProposal({ keys: [], settings, property: SAMPLE_PROPERTY, client: { name: "", email: "" } });
    const sections = JSON.parse(JSON.stringify(t.sections)) as typeof t.sections;
    sections.forEach((x) => { x.id = uid(); x.blocks.forEach((b) => (b.id = uid())); });
    const p = { ...base, title: t.name, sections, brand: { ...t.brand } };
    add(p);
    router.push(`/app/p/${p.id}`);
  };
  return (
    <>
      <Head title="Templates" lead="Proven layouts for every kind of proposal. Pick one, add your property and client, and send." />
      {mine.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 font-display text-lg font-extrabold">Your templates</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {mine.map((t) => {
              const p = { ...makeProposal({ keys: [], settings, property: SAMPLE_PROPERTY }), sections: t.sections, brand: t.brand };
              return (
                <li key={t.id}>
                  <button type="button" onClick={() => openMine(t)} className="group block w-full text-left" aria-label={`Use ${t.name}`}>
                    <div className="overflow-hidden rounded-2xl border border-line shadow-sm transition-all group-hover:-translate-y-1 group-hover:border-accent group-hover:shadow-xl"><DocThumb proposal={p} sections={3} ratio={0.9} /></div>
                    <p className="mt-3 font-display text-lg font-extrabold">{t.name}</p><p className="text-sm text-ink-soft">{t.sections.length} sections · yours</p>
                  </button>
                  <button type="button" onClick={() => { if (confirm(`Delete “${t.name}”?`)) setMine((l) => l.filter((x) => x.id !== t.id)); }} className="mt-1 text-xs font-semibold text-ink-soft underline underline-offset-2 hover:text-red-500">Delete</button>
                </li>
              );
            })}
          </ul>
          <h2 className="mb-1 mt-12 font-display text-lg font-extrabold">Trueread templates</h2>
        </section>
      )}
      <div className="mb-6 flex flex-wrap gap-2">{cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`h-10 rounded-full border px-4 text-sm font-semibold ${cat === c ? "border-accent bg-accent/20" : "border-line text-ink-soft hover:bg-tint"}`}>{c}</button>)}</div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.filter((t) => cat === "All" || t.category === cat).map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => setUse(t)} className="group block w-full text-left" aria-label={`Use ${t.name}`}>
              <div className="overflow-hidden rounded-2xl border border-line shadow-sm transition-all group-hover:-translate-y-1 group-hover:border-accent group-hover:shadow-xl"><TemplateThumb t={t} sections={3} ratio={0.9} /></div>
              <div className="mt-3 flex items-center justify-between gap-2"><p className="font-display text-lg font-extrabold">{t.name}</p><Pill>{t.category}</Pill></div>
              <p className="text-sm text-ink-soft">{t.blurb}</p>
            </button>
          </li>
        ))}
      </ul>
      {use && <NewProposal template={use} onClose={() => setUse(null)} />}
    </>
  );
}

/* ---------- sections ---------- */
export function SectionsView() {
  const cats = ["All", ...new Set(LIBRARY.map((l) => l.category))];
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<string | null>(null);
  const settings = DEFAULT_SETTINGS;
  const [mine, setMine] = useMySections();
  const demo = useMemo(() => makeProposal({ keys: [], settings, property: SAMPLE_PROPERTY, client: { name: "Alex Morgan", email: "" } }), [settings]);
  return (
    <>
      <Head title="Sections" lead="The building blocks. Add any of these to a proposal from the editor, then change every word." />
      {mine.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 font-display text-lg font-extrabold">My sections</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {mine.map((m) => (
              <li key={m.id}>
                <div className="overflow-hidden rounded-2xl border border-line shadow-sm"><DocThumb proposal={{ ...demo, sections: [m.section] }} sections={1} ratio={0.62} /></div>
                <div className="mt-3 flex items-center justify-between"><p className="font-display font-extrabold">{m.name}</p><button type="button" onClick={() => setMine((l) => l.filter((x) => x.id !== m.id))} className="text-xs font-semibold text-ink-soft underline underline-offset-2 hover:text-red-500">Delete</button></div>
                <p className="text-sm text-ink-soft">Saved from the editor. Add it from “Add a section”.</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="mb-6 flex flex-wrap gap-2">{cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`h-10 rounded-full border px-4 text-sm font-semibold ${cat === c ? "border-accent bg-accent/20" : "border-line text-ink-soft hover:bg-tint"}`}>{c}</button>)}</div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {LIBRARY.filter((l) => cat === "All" || l.category === cat).map((l) => {
          const p: Proposal = { ...demo, sections: [makeSection(l.key, SAMPLE_PROPERTY)] };
          return (
            <li key={l.key}>
              <button type="button" onClick={() => setOpen(l.key)} className="group block w-full text-left">
                <div className="overflow-hidden rounded-2xl border border-line shadow-sm transition-all group-hover:-translate-y-1 group-hover:border-accent group-hover:shadow-lg"><DocThumb proposal={p} sections={1} ratio={0.62} /></div>
                <div className="mt-3 flex items-center justify-between"><p className="font-display font-extrabold">{l.name}</p><Pill>{l.category}</Pill></div>
                <p className="text-sm text-ink-soft">{l.blurb}</p>
              </button>
            </li>
          );
        })}
      </ul>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" className="absolute inset-0 bg-overlay" aria-label="Close" onClick={() => setOpen(null)} />
          <div className="rise relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-line bg-surface shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-6 py-4"><p className="font-display text-lg font-extrabold">{LIBRARY.find((l) => l.key === open)?.name}</p><div className="flex items-center gap-2"><Link href="/app" className={btnGhost}>Use it in a proposal</Link><button type="button" onClick={() => setOpen(null)} aria-label="Close" className="rounded-full p-2 hover:bg-tint"><Icon name="close" className="h-5 w-5" /></button></div></div>
            <ProposalDoc p={{ ...demo, sections: [makeSection(LIBRARY.find((l) => l.key === open)!.key, SAMPLE_PROPERTY)] }} />
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- inventory ---------- */
const BLANK: Property = { ...SAMPLE_PROPERTY, address: "", suburb: "", postcode: "" };
export function InventoryView() {
  const [items, setItems] = useInventory();
  const [f, setF] = useState<Property>(BLANK);
  const [q, setQ] = useState("");
  const [create, setCreate] = useState<InventoryItem | null>(null);
  const [settings] = useSettings();
  const { add } = useProposals();
  const set = (k: keyof Property) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const rows = items.filter((i) => `${i.address} ${i.suburb}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Head title="Inventory" lead="Your properties, ready to drop into any proposal." />
      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <div>
          <input className={`${input} mb-4 max-w-sm`} placeholder="Search properties" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search properties" />
          {rows.length === 0 ? <Empty title="No properties yet">Add your first on the right.</Empty> : (
            <div className="overflow-x-auto rounded-2xl border border-line bg-bg">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="border-b border-line text-xs text-ink-soft"><tr>{["Address", "Home", "Price guide", "Status", ""].map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {rows.map((i) => (
                    <tr key={i.id} className="hover:bg-tint/60">
                      <td className="px-4 py-3.5"><p className="font-bold">{i.address}</p><p className="text-xs text-ink-soft">{i.suburb} {i.state} {i.postcode}</p></td>
                      <td className="px-4 py-3.5 text-ink-soft">{i.type} · {i.beds} bed · {i.baths} bath · {i.cars} car</td>
                      <td className="px-4 py-3.5">{i.estLow} – {i.estHigh}</td>
                      <td className="px-4 py-3.5"><select aria-label="Status" value={i.status} onChange={(e) => setItems((l) => l.map((x) => (x.id === i.id ? { ...x, status: e.target.value as InventoryItem["status"] } : x)))} className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold">{["Appraisal", "Listed", "Sold"].map((s) => <option key={s}>{s}</option>)}</select></td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right"><button type="button" onClick={() => setCreate(i)} className="mr-1 rounded-full bg-accent/20 px-3 py-1.5 text-xs font-bold hover:bg-accent/35">New proposal</button><button type="button" aria-label={`Delete ${i.address}`} onClick={() => setItems((l) => l.filter((x) => x.id !== i.id))} className="rounded-full p-2 text-ink-soft hover:bg-tint"><Icon name="trash" className="h-4 w-4" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <form className="space-y-3 self-start rounded-2xl border border-line bg-bg p-5" onSubmit={(e) => { e.preventDefault(); if (!f.address.trim()) return; setItems((l) => [{ ...f, id: uid(), status: "Appraisal" }, ...l]); setF(BLANK); }}>
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Add a property</p>
          <Field label="Address"><input className={input} value={f.address} onChange={set("address")} placeholder="12 Byron Street" /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Suburb"><input className={input} value={f.suburb} onChange={set("suburb")} /></Field><Field label="Postcode"><input className={input} value={f.postcode} onChange={set("postcode")} inputMode="numeric" /></Field></div>
          <div className="grid grid-cols-3 gap-3"><Field label="Beds"><input className={input} value={f.beds} onChange={set("beds")} inputMode="numeric" /></Field><Field label="Baths"><input className={input} value={f.baths} onChange={set("baths")} inputMode="numeric" /></Field><Field label="Cars"><input className={input} value={f.cars} onChange={set("cars")} inputMode="numeric" /></Field></div>
          <div className="grid grid-cols-2 gap-3"><Field label="Price from"><input className={input} value={f.estLow} onChange={set("estLow")} /></Field><Field label="Price to"><input className={input} value={f.estHigh} onChange={set("estHigh")} /></Field></div>
          <button className={`${btnPrimary} w-full`}>Add property</button>
        </form>
      </div>
      {create && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"><button type="button" className="absolute inset-0 bg-overlay" aria-label="Close" onClick={() => setCreate(null)} />
          <div className="rise relative w-full max-w-sm rounded-3xl border border-line bg-surface p-6 shadow-2xl"><h2 className="font-display text-xl font-extrabold">Which template?</h2>
            <ul className="mt-4 space-y-2">{TEMPLATES.slice(0, 6).map((t) => <li key={t.id}><Link href="#" onClick={(e) => { e.preventDefault(); const p = makeProposal({ template: t, settings, property: create }); add(p); location.href = `/app/p/${p.id}`; }} className="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-sm font-semibold hover:bg-tint">{t.name}<Icon name="arrow" className="h-4 w-4" /></Link></li>)}</ul>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- integrations ---------- */
const INTEGRATIONS = [
  { id: "maps", name: "Google Maps", kind: "Maps", blurb: "Real maps and street view in your property sections." },
  { id: "domain", name: "Domain", kind: "Listings data", blurb: "Pull sold and available comparables automatically." },
  { id: "rea", name: "realestate.com.au", kind: "Listings data", blurb: "Match your listings and enquiries." },
  { id: "corelogic", name: "CoreLogic / Cotality", kind: "Property data", blurb: "Valuations, sales history and land details." },
  { id: "rex", name: "Rex", kind: "CRM", blurb: "Send proposals from contacts and log activity back." },
  { id: "vaultre", name: "VaultRE", kind: "CRM", blurb: "Sync contacts and listings." },
  { id: "agentbox", name: "Agentbox", kind: "CRM", blurb: "Sync contacts and listings." },
  { id: "zapier", name: "Zapier", kind: "Automation", blurb: "Trigger anything when a proposal is viewed or accepted." },
  { id: "mailchimp", name: "Mailchimp", kind: "Email", blurb: "Send proposals to a list." },
];
export function IntegrationsView() {
  const [on, setOn] = useIntegrations();
  return (
    <>
      <Head title="Integrations" lead="Connect the tools you already use. These switches show how the connections will work; live syncing arrives with accounts." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INTEGRATIONS.map((i) => {
          const c = on.includes(i.id);
          return (
            <li key={i.id} className="flex flex-col rounded-2xl border border-line bg-bg p-5">
              <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/20 font-display text-lg font-extrabold">{i.name[0]}</span><div><p className="font-bold">{i.name}</p><p className="text-xs text-ink-soft">{i.kind}</p></div>{c && <Pill tone="accent">Connected</Pill>}</div>
              <p className="mt-3 flex-1 text-sm text-ink-soft">{i.blurb}</p>
              <button type="button" onClick={() => setOn((l) => (c ? l.filter((x) => x !== i.id) : [...l, i.id]))} className={`${c ? btnGhost : btnPrimary} mt-4 self-start`}>{c ? "Disconnect" : "Connect"}</button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ---------- team ---------- */
export function TeamView() {
  const [team, setTeam] = useTeam();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"Admin" | "Creator">("Creator");
  return (
    <>
      <Head title="Team" lead="Admins manage the agency. Creators build and send proposals." />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
          {team.map((m) => (
            <li key={m.id} className="flex items-center gap-4 px-5 py-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/25 text-sm font-bold">{m.name[0]?.toUpperCase()}</span>
              <div className="min-w-0 flex-1"><p className="truncate font-bold">{m.name}{m.pending && <span className="ml-2 text-xs font-semibold text-ink-soft">Pending</span>}</p><p className="truncate text-sm text-ink-soft">{m.email}</p></div>
              <select aria-label={`Role for ${m.name}`} value={m.role} onChange={(e) => setTeam((t) => t.map((x) => (x.id === m.id ? { ...x, role: e.target.value as "Admin" | "Creator" } : x)))} className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold"><option>Admin</option><option>Creator</option></select>
              {m.id !== "m1" && <button type="button" aria-label={`Remove ${m.name}`} onClick={() => setTeam((t) => t.filter((x) => x.id !== m.id))} className="rounded-full p-2 text-ink-soft hover:bg-tint"><Icon name="close" className="h-4 w-4" /></button>}
            </li>
          ))}
        </ul>
        <form className="space-y-3 self-start rounded-2xl border border-line bg-bg p-5" onSubmit={(e) => { e.preventDefault(); if (!email.includes("@")) return; setTeam((t) => [...t, { id: uid(), name: email.split("@")[0], email: email.trim(), role, pending: true }]); setEmail(""); }}>
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Invite a teammate</p>
          <Field label="Email"><input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@agency.com.au" /></Field>
          <Field label="Role"><Select label="Role" value={role} onChange={(v) => setRole(v as "Admin" | "Creator")} options={[{ value: "Creator", label: "Creator" }, { value: "Admin", label: "Admin" }]} /></Field>
          <button className={`${btnPrimary} w-full`}>Add to team</button>
          <p className="text-xs text-ink-soft">Invitations are saved here. Emails are sent once accounts are switched on.</p>
        </form>
      </div>
    </>
  );
}

/* ---------- settings ---------- */
export function SettingsView() {
  const [tab, setTab] = useState<"agent" | "brand" | "appearance" | "data">("agent");
  const [s, setS] = useSettings();
  const theme = useTheme();
  const k = (key: keyof typeof s) => (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, [key]: e.target.value });
  return (
    <>
      <Head title="Settings" />
      <Tabs<"agent" | "brand" | "appearance" | "data"> value={tab} onChange={setTab} tabs={[{ id: "agent", label: "Your profile" }, { id: "brand", label: "Agency and brand" }, { id: "appearance", label: "Appearance" }, { id: "data", label: "Your data" }]} />
      {tab === "agent" && (
        <div className="max-w-lg space-y-4"><p className="text-sm text-ink-soft">These fill every new proposal: your name, title and contact details in the letter and agent card.</p>
          {(["name", "title", "phone", "email"] as const).map((key) => <Field key={key} label={key[0].toUpperCase() + key.slice(1)}><input className={input} value={s[key]} onChange={k(key)} /></Field>)}</div>
      )}
      {tab === "brand" && (
        <div className="max-w-lg space-y-4"><p className="text-sm text-ink-soft">New proposals start with your agency name, colour and typeface. Change them per proposal in the editor.</p>
          <Field label="Agency name"><input className={input} value={s.agency} onChange={k("agency")} /></Field>
          <Field label="Company name"><input className={input} value={s.company} onChange={k("company")} /></Field>
          <Field label="Accent colour"><div className="flex items-center gap-3"><input type="color" aria-label="Accent colour" value={s.accent} onChange={k("accent")} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-bg p-1" /><code className="text-sm">{s.accent}</code></div></Field>
          <Field label="Typeface"><div className="grid grid-cols-2 gap-3">{(["sans", "serif"] as const).map((f) => <button key={f} type="button" aria-pressed={s.font === f} onClick={() => setS({ ...s, font: f })} className={`rounded-2xl border p-4 text-left text-xl ${s.font === f ? "border-accent bg-accent/10" : "border-line"}`} style={{ fontFamily: f === "serif" ? "Georgia, serif" : undefined }}>Aa<span className="block text-xs capitalize text-ink-soft">{f}</span></button>)}</div></Field>
        </div>
      )}
      {tab === "appearance" && (
        <div className="grid max-w-lg grid-cols-2 gap-4">{(["light", "dark"] as const).map((t) => <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)} className={`rounded-2xl border p-4 text-left ${theme === t ? "border-accent ring-2 ring-accent/30" : "border-line"}`}><span className={`block h-20 rounded-xl border ${t === "dark" ? "border-[#333] bg-[#1f1e1d]" : "border-[#ddd] bg-[#fbfaf8]"}`}><span className="m-3 block h-2 w-10 rounded-full bg-[#E3832E]" /></span><span className="mt-3 block text-sm font-bold capitalize">{t}</span></button>)}</div>
      )}
      {tab === "data" && (
        <Card className="max-w-lg" title="Stored on this device only"><p className="text-sm text-ink-soft">Proposals, inventory, team and settings live in this browser until accounts are switched on. Shared links carry the proposal inside them. Resetting restores the sample proposals.</p><button className={`${btnGhost} mt-4`} onClick={() => { if (!confirm("Reset everything to the sample data?")) return; Object.keys(localStorage).filter((x) => x.startsWith("trueread:")).forEach((x) => localStorage.removeItem(x)); location.reload(); }}>Reset the demo</button></Card>
      )}
    </>
  );
}

/* ---------- notifications ---------- */
export function NotificationsView() {
  const { list } = useProposals();
  const [seen, setSeen] = useSeen();
  const [now] = useState(() => Date.now());
  const rows = useMemo(() => list.flatMap((p) => p.activity.filter((a) => a.kind !== "edit").map((a) => ({ ...a, p }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 40), [list]);
  useEffect(() => { const t = setTimeout(() => setSeen(new Date().toISOString()), 1500); return () => clearTimeout(t); }, [setSeen]);
  const ago = (iso: string) => { const m = Math.max(0, (now - new Date(iso).getTime()) / 60000); return m < 60 ? `${Math.round(m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  return (
    <>
      <Head title="Notifications" lead="When a client opens, accepts or asks about a proposal." />
      {rows.length === 0 ? <Empty title="Nothing yet">Share a proposal and you’ll see when it’s opened.</Empty> : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
          {rows.map((r) => (
            <li key={r.id}><Link href={`/app/p/${r.p.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-tint/60">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${r.kind === "accept" ? "bg-green-500/20" : r.kind === "callback" ? "bg-accent/25" : "bg-tint"}`}><Icon name={r.kind === "accept" ? "check" : r.kind === "callback" ? "phone" : r.kind === "view" ? "eye" : "share"} className="h-[18px] w-[18px]" /></span>
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.text}</p><p className="truncate text-sm text-ink-soft">{r.p.title}</p></div>
              <span className="flex items-center gap-2 text-xs text-ink-soft">{r.at > seen && <span className="h-2 w-2 rounded-full bg-red-500" />}{ago(r.at)}</span>
            </Link></li>
          ))}
        </ul>
      )}
    </>
  );
}

/* ---------- help ---------- */
export function HelpView() {
  return (
    <>
      <Head title="Help" lead="From blank page to accepted proposal." />
      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        {[["1 · Start from a template", "Choose a layout, then your property and client. [Client_name], [Property_address] and the rest fill themselves in.", "/app/templates"], ["2 · Make it yours", "Click any text to edit it. Hover a section for its toolbar, or press + to add more. Upload your own photos.", "/app"], ["3 · Share one link", "Switch the proposal online, copy the link and send it. No attachments. Or save it as a PDF.", "/app"], ["4 · Hear back", "Notifications tell you when it’s opened, accepted, or when your client asks for a call back.", "/app/notifications"]].map(([t, b, h]) => (
          <Link key={t} href={h} className="rounded-2xl border border-line bg-bg p-5 transition-colors hover:bg-tint"><p className="font-display text-lg font-extrabold">{t}</p><p className="mt-1 text-sm text-ink-soft">{b}</p></Link>
        ))}
      </div>
      <div className="divide-y divide-line rounded-2xl border border-line bg-bg">
        {[["Where are my proposals kept?", "In this browser, on this device, until accounts are switched on. Download any proposal as JSON from the editor’s menu."], ["Why do the comparable sales look generic?", "They’re sample figures. Connect a data provider under Integrations (coming) or edit every price and address by hand."], ["Does the link work on my client’s phone?", "Yes. The proposal travels inside the link and opens in any browser."], ["How do I get a PDF?", "Open the editor, choose .pdf at the top, then Save as PDF in the print dialog."]].map(([q, a]) => (
          <details key={q} className="group px-6 py-5"><summary className="flex cursor-pointer list-none items-center justify-between font-semibold">{q}<Icon name="down" className="h-5 w-5 text-ink-soft transition-transform group-open:rotate-180" /></summary><p className="mt-3 text-ink-soft">{a}</p></details>
        ))}
      </div>
    </>
  );
}
