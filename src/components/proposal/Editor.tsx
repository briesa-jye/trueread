"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon, Mark } from "../Icons";
import { BLOCK_PALETTE, LIBRARY, makeBlock, makeSection, uid, type BlockType, type SectionKey } from "@/lib/proposals/library";
import { encodeProposal, useInventory, useMySections, useMyTemplates, useProposal, useProposals } from "@/lib/proposals/store";
import { FONTS, PALETTES, THEME_DEFAULTS } from "@/lib/proposals/theme";
import { BlockInspector, Color, Group, Row, Seg, SectionInspector, Slider, Toggle } from "./Inspector";
import { fileToDataUrl } from "./Art";
import type { Block, Brand, Proposal, Property, Section } from "@/lib/proposals/types";
import { ProposalDoc, type DocApi } from "./Doc";
import { ShareDialog } from "./ShareDialog";
import { Field, input } from "../dash";

type Panel = "property" | "outline" | "add" | "elements" | "style" | null;
const move = <T,>(arr: T[], i: number, d: -1 | 1) => { const j = i + d; if (j < 0 || j >= arr.length) return arr; const a = [...arr]; [a[i], a[j]] = [a[j], a[i]]; return a; };

export function Editor({ id }: { id: string }) {
  const router = useRouter();
  const { p, edit, undo, redo, canUndo, canRedo } = useProposal(id);
  const { duplicate, remove } = useProposals();
  const selectedRef = useRef<string | null>(null);
  const keyAct = useRef<((k: "delete" | "dup") => void) | null>(null);
  const [inventory] = useInventory();
  const [panel, setPanel] = useState<Panel>("property");
  const [selected, setSelected] = useState<string | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [adding, setAdding] = useState<number | null>(null);
  const [share, setShare] = useState(false);
  const [menu, setMenu] = useState(false);
  const [collab, setCollab] = useState(false);
  const [email, setEmail] = useState("");
  const [mine, setMine] = useMySections();
  const [, setTemplates] = useMyTemplates();
  const [toast, setToast] = useState<string | null>(null);
  const [dragOutline, setDragOutline] = useState<string | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const flash = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(null), 2200); }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (e.key === "Escape") { setSelected(null); setAdding(null); }
      if (!selectedRef.current) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); keyAct.current?.("delete"); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") { e.preventDefault(); keyAct.current?.("dup"); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [undo, redo]);

  const mapSections = useCallback((fn: (s: Section[]) => Section[], key?: string) => edit((x) => ({ ...x, sections: fn(x.sections) }), true, key), [edit]);
  const mapBlocks = useCallback((sid: string, fn: (b: Block[]) => Block[], key?: string) => mapSections((ss) => ss.map((s) => (s.id === sid ? { ...s, blocks: fn(s.blocks) } : s)), key), [mapSections]);

  const api: DocApi = useMemo(() => ({
    selected,
    select: setSelected,
    patchBlock: (sid, bid, patch) => mapBlocks(sid, (bs) => bs.map((b) => (b.id === bid ? ({ ...b, ...(typeof patch === "function" ? patch(b) : patch) } as Block) : b)), `b:${bid}`),
    removeBlock: (sid, bid) => { mapBlocks(sid, (bs) => bs.filter((b) => b.id !== bid)); setSelected(null); },
    moveBlock: (sid, bid, d) => mapBlocks(sid, (bs) => move(bs, bs.findIndex((b) => b.id === bid), d)),
    duplicateBlock: (sid, bid) => mapBlocks(sid, (bs) => { const i = bs.findIndex((b) => b.id === bid); const c = JSON.parse(JSON.stringify(bs[i])) as Block; c.id = uid(); return [...bs.slice(0, i + 1), c, ...bs.slice(i + 1)]; }),
    addBlock: (sid, type) => mapBlocks(sid, (bs) => [...bs, makeBlock(type, p?.property as Property)]),
    patchSection: (sid, patch) => mapSections((ss) => ss.map((s) => (s.id === sid ? { ...s, ...patch } : s)), `s:${sid}`),
    moveSection: (sid, d) => mapSections((ss) => move(ss, ss.findIndex((s) => s.id === sid), d)),
    duplicateSection: (sid) => mapSections((ss) => { const i = ss.findIndex((s) => s.id === sid); const c = JSON.parse(JSON.stringify(ss[i])) as Section; c.id = uid(); c.blocks.forEach((b) => (b.id = uid())); return [...ss.slice(0, i + 1), c, ...ss.slice(i + 1)]; }),
    removeSection: (sid) => { mapSections((ss) => ss.filter((s) => s.id !== sid)); setSelected(null); },
    addSectionAt: (i) => setAdding(i),
    reorderBlock: (fromSid, fromBid, toSid, toBid, after) => mapSections((ss) => {
      let blk: Block | undefined;
      const rest = ss.map((s) => (s.id === fromSid ? { ...s, blocks: s.blocks.filter((b) => { if (b.id === fromBid) { blk = b; return false; } return true; }) } : s));
      if (!blk) return ss;
      return rest.map((s) => { if (s.id !== toSid) return s; const i = s.blocks.findIndex((b) => b.id === toBid); const at = i < 0 ? s.blocks.length : i + (after ? 1 : 0); return { ...s, blocks: [...s.blocks.slice(0, at), blk as Block, ...s.blocks.slice(at)] }; });
    }),
    reorderSection: (fromId, toId, after) => mapSections((ss) => {
      const from = ss.find((s) => s.id === fromId);
      if (!from || fromId === toId) return ss;
      const rest = ss.filter((s) => s.id !== fromId);
      const i = rest.findIndex((s) => s.id === toId);
      return [...rest.slice(0, i + (after ? 1 : 0)), from, ...rest.slice(i + (after ? 1 : 0))];
    }),
    saveSection: (sid) => {
      const sec = p?.sections.find((s) => s.id === sid);
      if (!sec) return;
      setMine((l) => [{ id: uid(), name: sec.name, section: JSON.parse(JSON.stringify(sec)) as Section }, ...l]);
      flash(`Saved “${sec.name}” to your sections`);
    },
    uploadSectionBg: (sid, src) => mapSections((ss) => ss.map((s) => (s.id === sid ? { ...s, src } : s))),
  }), [selected, mapBlocks, mapSections, p, setMine, flash]);

  let selBlock: { b: Block; sid: string } | null = null;
  let selSection: Section | null = null;
  if (p && selected) for (const sec of p.sections) { if (sec.id === selected) selSection = sec; for (const b of sec.blocks) if (b.id === selected) selBlock = { b, sid: sec.id }; }
  useEffect(() => {
    selectedRef.current = selected;
    keyAct.current = (k) => {
      if (selBlock) { if (k === "delete") api.removeBlock(selBlock.sid, selBlock.b.id); else api.duplicateBlock(selBlock.sid, selBlock.b.id); }
      else if (selSection) { if (k === "delete") api.removeSection(selSection.id); else api.duplicateSection(selSection.id); }
    };
  });

  if (!p) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg text-center">
        <p className="font-display text-2xl font-extrabold">That proposal isn’t on this device.</p>
        <p className="max-w-sm text-ink-soft">Proposals are saved in your browser. It may have been deleted, or it was made on another device.</p>
        <Link href="/app" className="rounded-full bg-accent px-6 py-3 text-sm font-bold text-[#0d0d0e]">Back to proposals</Link>
      </div>
    );
  }

  const setProp = (k: keyof Property) => (v: string) => edit((x) => ({ ...x, property: { ...x.property, [k]: v } }), false);
  const insertSection = (key: SectionKey, at: number) => { const s = makeSection(key, p.property); mapSections((ss) => [...ss.slice(0, at), s, ...ss.slice(at)]); setAdding(null); setTimeout(() => document.getElementById(`sec-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); };
  const insertMine = (m: { section: Section }, at: number) => { const c = JSON.parse(JSON.stringify(m.section)) as Section; c.id = uid(); c.blocks.forEach((b) => (b.id = uid())); mapSections((ss) => [...ss.slice(0, at), c, ...ss.slice(at)]); setAdding(null); setTimeout(() => document.getElementById(`sec-${c.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); };
  const sectionOfSelected = (selSection as Section | null) ?? p.sections.find((s) => s.blocks.some((b) => b.id === selected)) ?? p.sections[p.sections.length - 1];
  const setBrand = (x: Partial<Brand>) => edit((c) => ({ ...c, brand: { ...c.brand, ...x } }), true, "brand");
  const saveTemplate = () => { const name = prompt("Name this template", p.title); if (!name) return; setTemplates((l) => [{ id: uid(), name, blurb: `Saved from “${p.title}”`, sections: JSON.parse(JSON.stringify(p.sections)) as Section[], brand: p.brand }, ...l]); flash("Saved to Templates"); };
  const rail: { id: Exclude<Panel, null>; icon: Parameters<typeof Icon>[0]["name"]; label: string }[] = [
    { id: "property", icon: "pin", label: "Property and client" },
    { id: "outline", icon: "layers", label: "Sections" },
    { id: "add", icon: "plus", label: "Add a section" },
    { id: "elements", icon: "type", label: "Add an element" },
    { id: "style", icon: "settings", label: "Brand and style" },
  ];
  const tb = "flex h-9 w-9 items-center justify-center rounded-lg text-[#333] transition-colors hover:bg-black/5 disabled:opacity-30";

  return (
    <div className="flex h-dvh flex-col bg-white text-[#111]" data-editor>
      <header data-no-print className="z-40 flex h-14 shrink-0 items-center gap-3 border-b border-black/10 bg-white px-3">
        <Link href="/app" aria-label="Back to proposals" className="flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-black/5"><Icon name="chevL" className="h-5 w-5" /><Mark className="h-7 w-7" /></Link>
        <input value={p.title} onChange={(e) => edit((x) => ({ ...x, title: e.target.value }), false)} aria-label="Proposal title" className="h-9 w-40 rounded-lg border border-transparent bg-transparent px-2 text-sm font-semibold hover:border-black/10 focus:border-blue-500 focus:outline-none sm:w-64" />
        <div className="mx-auto hidden items-center gap-1 rounded-xl bg-black/5 p-1 sm:flex" role="group" aria-label="Preview size">
          {([["desktop", "desktop", "Desktop"], ["mobile", "phone", "Mobile"]] as const).map(([d, ic, l]) => <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} className={`flex h-8 items-center gap-2 rounded-lg px-4 text-xs font-semibold ${device === d ? "bg-white shadow-sm" : "text-black/55"}`}><Icon name={ic} className="h-4 w-4" />{l}</button>)}
          <Link href={`/app/p/${p.id}/preview?print=1`} target="_blank" className="flex h-8 items-center rounded-lg px-4 text-xs font-semibold text-black/55 hover:text-black">.pdf</Link>
        </div>
        <div className="ml-auto flex items-center gap-0.5">
          <button type="button" className={tb} onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo"><Icon name="undo" className="h-[18px] w-[18px]" /></button>
          <button type="button" className={tb} onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo"><Icon name="redo" className="h-[18px] w-[18px]" /></button>
          <span className="mx-2 h-5 w-px bg-black/10" />
          <div className="relative">
            <button type="button" className={tb} aria-label="Collaborators" title="Collaborators" onClick={() => setCollab((c) => !c)}><Icon name="users" className="h-[18px] w-[18px]" /></button>
            {collab && (
              <div className="absolute right-0 top-11 z-50 w-72 rounded-2xl border border-black/10 bg-white p-4 shadow-2xl">
                <p className="text-sm font-bold">Collaborators</p>
                <ul className="my-3 space-y-1.5 text-sm">
                  <li className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-bold">{p.owner[0]}</span>{p.owner} <span className="text-xs text-black/40">Owner</span></li>
                  {p.collaborators.map((c) => <li key={c} className="flex items-center justify-between gap-2"><span className="truncate">{c}</span><button type="button" aria-label={`Remove ${c}`} onClick={() => edit((x) => ({ ...x, collaborators: x.collaborators.filter((y) => y !== c) }), false)} className="text-black/40 hover:text-red-600"><Icon name="close" className="h-4 w-4" /></button></li>)}
                </ul>
                <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) { edit((x) => ({ ...x, collaborators: [...x.collaborators, email.trim()] }), false); setEmail(""); } }}>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@agency.com.au" aria-label="Collaborator email" className="h-9 min-w-0 flex-1 rounded-lg border border-black/15 px-3 text-sm focus:border-blue-500 focus:outline-none" />
                  <button className="h-9 rounded-lg bg-[#1d2330] px-3 text-sm font-semibold text-white">Add</button>
                </form>
                <p className="mt-2 text-[11px] text-black/45">Teammates are listed here. Live co-editing arrives with accounts.</p>
              </div>
            )}
          </div>
          <Link href={`/app/p/${p.id}/preview`} className={tb} aria-label="Preview" title="Preview"><Icon name="eye" className="h-[18px] w-[18px]" /></Link>
          <div className="relative">
            <button type="button" className={tb} aria-label="More" title="More" onClick={() => setMenu((m) => !m)}><Icon name="dots" className="h-[18px] w-[18px]" /></button>
            {menu && (
              <div className="absolute right-0 top-11 z-50 w-56 rounded-2xl border border-black/10 bg-white p-1.5 text-sm shadow-2xl" onClick={() => setMenu(false)}>
                {[
                  ["Duplicate", () => router.push(`/app/p/${duplicate(p.id)}`)],
                  ["Save as template", saveTemplate],
                  ["Archive", () => { edit((x) => ({ ...x, archived: true }), false); router.push("/app"); }],
                  [p.favourite ? "Remove from favourites" : "Add to favourites", () => edit((x) => ({ ...x, favourite: !x.favourite }), false)],
                  ["Download as JSON", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: "application/json" })); a.download = `${p.title}.json`; a.click(); }],
                  ["Delete proposal", () => { if (confirm("Delete this proposal for good?")) { remove(p.id); router.push("/app"); } }],
                ].map(([l, f]) => <button key={l as string} type="button" onClick={f as () => void} className={`block w-full rounded-lg px-3 py-2 text-left font-medium hover:bg-black/5 ${l === "Delete proposal" ? "text-red-600" : ""}`}>{l as string}</button>)}
              </div>
            )}
          </div>
          <span className={`mx-2 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${p.online ? "bg-green-100 text-green-800" : "bg-black/10 text-black/55"}`}>{p.online ? "Online" : "Offline"}</span>
          <button type="button" onClick={() => setShare(true)} className="flex h-9 items-center gap-2 rounded-lg bg-[#1d2330] px-4 text-sm font-semibold text-white hover:bg-[#2a3142]"><Icon name="share" className="h-4 w-4" /> Share</button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav data-no-print aria-label="Editor tools" className="flex w-14 shrink-0 flex-col items-center gap-1 border-r border-black/10 bg-white py-3">
          {rail.map((r) => <button key={r.id} type="button" title={r.label} aria-label={r.label} aria-pressed={panel === r.id} onClick={() => setPanel(panel === r.id ? null : r.id)} className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${panel === r.id ? "bg-blue-50 text-blue-600" : "text-[#333] hover:bg-black/5"}`}><Icon name={r.icon} className="h-5 w-5" /></button>)}
        </nav>

        {panel && (
          <aside data-no-print className="w-72 shrink-0 overflow-y-auto border-r border-black/10 bg-[#fafbfc] p-4">
            {panel === "property" && (
              <div className="space-y-4 text-black">
                <h2 className="text-sm font-bold">Property and client</h2>
                <Field label="Fill from inventory"><select aria-label="Fill from inventory" className={`${input} bg-white text-black`} value="" onChange={(e) => { const it = inventory.find((i) => i.id === e.target.value); if (it) edit((x) => ({ ...x, title: `${it.address}, ${it.suburb}`, property: { address: it.address, suburb: it.suburb, state: it.state, postcode: it.postcode, type: it.type, land: it.land, beds: it.beds, baths: it.baths, cars: it.cars, council: it.council, zoning: it.zoning, estLow: it.estLow, estHigh: it.estHigh, method: it.method } })); }}><option value="">Choose a property…</option>{inventory.map((i) => <option key={i.id} value={i.id}>{i.address}, {i.suburb}</option>)}</select></Field>
                {([["address", "Address"], ["suburb", "Suburb"], ["postcode", "Postcode"], ["type", "Property type"], ["land", "Land area"], ["beds", "Bedrooms"], ["baths", "Bathrooms"], ["cars", "Car spaces"], ["council", "Local authority"], ["zoning", "Zoning"], ["estLow", "Price from"], ["estHigh", "Price to"], ["method", "Recommended method"]] as [keyof Property, string][]).map(([k, l]) => (
                  <Field key={k} label={l}><input className={`${input} bg-white text-black`} value={p.property[k]} onChange={(e) => setProp(k)(e.target.value)} /></Field>
                ))}
                <h2 className="pt-2 text-sm font-bold">Client</h2>
                <Field label="Client name" hint="Fills [Client_name]."><input className={`${input} bg-white text-black`} value={p.client.name} onChange={(e) => edit((x) => ({ ...x, client: { ...x.client, name: e.target.value } }), false)} /></Field>
                <Field label="Client email"><input type="email" className={`${input} bg-white text-black`} value={p.client.email} onChange={(e) => edit((x) => ({ ...x, client: { ...x.client, email: e.target.value } }), false)} /></Field>
              </div>
            )}
            {panel === "outline" && (
              <div className="text-black">
                <h2 className="mb-3 text-sm font-bold">Sections</h2>
                <ol className="space-y-1.5">
                  {p.sections.map((s, i) => (
                    <li key={s.id} draggable onDragStart={(e) => { setDragOutline(s.id); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", s.id); }} onDragEnd={() => setDragOutline(null)} onDragOver={(e) => { if (dragOutline && dragOutline !== s.id) e.preventDefault(); }} onDrop={(e) => { e.preventDefault(); if (dragOutline) { const from = p.sections.findIndex((x) => x.id === dragOutline); api.reorderSection(dragOutline, s.id, from < i); } setDragOutline(null); }} className={`group flex cursor-grab items-center gap-1 rounded-xl border bg-white px-2 py-1.5 text-sm ${dragOutline === s.id ? "opacity-40" : ""} ${selected === s.id ? "border-blue-500" : "border-black/10"} ${s.hidden ? "opacity-60" : ""}`}>
                      <button type="button" onClick={() => { setSelected(s.id); document.getElementById(`sec-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="min-w-0 flex-1 truncate text-left font-medium"><span className="mr-2 font-mono text-[11px] text-black/40">{i + 1}</span>{s.name}{s.hidden && <span className="ml-2 text-[10px] font-bold uppercase text-black/40">Hidden</span>}</button>
                      <button type="button" aria-label="Move up" onClick={() => api.moveSection(s.id, -1)} className="rounded p-1 text-black/40 hover:bg-black/5 hover:text-black"><Icon name="arrow" className="h-3.5 w-3.5 -rotate-90" /></button>
                      <button type="button" aria-label="Move down" onClick={() => api.moveSection(s.id, 1)} className="rounded p-1 text-black/40 hover:bg-black/5 hover:text-black"><Icon name="arrow" className="h-3.5 w-3.5 rotate-90" /></button>
                      <button type="button" aria-label="Delete" onClick={() => api.removeSection(s.id)} className="rounded p-1 text-black/40 hover:bg-red-50 hover:text-red-600"><Icon name="trash" className="h-3.5 w-3.5" /></button>
                    </li>
                  ))}
                </ol>
                <button type="button" onClick={() => setAdding(p.sections.length)} className="mt-3 w-full rounded-xl border border-dashed border-black/25 py-2.5 text-sm font-semibold hover:bg-white">+ Add a section</button>
              </div>
            )}
            {panel === "add" && <SectionPicker mine={mine} onMine={(m) => insertMine(m, p.sections.length)} onPick={(k) => insertSection(k, p.sections.length)} />}
            {panel === "elements" && (
              <div className="text-black">
                <h2 className="mb-1 text-sm font-bold">Add an element</h2>
                <p className="mb-3 text-xs text-black/55">Goes into {sectionOfSelected ? <b>{sectionOfSelected.name}</b> : "the proposal"}. Select a block to choose a different section.</p>
                <div className="grid grid-cols-2 gap-2">
                  {BLOCK_PALETTE.map((b) => <button key={b.type} type="button" disabled={!sectionOfSelected} onClick={() => sectionOfSelected && api.addBlock(sectionOfSelected.id, b.type as BlockType)} className="rounded-xl border border-black/10 bg-white p-3 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/50 disabled:opacity-40"><span className="block text-sm font-semibold">{b.label}</span><span className="text-[11px] leading-tight text-black/50">{b.hint}</span></button>)}
                </div>
              </div>
            )}
            {panel === "style" && (
              <div className="text-black">
                <h2 className="mb-1 text-sm font-bold">Brand and style</h2>
                <p className="mb-2 text-xs text-black/55">These apply to the whole proposal.</p>
                <Group title="Colours">
                  <Row text="Palettes">
                    <div className="grid grid-cols-4 gap-1.5">
                      {PALETTES.map((pl) => (
                        <button key={pl.name} type="button" title={pl.name} aria-label={`${pl.name} palette`} onClick={() => setBrand({ accent: pl.accent, dark: pl.dark, tint: pl.tint })} className={`overflow-hidden rounded-lg border ${p.brand.accent === pl.accent ? "border-blue-600 ring-2 ring-blue-200" : "border-black/10"}`}>
                          <span className="flex h-7"><span className="flex-1" style={{ background: pl.accent }} /><span className="flex-1" style={{ background: pl.dark }} /><span className="flex-1" style={{ background: pl.tint }} /></span>
                          <span className="block bg-white py-0.5 text-[9px] font-semibold">{pl.name}</span>
                        </button>
                      ))}
                    </div>
                  </Row>
                  <Color text="Accent" value={p.brand.accent} onChange={(c) => c && setBrand({ accent: c })} />
                  <Color text="Dark sections" value={p.brand.dark ?? THEME_DEFAULTS.dark} onChange={(c) => setBrand({ dark: c })} />
                  <Color text="Soft sections" value={p.brand.tint ?? THEME_DEFAULTS.tint} onChange={(c) => setBrand({ tint: c })} />
                </Group>
                <Group title="Type">
                  <Row text="Headings">
                    <div className="grid grid-cols-2 gap-1.5">{FONTS.map((f) => <button key={f.key} type="button" aria-pressed={(p.brand.head ?? p.brand.font) === f.key} onClick={() => setBrand({ head: f.key })} className={`rounded-lg border px-2 py-2 text-left ${(p.brand.head ?? p.brand.font) === f.key ? "border-blue-600 bg-blue-50" : "border-black/10 bg-white hover:bg-black/5"}`}><span className="block text-xl leading-none" style={{ fontFamily: f.stack }}>{f.sample}</span><span className="text-[10px] font-semibold text-black/55">{f.label}</span></button>)}</div>
                  </Row>
                  <Row text="Body text">
                    <div className="grid grid-cols-2 gap-1.5">{FONTS.map((f) => <button key={f.key} type="button" aria-pressed={p.brand.font === f.key} onClick={() => setBrand({ font: f.key })} className={`rounded-lg border px-2 py-2 text-left ${p.brand.font === f.key ? "border-blue-600 bg-blue-50" : "border-black/10 bg-white hover:bg-black/5"}`}><span className="block text-xl leading-none" style={{ fontFamily: f.stack }}>{f.sample}</span><span className="text-[10px] font-semibold text-black/55">{f.label}</span></button>)}</div>
                  </Row>
                </Group>
                <Group title="Shape and width">
                  <Slider text="Corner roundness" value={p.brand.radius} min={0} max={36} unit="px" auto="12px" onChange={(radius) => setBrand({ radius })} />
                  <Row text="Content width"><Seg name="Content width" value={p.brand.width ?? "normal"} onChange={(width) => setBrand({ width })} options={[{ v: "narrow", l: "Narrow" }, { v: "normal", l: "Normal" }, { v: "wide", l: "Wide" }]} /></Row>
                </Group>
                <Group title="Logo and header">
                  <Row text="Agency name"><input className={`${input} bg-white text-black`} value={p.brand.agency} onChange={(e) => setBrand({ agency: e.target.value })} /></Row>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => logoRef.current?.click()} className="h-9 flex-1 rounded-lg bg-[#1d2330] text-xs font-semibold text-white">{p.brand.logo ? "Replace logo" : "Upload logo"}</button>
                    {p.brand.logo && <button type="button" onClick={() => setBrand({ logo: undefined })} className="h-9 rounded-lg border border-black/15 px-3 text-xs font-semibold">Remove</button>}
                  </div>
                  <input ref={logoRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setBrand({ logo: await fileToDataUrl(f, 600) }); e.target.value = ""; }} />
                  <Toggle text="Show a header bar" on={!!p.brand.header} onChange={(header) => setBrand({ header })} />
                  {p.brand.header && <Row text="Header colour"><Seg name="Header colour" value={p.brand.headerBg ?? "white"} onChange={(headerBg) => setBrand({ headerBg })} options={[{ v: "white", l: "White" }, { v: "dark", l: "Dark" }, { v: "accent", l: "Brand" }]} /></Row>}
                </Group>
                <Group title="Agent" open={false}>
                  {(["name", "title", "phone", "email"] as const).map((k) => <Field key={k} label={k[0].toUpperCase() + k.slice(1)}><input className={`${input} bg-white text-black`} value={p.agent[k]} onChange={(e) => edit((x) => ({ ...x, agent: { ...x.agent, [k]: e.target.value } }), false)} /></Field>)}
                </Group>
              </div>
            )}
          </aside>
        )}

        <main className="min-w-0 flex-1 overflow-auto bg-[#eceef2]" onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div className={`mx-auto my-0 transition-[max-width] duration-300 ${device === "mobile" ? "my-6 max-w-[390px] overflow-hidden rounded-[2rem] border-[10px] border-[#1d2330] shadow-2xl" : "max-w-[1180px] shadow-sm"}`}>
            <ProposalDoc live p={p} api={api} />
          </div>
        </main>

        {(selBlock || selSection) && (
          <aside data-no-print aria-label="Element settings" className="w-80 shrink-0 overflow-y-auto border-l border-black/10 bg-[#fafbfc] px-4 pb-6 text-black">
            <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-2 border-b border-black/10 bg-[#fafbfc] px-4 py-3">
              <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wider text-black/45">{selBlock ? "Element" : "Section"}</p><p className="truncate text-sm font-bold">{selBlock ? BLOCK_PALETTE.find((x) => x.type === selBlock!.b.type)?.label ?? selBlock.b.type : selSection!.name}</p></div>
              <div className="flex items-center gap-1">
                {selBlock && <button type="button" onClick={() => setSelected(selBlock!.sid)} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50">Section</button>}
                <button type="button" aria-label="Close settings" onClick={() => setSelected(null)} className="rounded-lg p-1.5 hover:bg-black/5"><Icon name="close" className="h-4 w-4" /></button>
              </div>
            </div>
            {selBlock ? <BlockInspector key={selBlock.b.id} p={p} b={selBlock.b} sid={selBlock.sid} api={api} /> : <SectionInspector key={selSection!.id} p={p} s={selSection!} api={api} />}
          </aside>
        )}
      </div>
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#1d2330] px-5 py-2.5 text-sm font-semibold text-white shadow-xl">{toast}</div>}

      {adding !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Add a section">
          <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close" onClick={() => setAdding(null)} />
          <div className="rise relative max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 text-black shadow-2xl">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-extrabold">Add a section</h2><button type="button" onClick={() => setAdding(null)} aria-label="Close" className="rounded-full p-2 hover:bg-black/5"><Icon name="close" className="h-5 w-5" /></button></div>
            <SectionPicker wide mine={mine} onMine={(m) => insertMine(m, adding)} onPick={(k) => insertSection(k, adding)} />
          </div>
        </div>
      )}
      {share && <ShareDialog p={p} edit={edit} onClose={() => setShare(false)} encode={encodeProposal} />}
    </div>
  );
}

function SectionPicker({ onPick, wide, mine, onMine }: { onPick: (k: SectionKey) => void; wide?: boolean; mine: { id: string; name: string; section: Section }[]; onMine: (m: { section: Section }) => void }) {
  const cats = [...new Set(LIBRARY.map((l) => l.category))];
  return (
    <div className="space-y-5 text-black">
      {!wide && <h2 className="text-sm font-bold">Add a section</h2>}
      {mine.length > 0 && (
        <div>
          <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-black/45">My sections</p>
          <div className={`grid gap-2 ${wide ? "sm:grid-cols-2" : ""}`}>{mine.map((m) => <button key={m.id} type="button" onClick={() => onMine(m)} className="rounded-xl border border-blue-200 bg-blue-50/40 p-3 text-left transition-colors hover:border-blue-400"><span className="block text-sm font-semibold">{m.name}</span><span className="text-xs text-black/55">{m.section.blocks.length} elements · saved by you</span></button>)}</div>
        </div>
      )}
      {cats.map((c) => (
        <div key={c}>
          <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-black/45">{c}</p>
          <div className={`grid gap-2 ${wide ? "sm:grid-cols-2" : ""}`}>
            {LIBRARY.filter((l) => l.category === c).map((l) => <button key={l.key} type="button" onClick={() => onPick(l.key)} className="rounded-xl border border-black/10 bg-white p-3 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/50"><span className="block text-sm font-semibold">{l.name}</span><span className="text-xs text-black/55">{l.blurb}</span></button>)}
          </div>
        </div>
      ))}
    </div>
  );
}

export type { Proposal };
