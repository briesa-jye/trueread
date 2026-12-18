"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "../Icons";
import { MERGE_FIELDS, makeBlock, mergeValues, uid, type BlockType as PaletteType } from "@/lib/proposals/library";
import type { Block, Fmt, Proposal, Section, Style } from "@/lib/proposals/types";
import { WIDTH, docVars, isDark, sectionLook } from "@/lib/proposals/theme";
import { LiveMap, MapArt, Photo, fileToDataUrl } from "./Art";

/* ---------- the editing API the editor passes down. Absent when the document is only being read. ---------- */
export type DocApi = {
  selected: string | null;
  select: (id: string | null) => void;
  patchBlock: (sid: string, bid: string, patch: Partial<Block> | ((b: Block) => Partial<Block>)) => void;
  removeBlock: (sid: string, bid: string) => void;
  moveBlock: (sid: string, bid: string, dir: -1 | 1) => void;
  duplicateBlock: (sid: string, bid: string) => void;
  addBlock: (sid: string, type: PaletteType) => void;
  patchSection: (sid: string, patch: Partial<Section>) => void;
  moveSection: (sid: string, dir: -1 | 1) => void;
  duplicateSection: (sid: string) => void;
  removeSection: (sid: string) => void;
  addSectionAt: (index: number) => void;
  uploadSectionBg: (sid: string, src: string) => void;
  reorderBlock: (fromSid: string, fromBid: string, toSid: string, toBid: string, after: boolean) => void;
  reorderSection: (fromId: string, toId: string, after: boolean) => void;
  saveSection: (sid: string) => void;
};
let dragB: { sid: string; bid: string } | null = null;
let dragS: string | null = null;

const onAccent = (hex: string) => (isDark(hex) ? "#fff" : "#111");
function styleOf(s?: Style): CSSProperties {
  const o: CSSProperties = {};
  if (!s) return o;
  if (s.mt != null) o.marginTop = s.mt;
  if (s.mb != null) o.marginBottom = s.mb;
  if (s.px != null) o.paddingInline = s.px;
  if (s.py != null) o.paddingBlock = s.py;
  if (s.bg) o.background = s.bg;
  if (s.color) o.color = s.color;
  if (s.radius != null) o.borderRadius = s.radius;
  if (s.maxW) o.maxWidth = s.maxW;
  if (s.self === "center") { o.marginLeft = "auto"; o.marginRight = "auto"; } else if (s.self === "right") o.marginLeft = "auto";
  if (s.border) o.border = "1px solid rgba(120,120,120,.35)";
  if (s.shadow) o.boxShadow = "0 24px 48px -20px rgba(0,0,0,.35)";
  if (s.opacity != null) o.opacity = s.opacity;
  return o;
}
export function fmtStyle(f?: Fmt): CSSProperties | undefined {
  if (!f) return undefined;
  const o: CSSProperties = {};
  if (f.size) o.fontSize = `clamp(${Math.round(f.size * 0.55)}px, ${(f.size / 11).toFixed(2)}cqw, ${f.size}px)`;
  if (f.weight) o.fontWeight = f.weight;
  if (f.italic != null) o.fontStyle = f.italic ? "italic" : "normal";
  if (f.upper) o.textTransform = "uppercase";
  if (f.track != null) o.letterSpacing = `${f.track}em`;
  if (f.lh) o.lineHeight = f.lh;
  if (f.color) o.color = f.color;
  return o;
}
const hd = (f: Fmt | undefined, def: boolean) => ((f?.head ?? def) ? "doc-head" : "");
export type DocActions = {
  onAccept?: (name: string) => void;
  onCallback?: (name: string, phone: string) => void;
};

type Ctx = { p: Proposal; api?: DocApi; actions?: DocActions; sid: string };
const v = (p: Proposal) => mergeValues(p);

/* ---------- text with **bold** and [Merge_fields] ---------- */
function Rich({ text, p, editing }: { text: string; p: Proposal; editing: boolean }) {
  const vals = v(p);
  const out: ReactNode[] = [];
  text.split("**").forEach((seg, i) => {
    const parts = seg.split(/(\[[A-Za-z_]+\])/g);
    const nodes = parts.map((part, j) => {
      const m = /^\[([A-Za-z_]+)\]$/.exec(part);
      if (!m) return part;
      const key = m[1];
      if (key === "price") return `${p.property.estLow} – ${p.property.estHigh}`;
      if (!(MERGE_FIELDS as readonly string[]).includes(key)) return part;
      const val = vals[key];
      if (val) return val;
      return editing ? <mark key={j} className="rounded bg-yellow-300 px-1 text-inherit">{part}</mark> : key === "Client_name" ? "there" : "";
    });
    out.push(i % 2 ? <strong key={i} className="font-extrabold">{nodes}</strong> : <span key={i}>{nodes}</span>);
  });
  return <>{out}</>;
}

/** Click to edit, in place. Shows the raw text (with merge fields) while you type. */
function Edit({ value, onCommit, p, className = "", single = false, editable, style }: { value: string; onCommit: (s: string) => void; p: Proposal; className?: string; single?: boolean; editable: boolean; style?: CSSProperties }) {
  const [on, setOn] = useState(false);
  if (!editable) return <div style={style} className={`whitespace-pre-wrap ${className}`}><Rich text={value} p={p} editing={false} /></div>;
  if (!on)
    return (
      <div style={style} tabIndex={0} role="textbox" aria-label="Edit text" onFocus={() => setOn(true)} onClick={() => setOn(true)} className={`min-h-[1em] cursor-text whitespace-pre-wrap rounded-md outline-offset-4 hover:outline hover:outline-1 hover:outline-dashed hover:outline-blue-400/70 ${className}`}>
        {value ? <Rich text={value} p={p} editing /> : <span className="opacity-40">Type here</span>}
      </div>
    );
  return (
    <div
      key="edit"
      contentEditable
      suppressContentEditableWarning
      spellCheck
      ref={(el) => {
        if (el && !el.dataset.init) {
          el.dataset.init = "1";
          el.innerText = value;
          el.focus();
          const r = document.createRange();
          r.selectNodeContents(el);
          r.collapse(false);
          const s = window.getSelection();
          s?.removeAllRanges();
          s?.addRange(r);
        }
      }}
      onBlur={(e) => { onCommit(e.currentTarget.innerText.replace(/\n+$/, "")); setOn(false); }}
      onKeyDown={(e) => { if (e.key === "Escape" || (single && e.key === "Enter")) { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); } }}
      style={style}
      className={`whitespace-pre-wrap rounded-md bg-blue-50/60 outline outline-2 outline-offset-4 outline-blue-500 ${className}`}
    />
  );
}

const HSIZE = { xl: "text-4xl @2xl:text-6xl @4xl:text-7xl", lg: "text-3xl @2xl:text-5xl", md: "text-xl @2xl:text-3xl" } as const;
const TSIZE = { sm: "text-xs leading-relaxed opacity-70", md: "text-[15px] leading-relaxed @2xl:text-base", lg: "text-base tracking-[0.4em] @2xl:text-xl" } as const;
const ALIGN = { left: "text-left", center: "text-center", right: "text-right" } as const;
const RATIO = { wide: "aspect-[16/10]", square: "aspect-square", portrait: "aspect-[4/5]", banner: "aspect-[21/8]" } as const;

/* ---------- block toolbar ---------- */
function Tool({ label, onClick, children, danger }: { label: string; onClick: () => void; children: ReactNode; danger?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={(e) => { e.stopPropagation(); onClick(); }} className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${danger ? "hover:bg-red-500/30" : "hover:bg-white/15"}`}>{children}</button>
  );
}

function BlockShell({ b, ctx, children, extra }: { b: Block; ctx: Ctx; children: ReactNode; extra?: ReactNode }) {
  const { api, sid } = ctx;
  const [over, setOver] = useState<"top" | "bottom" | null>(null);
  const st = styleOf(b.style);
  const hidden = !!b.style?.hidden;
  if (!api) return hidden ? null : b.style ? <div style={st}>{children}</div> : <>{children}</>;
  const on = api.selected === b.id;
  return (
    <div
      style={st}
      className={`group/block relative rounded-lg ${hidden ? "opacity-40" : ""} ${over === "top" ? "shadow-[0_-4px_0_0_#3b82f6]" : over === "bottom" ? "shadow-[0_4px_0_0_#3b82f6]" : ""} ${on ? "outline outline-2 outline-offset-4 outline-blue-500" : "hover:outline hover:outline-1 hover:outline-offset-4 hover:outline-blue-400/50"}`}
      onClick={(e) => { e.stopPropagation(); api.select(b.id); }}
      onDragOver={(e) => { if (!dragB || dragB.bid === b.id) return; e.preventDefault(); e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); setOver(e.clientY < r.top + r.height / 2 ? "top" : "bottom"); }}
      onDragLeave={() => setOver(null)}
      onDrop={(e) => { if (!dragB) return; e.preventDefault(); e.stopPropagation(); api.reorderBlock(dragB.sid, dragB.bid, sid, b.id, over === "bottom"); dragB = null; setOver(null); }}
    >
      {hidden && <span data-no-print className="absolute left-2 top-2 z-10 rounded-full bg-black px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Hidden from client</span>}
      {on && (
        <>
          <div data-no-print draggable title="Drag to move" aria-label="Drag to move" onDragStart={(e) => { dragB = { sid, bid: b.id }; e.dataTransfer.setData("text/plain", b.id); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => { dragB = null; }} onClick={(e) => e.stopPropagation()} className="absolute -left-9 top-0 z-30 flex h-8 w-6 cursor-grab items-center justify-center rounded-md bg-[#1d2330] text-white/80 shadow-lg active:cursor-grabbing">
            <svg viewBox="0 0 10 16" className="h-4 w-2.5" fill="currentColor" aria-hidden="true">{[2, 8, 14].flatMap((y) => [2, 8].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" />))}</svg>
          </div>
          <div data-no-print className="absolute -top-12 right-0 z-30 flex items-center gap-0.5 rounded-xl bg-[#1d2330] p-1 text-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-white/60">{b.type}</span>
            {extra}
            <Tool label="Move up" onClick={() => api.moveBlock(sid, b.id, -1)}><Icon name="arrow" className="h-4 w-4 -rotate-90" /></Tool>
            <Tool label="Move down" onClick={() => api.moveBlock(sid, b.id, 1)}><Icon name="arrow" className="h-4 w-4 rotate-90" /></Tool>
            <Tool label="Duplicate" onClick={() => api.duplicateBlock(sid, b.id)}><Icon name="copy" className="h-4 w-4" /></Tool>
            <Tool label="Delete" danger onClick={() => api.removeBlock(sid, b.id)}><Icon name="trash" className="h-4 w-4" /></Tool>
          </div>
        </>
      )}
      {children}
    </div>
  );
}

/* ---------- blocks ---------- */
function BlockView({ b, ctx }: { b: Block; ctx: Ctx }) {
  const { p, api, sid } = ctx;
  const editable = !!api;
  const patch = (x: Partial<Block>) => api?.patchBlock(sid, b.id, x);
  const accent = p.brand.accent;
  const fileRef = useRef<HTMLInputElement>(null);

  switch (b.type) {
    case "heading":
      return (
        <BlockShell b={b} ctx={ctx} extra={
          <>
            {(["left", "center", "right"] as const).map((a) => <Tool key={a} label={`Align ${a}`} onClick={() => patch({ align: a } as Partial<Block>)}><span className={`text-[10px] font-bold ${b.align === a ? "text-white" : "text-white/45"}`}>{a[0].toUpperCase()}</span></Tool>)}
            {(["md", "lg", "xl"] as const).map((s) => <Tool key={s} label={`Size ${s}`} onClick={() => patch({ size: s } as Partial<Block>)}><span className={`text-[10px] font-bold ${b.size === s ? "text-white" : "text-white/45"}`}>{s}</span></Tool>)}
          </>
        }>
          <Edit editable={editable} p={p} single value={b.text} onCommit={(s) => patch({ text: s } as Partial<Block>)} style={fmtStyle(b.fmt)} className={`font-light leading-[1.1] tracking-tight [&_strong]:font-extrabold ${hd(b.fmt, true)} ${HSIZE[b.size]} ${ALIGN[b.align]} ${b.italic ? "italic" : ""}`} />
        </BlockShell>
      );
    case "text":
      return (
        <BlockShell b={b} ctx={ctx}>
          <Edit editable={editable} p={p} value={b.text} onCommit={(s) => patch({ text: s } as Partial<Block>)} style={fmtStyle(b.fmt)} className={`${hd(b.fmt, false)} ${TSIZE[b.size ?? "md"]} ${ALIGN[b.align]}`} />
        </BlockShell>
      );
    case "image":
      return (
        <BlockShell b={b} ctx={ctx} extra={
          <>
            <Tool label="Replace image" onClick={() => fileRef.current?.click()}><Icon name="image" className="h-4 w-4" /></Tool>
            {b.src && <Tool label="Remove photo" onClick={() => patch({ src: undefined } as Partial<Block>)}><Icon name="close" className="h-4 w-4" /></Tool>}
          </>
        }>
          <Photo art={b.art} src={b.src} seed={b.art === "agent" ? p.agent.name : b.id} className={`w-full ${RATIO[b.ratio]} ${b.ratio === "portrait" ? "max-w-[17rem] @3xl:max-w-none" : ""} ${b.round ? "rounded-[28px]" : "rounded-[var(--pr)]"}`} />
          {editable && <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) patch({ src: await fileToDataUrl(f) } as Partial<Block>); e.target.value = ""; }} />}
        </BlockShell>
      );
    case "specs": {
      const rows: [string, string][] = [["Property type", p.property.type], ["Land area", p.property.land], ["Bedrooms", p.property.beds], ["Bathrooms", p.property.baths], ["Car spaces", p.property.cars], ["Local authority", p.property.council]];
      return (
        <BlockShell b={b} ctx={ctx}>
          <h3 className="doc-head mb-4 text-3xl font-extrabold tracking-tight @2xl:text-5xl">Your <span className="font-light">property</span></h3>
          <dl className="border-t border-black/80">
            {rows.map(([k, val]) => (
              <div key={k} className="flex justify-between border-b border-black/80 py-3 text-[15px]"><dt>{k}</dt><dd className="text-right">{val || "—"}</dd></div>
            ))}
          </dl>
          {editable && <p data-no-print className="mt-2 text-xs text-black/40">Fills from the Property panel.</p>}
        </BlockShell>
      );
    }
    case "map":
      return <BlockShell b={b} ctx={ctx}><MapArt label={b.label} suburb={p.property.suburb} query={[p.property.address, p.property.suburb, p.property.state, p.property.postcode, "Australia"].filter(Boolean).join(", ")} className="aspect-[4/3] w-full" /></BlockShell>;
    case "price":
      return (
        <BlockShell b={b} ctx={ctx}>
          <Edit editable={editable} p={p} single value={b.label} onCommit={(s) => patch({ label: s } as Partial<Block>)} className="text-sm font-semibold uppercase tracking-widest opacity-60" />
          <p className="doc-head mt-2 text-4xl font-extrabold tracking-tight @2xl:text-6xl" style={{ color: accent }}>{p.property.estLow || "$—"} <span className="font-light opacity-50">to</span> {p.property.estHigh || "$—"}</p>
        </BlockShell>
      );
    case "comps":
      return (
        <BlockShell b={b} ctx={ctx} extra={
          <>
            {([2, 3, 4] as const).map((n) => <Tool key={n} label={`${n} columns`} onClick={() => patch({ columns: n } as Partial<Block>)}><span className={`text-[11px] font-bold ${b.columns === n ? "text-white" : "text-white/45"}`}>{n}</span></Tool>)}
            <Tool label="Add property" onClick={() => patch({ items: [...b.items, { id: uid(), address: "1 New Street", suburb: p.property.suburb, beds: 3, baths: 2, cars: 1, note: "Sold recently", price: "$0", art: "house" }] } as Partial<Block>)}><Icon name="plus" className="h-4 w-4" /></Tool>
          </>
        }>
          <div className={`grid grid-cols-1 gap-x-5 gap-y-8 @lg:grid-cols-2 ${b.columns === 3 ? "@3xl:grid-cols-3" : b.columns === 4 ? "@3xl:grid-cols-4" : ""}`}>
            {b.items.map((c) => {
              const set = (x: Partial<typeof c>) => patch({ items: b.items.map((i) => (i.id === c.id ? { ...i, ...x } : i)) } as Partial<Block>);
              return (
                <div key={c.id} className="group/c relative">
                  <Photo art={c.art} seed={c.id} className="aspect-[4/3] w-full rounded-[var(--pr)]" />
                  <Edit editable={editable} p={p} single value={c.address.toUpperCase()} onCommit={(s) => set({ address: s })} className="mt-3 text-lg font-semibold leading-tight tracking-wide" />
                  <p className="text-sm text-black/70">{c.suburb}</p>
                  <p className="text-sm text-black/70">{c.beds} bedrooms, {c.baths} bathrooms, {c.cars} carparks</p>
                  <Edit editable={editable} p={p} single value={c.note} onCommit={(s) => set({ note: s })} className="text-sm text-black/70" />
                  <Edit editable={editable} p={p} single value={c.price} onCommit={(s) => set({ price: s })} className="mt-1 text-base font-bold" />
                  {editable && <button data-no-print type="button" aria-label="Remove property" onClick={(e) => { e.stopPropagation(); patch({ items: b.items.filter((i) => i.id !== c.id) } as Partial<Block>); }} className="absolute right-2 top-2 hidden h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white group-hover/c:flex"><Icon name="close" className="h-3.5 w-3.5" /></button>}
                </div>
              );
            })}
          </div>
        </BlockShell>
      );
    case "schools":
      return (
        <BlockShell b={b} ctx={ctx} extra={<Tool label="Add school" onClick={() => patch({ items: [...b.items, { id: uid(), name: "New school", type: "Government" }] } as Partial<Block>)}><Icon name="plus" className="h-4 w-4" /></Tool>}>
          <h3 className="doc-head mb-5 text-3xl font-extrabold tracking-tight @2xl:text-5xl">Nearby <span className="font-light">Schools</span></h3>
          <ul className="divide-y divide-black/15 border-y border-black/15">
            {b.items.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                <Edit editable={editable} p={p} single value={s.name} onCommit={(t) => patch({ items: b.items.map((i) => (i.id === s.id ? { ...i, name: t } : i)) } as Partial<Block>)} />
                <span className="flex items-center gap-3">
                  <Edit editable={editable} p={p} single value={s.type} onCommit={(t) => patch({ items: b.items.map((i) => (i.id === s.id ? { ...i, type: t } : i)) } as Partial<Block>)} className="text-black/60" />
                  {editable && <button data-no-print type="button" aria-label="Remove school" onClick={() => patch({ items: b.items.filter((i) => i.id !== s.id) } as Partial<Block>)} className="text-black/30 hover:text-red-600"><Icon name="close" className="h-3.5 w-3.5" /></button>}
                </span>
              </li>
            ))}
          </ul>
        </BlockShell>
      );
    case "methods":
      return <Methods b={b} ctx={ctx} />;
    case "timeline":
      return (
        <BlockShell b={b} ctx={ctx} extra={<Tool label="Add step" onClick={() => patch({ steps: [...b.steps, { id: uid(), title: "New step", items: ["Item"] }] } as Partial<Block>)}><Icon name="plus" className="h-4 w-4" /></Tool>}>
          <ol className="relative mx-auto max-w-2xl space-y-5 pl-9 before:absolute before:bottom-6 before:left-[11px] before:top-6 before:w-px before:bg-black/25">
            {b.steps.map((s) => (
              <li key={s.id} className="relative">
                <span className="absolute -left-9 top-5 h-[22px] w-[22px] rounded-full border-[5px] border-white shadow ring-1 ring-black/15" style={{ background: accent }} />
                <div className="overflow-hidden rounded-[var(--pr)] bg-[var(--pd)] text-white shadow-sm">
                  <Edit editable={editable} p={p} single value={s.title.toUpperCase()} onCommit={(t) => patch({ steps: b.steps.map((x) => (x.id === s.id ? { ...x, title: t } : x)) } as Partial<Block>)} className="px-5 py-3.5 text-sm font-bold tracking-wider" />
                  <div className="bg-white px-5 py-4 text-sm text-black/80">
                    <Edit editable={editable} p={p} value={s.items.join("\n")} onCommit={(t) => patch({ steps: b.steps.map((x) => (x.id === s.id ? { ...x, items: t.split("\n").filter(Boolean) } : x)) } as Partial<Block>)} className="leading-7" />
                  </div>
                </div>
                {editable && <button data-no-print type="button" aria-label="Remove step" onClick={() => patch({ steps: b.steps.filter((x) => x.id !== s.id) } as Partial<Block>)} className="absolute right-3 top-3 text-white/50 hover:text-white"><Icon name="close" className="h-4 w-4" /></button>}
              </li>
            ))}
          </ol>
        </BlockShell>
      );
    case "fees":
      return (
        <BlockShell b={b} ctx={ctx} extra={<Tool label="Add row" onClick={() => patch({ rows: [...b.rows, { id: uid(), label: "New item", value: "$0" }] } as Partial<Block>)}><Icon name="plus" className="h-4 w-4" /></Tool>}>
          <div className="mx-auto max-w-2xl overflow-hidden rounded-[var(--pr)] border border-black/15 bg-white text-black">
            {b.rows.map((r, i) => (
              <div key={r.id} className={`flex items-center justify-between gap-4 px-5 py-3.5 text-[15px] ${i ? "border-t border-black/10" : ""}`}>
                <Edit editable={editable} p={p} single value={r.label} onCommit={(t) => patch({ rows: b.rows.map((x) => (x.id === r.id ? { ...x, label: t } : x)) } as Partial<Block>)} />
                <span className="flex items-center gap-3 font-semibold">
                  <Edit editable={editable} p={p} single value={r.value} onCommit={(t) => patch({ rows: b.rows.map((x) => (x.id === r.id ? { ...x, value: t } : x)) } as Partial<Block>)} className="text-right" />
                  {editable && <button data-no-print type="button" aria-label="Remove row" onClick={() => patch({ rows: b.rows.filter((x) => x.id !== r.id) } as Partial<Block>)} className="text-black/30 hover:text-red-600"><Icon name="close" className="h-3.5 w-3.5" /></button>}
                </span>
              </div>
            ))}
          </div>
          {(b.note || editable) && <Edit editable={editable} p={p} value={b.note} onCommit={(t) => patch({ note: t } as Partial<Block>)} className="mx-auto mt-3 max-w-2xl text-xs text-black/50" />}
        </BlockShell>
      );
    case "agent":
      return (
        <BlockShell b={b} ctx={ctx}>
          <div className="mt-2 flex items-center gap-4">
            <Photo art="agent" seed={p.agent.name} w={300} className="h-16 w-16 shrink-0 rounded-full" />
            <div className="leading-snug">
              <p className="text-lg font-extrabold" style={{ color: accent }}>{p.agent.name}</p>
              <p className="text-sm text-black/70">{p.agent.title}</p>
              <p className="text-sm text-black/70">{p.agent.phone} · {p.agent.email}</p>
            </div>
          </div>
        </BlockShell>
      );
    case "stats":
      return (
        <BlockShell b={b} ctx={ctx} extra={<Tool label="Add figure" onClick={() => patch({ items: [...b.items, { id: uid(), value: "0", label: "Label" }] } as Partial<Block>)}><Icon name="plus" className="h-4 w-4" /></Tool>}>
          <div className="grid grid-cols-2 gap-8 text-center @3xl:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
            {b.items.map((i) => (
              <div key={i.id} className="group/s relative">
                <Edit editable={editable} p={p} single value={i.value} onCommit={(t) => patch({ items: b.items.map((x) => (x.id === i.id ? { ...x, value: t } : x)) } as Partial<Block>)} className="doc-head text-4xl font-extrabold tracking-tight @2xl:text-6xl" />
                <Edit editable={editable} p={p} single value={i.label} onCommit={(t) => patch({ items: b.items.map((x) => (x.id === i.id ? { ...x, label: t } : x)) } as Partial<Block>)} className="mt-1 text-sm opacity-70" />
                {editable && b.items.length > 1 && <button data-no-print type="button" aria-label="Remove figure" onClick={() => patch({ items: b.items.filter((x) => x.id !== i.id) } as Partial<Block>)} className="absolute -right-1 -top-1 hidden h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white group-hover/s:flex"><Icon name="close" className="h-3 w-3" /></button>}
              </div>
            ))}
          </div>
        </BlockShell>
      );
    case "quote":
      return (
        <BlockShell b={b} ctx={ctx}>
          <figure className="mx-auto max-w-3xl text-center">
            <span className="text-6xl font-extrabold leading-none" style={{ color: accent }}>“</span>
            <Edit editable={editable} p={p} value={b.text} onCommit={(t) => patch({ text: t } as Partial<Block>)} style={fmtStyle(b.fmt)} className={`${hd(b.fmt, true)} text-xl font-light leading-snug @2xl:text-3xl`} />
            <Edit editable={editable} p={p} single value={b.by} onCommit={(t) => patch({ by: t } as Partial<Block>)} className="mt-4 text-sm font-semibold uppercase tracking-widest opacity-60" />
          </figure>
        </BlockShell>
      );
    case "accept":
      return <Accept b={b} ctx={ctx} />;
    case "button":
      return (
        <BlockShell b={b} ctx={ctx}>
          <a href={editable ? undefined : b.href} onClick={(e) => editable && e.preventDefault()} className="inline-flex px-7 py-3.5 text-sm font-bold" style={{ background: accent, color: onAccent(accent), borderRadius: b.style?.radius != null ? b.style.radius : 999 }}>
            <Edit editable={editable} p={p} single value={b.label} onCommit={(t) => patch({ label: t } as Partial<Block>)} />
          </a>
          {editable && <input aria-label="Button link" value={b.href} onChange={(e) => patch({ href: e.target.value } as Partial<Block>)} className="ml-3 h-9 rounded-lg border border-black/15 px-3 text-xs text-black" placeholder="https:// or tel:" />}
        </BlockShell>
      );
    case "list":
      return (
        <BlockShell b={b} ctx={ctx} extra={<Tool label="Add item" onClick={() => patch({ items: [...b.items, { id: uid(), text: "New item" }] } as Partial<Block>)}><Icon name="plus" className="h-4 w-4" /></Tool>}>
          {(b.title || editable) && <Edit editable={editable} p={p} single value={b.title} onCommit={(t) => patch({ title: t } as Partial<Block>)} className="doc-head mb-5 text-3xl font-light tracking-tight @2xl:text-5xl [&_strong]:font-extrabold" />}
          <ul className={`grid gap-x-10 gap-y-3 ${b.columns === 2 ? "@2xl:grid-cols-2" : ""}`}>
            {b.items.map((it, i) => (
              <li key={it.id} className="flex items-start gap-3 text-[15px] leading-relaxed">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold" style={{ background: accent, color: onAccent(accent) }}>{b.mark === "check" ? <Icon name="check" className="h-3.5 w-3.5" /> : b.mark === "number" ? i + 1 : <span className="h-2 w-2 rounded-full" style={{ background: onAccent(accent) }} />}</span>
                <Edit editable={editable} p={p} single value={it.text} onCommit={(t) => patch({ items: b.items.map((x) => (x.id === it.id ? { ...x, text: t } : x)) } as Partial<Block>)} className="min-w-0 flex-1" />
                {editable && <button data-no-print type="button" aria-label="Remove item" onClick={() => patch({ items: b.items.filter((x) => x.id !== it.id) } as Partial<Block>)} className="mt-1 text-black/30 hover:text-red-600"><Icon name="close" className="h-3.5 w-3.5" /></button>}
              </li>
            ))}
          </ul>
        </BlockShell>
      );
    case "gallery": {
      const ratio = { wide: "aspect-[4/3]", square: "aspect-square", portrait: "aspect-[3/4]" }[b.ratio];
      return (
        <BlockShell b={b} ctx={ctx} extra={<Tool label="Add photo" onClick={() => patch({ items: [...b.items, { id: uid(), art: "house" }] } as Partial<Block>)}><Icon name="plus" className="h-4 w-4" /></Tool>}>
          <div className="grid grid-cols-2 @3xl:[grid-template-columns:repeat(var(--c),minmax(0,1fr))]" style={{ gap: b.gap, "--c": b.columns } as CSSProperties}>
            {b.items.map((it) => <GalleryItem key={it.id} it={it} ratio={ratio} editable={editable} onSrc={(src) => patch({ items: b.items.map((x) => (x.id === it.id ? { ...x, src } : x)) } as Partial<Block>)} onRemove={() => patch({ items: b.items.filter((x) => x.id !== it.id) } as Partial<Block>)} />)}
          </div>
        </BlockShell>
      );
    }
    case "spacer":
      return <BlockShell b={b} ctx={ctx}><div style={{ height: b.h }} className={editable ? "rounded bg-blue-500/5" : ""} /></BlockShell>;
    case "divider":
      return <BlockShell b={b} ctx={ctx}><hr className="border-black/20" /></BlockShell>;
  }
}

function GalleryItem({ it, ratio, editable, onSrc, onRemove }: { it: { id: string; art: import("@/lib/proposals/types").ArtKind; src?: string }; ratio: string; editable: boolean; onSrc: (s: string) => void; onRemove: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="group/g relative">
      <Photo art={it.art} src={it.src} seed={it.id} className={`w-full ${ratio} rounded-[var(--pr)]`} />
      {editable && (
        <>
          <div data-no-print className="absolute inset-0 hidden items-center justify-center gap-2 rounded-[var(--pr)] bg-black/40 group-hover/g:flex">
            <button type="button" onClick={(e) => { e.stopPropagation(); ref.current?.click(); }} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-black">Upload photo</button>
            <button type="button" onClick={(e) => { e.stopPropagation(); onRemove(); }} className="rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-white">Remove</button>
          </div>
          <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) onSrc(await fileToDataUrl(f)); e.target.value = ""; }} />
        </>
      )}
    </div>
  );
}

function Methods({ b, ctx }: { b: Extract<Block, { type: "methods" }>; ctx: Ctx }) {
  const { p, api, sid } = ctx;
  const editable = !!api;
  const [open, setOpen] = useState<string | null>(null);
  const patch = (x: Partial<Block>) => api?.patchBlock(sid, b.id, x);
  return (
    <BlockShell b={b} ctx={ctx}>
      <p className="mb-4 text-lg font-light">Recommended method of sale: <Edit editable={editable} p={p} single value={b.recommended} onCommit={(t) => patch({ recommended: t } as Partial<Block>)} className="inline font-extrabold" /></p>
      <div className="space-y-2.5">
        {b.items.map((m) => {
          const rec = m.name.toLowerCase() === b.recommended.toLowerCase();
          const shown = rec || open === m.id || editable;
          return (
            <div key={m.id} className="overflow-hidden rounded-[var(--pr)] border border-black/10">
              <button type="button" onClick={() => setOpen(open === m.id ? null : m.id)} className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-semibold" style={rec ? { background: p.brand.accent, color: "#fff" } : undefined}>
                <Edit editable={editable} p={p} single value={m.name} onCommit={(t) => patch({ items: b.items.map((x) => (x.id === m.id ? { ...x, name: t } : x)) } as Partial<Block>)} />
                <span className="flex items-center gap-3">{rec && <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px] uppercase tracking-wider">Recommended</span>}{!editable && <Icon name="down" className={`h-4 w-4 transition-transform ${shown ? "rotate-180" : ""}`} />}</span>
              </button>
              {shown && <Edit editable={editable} p={p} value={m.body} onCommit={(t) => patch({ items: b.items.map((x) => (x.id === m.id ? { ...x, body: t } : x)) } as Partial<Block>)} className="px-4 py-3 text-[13px] leading-relaxed text-black/75" />}
            </div>
          );
        })}
      </div>
    </BlockShell>
  );
}

function Accept({ b, ctx }: { b: Extract<Block, { type: "accept" }>; ctx: Ctx }) {
  const { p, api, sid, actions } = ctx;
  const editable = !!api;
  const patch = (x: Partial<Block>) => api?.patchBlock(sid, b.id, x);
  const [name, setName] = useState(p.client.name);
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<"accept" | "call">("accept");
  const done = p.status === "accepted" ? "accepted" : p.status === "callback" ? "callback" : null;
  const field = "h-12 w-full rounded-xl border border-white/30 bg-white/15 px-4 text-base text-white placeholder:text-white/60 focus:border-white focus:outline-none";
  return (
    <BlockShell b={b} ctx={ctx}>
      <div className="mx-auto max-w-2xl text-center text-white">
        <Edit editable={editable} p={p} single value={b.title} onCommit={(t) => patch({ title: t } as Partial<Block>)} className="text-3xl font-extrabold tracking-tight @2xl:text-5xl" />
        <Edit editable={editable} p={p} value={b.body} onCommit={(t) => patch({ body: t } as Partial<Block>)} className="mx-auto mt-4 max-w-xl text-base opacity-90" />
        {actions && done ? (
          <p className="mt-8 rounded-2xl bg-white/20 px-6 py-5 text-lg font-semibold">{done === "accepted" ? `Thank you${p.acceptedBy ? `, ${p.acceptedBy}` : ""}. ${p.agent.name} will be in touch today.` : `Thanks${p.callback ? `, ${p.callback.name}` : ""}. ${p.agent.name} will call you back.`}</p>
        ) : (
          <form
            className="mt-8 space-y-3 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              if (!actions) return;
              if (mode === "accept") actions.onAccept?.(name);
              else actions.onCallback?.(name, phone);
            }}
          >
            <div className="flex gap-2" role="tablist">
              {(["accept", "call"] as const).map((m) => <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold ${mode === m ? "bg-white text-black" : "bg-white/15 text-white"}`}>{m === "accept" ? "Accept proposal" : "Request a call back"}</button>)}
            </div>
            <input required aria-label="Your full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className={field} disabled={editable} />
            {mode === "call" && <input required aria-label="Your phone number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Your phone number" inputMode="tel" className={field} disabled={editable} />}
            <button disabled={editable} className="h-12 w-full rounded-xl bg-white text-base font-bold text-black disabled:opacity-90">{mode === "accept" ? "Accept this proposal" : "Call me back"}</button>
            {editable && <p data-no-print className="text-center text-xs text-white/70">Your client sees a working form here.</p>}
          </form>
        )}
      </div>
    </BlockShell>
  );
}

/* ---------- sections ---------- */
const PAD = { sm: "py-8 @2xl:py-10", md: "py-12 @2xl:py-16", lg: "py-16 @2xl:py-24" } as const;

function SectionView({ s, i, ctx0, count }: { s: Section; i: number; ctx0: Omit<Ctx, "sid">; count: number }) {
  const { p, api } = ctx0;
  const ctx: Ctx = { ...ctx0, sid: s.id };
  const bgRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState<"top" | "bottom" | null>(null);
  if (s.hidden && !api) return null;
  const look = sectionLook(s, p);
  const img = s.bg === "image" && !s.bgColor;
  const [first, ...rest] = s.blocks;
  const gap = s.gap ?? 24;
  const wrap = `mx-auto ${WIDTH[s.width ?? p.brand.width ?? "normal"]} px-6 @2xl:px-10 ${s.align === "center" ? "text-center" : s.align === "right" ? "text-right" : ""}`;
  const all = (bs: Block[]) => bs.map((b) => <BlockView key={b.id} b={b} ctx={ctx} />);
  const body =
    s.layout === "stack" || !first ? (
      <div className={`${wrap} flex flex-col`} style={{ gap }}>{all(s.blocks)}</div>
    ) : s.layout === "cols3" ? (
      <div className={`${wrap} grid items-start @3xl:grid-cols-3`} style={{ gap }}>{s.blocks.map((b) => <div key={b.id} className="min-w-0"><BlockView b={b} ctx={ctx} /></div>)}</div>
    ) : (
      <div className={`${wrap} grid items-start ${s.layout === "split" || s.layout === "splitR" ? "@3xl:grid-cols-[0.8fr_1.2fr]" : "@3xl:grid-cols-2"} ${s.layout === "splitR" ? "@3xl:[&>*:first-child]:order-2 @3xl:grid-cols-[1.2fr_0.8fr]" : ""}`} style={{ gap: Math.max(gap, 24) }}>
        <div className="min-w-0"><BlockView b={first} ctx={ctx} /></div>
        <div className="flex min-w-0 flex-col" style={{ gap }}>{all(rest)}</div>
      </div>
    );
  const st: CSSProperties = { background: look.bg };
  if (s.padY != null) { st.paddingTop = s.padY; st.paddingBottom = s.padY; }
  const selected = api?.selected === s.id;
  return (
    <section
      className={`group/section relative ${look.light ? "text-white" : "text-[#111]"} ${s.padY == null ? PAD[s.pad] : ""} ${img ? "isolate overflow-hidden" : ""} ${s.hidden ? "opacity-40" : ""} ${over === "top" ? "shadow-[0_-5px_0_0_#3b82f6]" : over === "bottom" ? "shadow-[0_5px_0_0_#3b82f6]" : ""} ${selected ? "outline outline-2 -outline-offset-2 outline-blue-500" : ""}`}
      style={st}
      id={`sec-${s.id}`}
      onClick={() => api?.select(s.id)}
      onDragOver={(e) => { if (!dragS || dragS === s.id) return; e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setOver(e.clientY < r.top + r.height / 2 ? "top" : "bottom"); }}
      onDragLeave={() => setOver(null)}
      onDrop={(e) => { if (!dragS) return; e.preventDefault(); api?.reorderSection(dragS, s.id, over === "bottom"); dragS = null; setOver(null); }}
      aria-label={s.name}
    >
      {img && (
        <>
          <Photo art={s.art ?? "interior"} src={s.src} seed={s.id} w={1800} className="absolute inset-0 -z-20 h-full w-full" />
          <div className="absolute inset-0 -z-10" style={{ background: `rgba(0,0,0,${(s.overlay ?? 45) / 100})` }} />
        </>
      )}
      {body}
      {api && (
        <>
          {s.hidden && <span data-no-print className="absolute left-3 top-3 z-20 rounded-full bg-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">Section hidden from client</span>}
          <div data-no-print className="absolute right-3 top-3 z-20 hidden items-center gap-0.5 rounded-xl bg-[#1d2330] p-1 text-white shadow-xl group-hover/section:flex" onClick={(e) => e.stopPropagation()}>
            <span title="Drag to move this section" aria-label="Drag to move this section" draggable onDragStart={(e) => { dragS = s.id; e.dataTransfer.setData("text/plain", s.id); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => { dragS = null; }} className="flex h-8 w-6 cursor-grab items-center justify-center text-white/70 active:cursor-grabbing">
              <svg viewBox="0 0 10 16" className="h-4 w-2.5" fill="currentColor" aria-hidden="true">{[2, 8, 14].flatMap((y) => [2, 8].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" />))}</svg>
            </span>
            <span className="max-w-[9rem] truncate px-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/60">{s.name}</span>
            {(["white", "tint", "dark", "accent", "image"] as const).map((bg) => (
              <Tool key={bg} label={`Background: ${bg}`} onClick={() => api.patchSection(s.id, { bg, bgColor: undefined })}>
                <span className={`h-4 w-4 rounded-full border ${bg === "white" ? "bg-white" : bg === "tint" ? "bg-[#e5e8ee]" : bg === "dark" ? "bg-[#14171d]" : bg === "accent" ? "" : "bg-gradient-to-br from-sky-300 to-amber-200"} ${s.bg === bg && !s.bgColor ? "border-white ring-2 ring-white/60" : "border-white/30"}`} style={bg === "accent" ? { background: p.brand.accent } : undefined} />
              </Tool>
            ))}
            {img && (
              <>
                <Tool label="Upload background photo" onClick={() => bgRef.current?.click()}><Icon name="image" className="h-4 w-4" /></Tool>
                <input ref={bgRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) api.uploadSectionBg(s.id, await fileToDataUrl(f, 1800)); e.target.value = ""; }} />
              </>
            )}
            <Tool label="Move section up" onClick={() => api.moveSection(s.id, -1)}><Icon name="arrow" className="h-4 w-4 -rotate-90" /></Tool>
            <Tool label="Move section down" onClick={() => api.moveSection(s.id, 1)}><Icon name="arrow" className="h-4 w-4 rotate-90" /></Tool>
            <Tool label={s.hidden ? "Show to client" : "Hide from client"} onClick={() => api.patchSection(s.id, { hidden: !s.hidden })}><Icon name="eye" className={`h-4 w-4 ${s.hidden ? "opacity-40" : ""}`} /></Tool>
            <Tool label="Save to my sections" onClick={() => api.saveSection(s.id)}><Icon name="bookmark" className="h-4 w-4" /></Tool>
            <Tool label="Duplicate section" onClick={() => api.duplicateSection(s.id)}><Icon name="copy" className="h-4 w-4" /></Tool>
            <Tool label="Delete section" danger onClick={() => api.removeSection(s.id)}><Icon name="trash" className="h-4 w-4" /></Tool>
          </div>
          <button data-no-print type="button" aria-label="Add a section here" onClick={(e) => { e.stopPropagation(); api.addSectionAt(i + 1); }} className="absolute -bottom-[18px] left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-[#1d2330] text-white opacity-0 shadow-lg ring-4 ring-white/70 transition-all hover:scale-110 group-hover/section:opacity-100 focus-visible:opacity-100"><Icon name="plus" className="h-4 w-4" /></button>
          {i === 0 && count > 0 && <button data-no-print type="button" aria-label="Add a section at the top" onClick={(e) => { e.stopPropagation(); api.addSectionAt(0); }} className="absolute -top-[18px] left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-[#1d2330] text-white opacity-0 shadow-lg ring-4 ring-white/70 transition-all hover:scale-110 group-hover/section:opacity-100 focus-visible:opacity-100"><Icon name="plus" className="h-4 w-4" /></button>}
        </>
      )}
    </section>
  );
}

/** The proposal itself. Read-only unless an editing API is passed. It always looks like paper, in either theme. */
export function ProposalDoc({ p, api, actions, className = "", live = false }: { p: Proposal; api?: DocApi; actions?: DocActions; className?: string; live?: boolean }) {
  const b = p.brand;
  const hb = b.headerBg === "dark" ? "var(--pd)" : b.headerBg === "accent" ? b.accent : "#fff";
  const hl = b.headerBg === "dark" || (b.headerBg === "accent" && isDark(b.accent));
  return (
    <LiveMap.Provider value={live ? (api ? "edit" : "view") : false}>
    <article data-doc className={`@container bg-white text-[#111] [&_*]:[font-family:inherit] ${className}`} style={docVars(b)}>
      {b.header && (
        <div className={`border-b border-black/10 ${hl ? "text-white" : "text-[#111]"}`} style={{ background: hb }}>
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4 @2xl:px-10">
            {b.logo ? <img src={b.logo} alt={b.agency} className="h-9 w-auto max-w-[12rem] object-contain" /> : <span className="doc-head text-lg font-extrabold tracking-tight">{b.agency}</span>}
            <span className="text-xs opacity-70 @2xl:text-sm">{p.agent.name} · {p.agent.phone}</span>
          </div>
        </div>
      )}
      {p.sections.length === 0 && api ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-black/50">
          <p>This proposal is empty.</p>
          <button type="button" onClick={() => api.addSectionAt(0)} className="rounded-full bg-[#1d2330] px-6 py-3 text-sm font-bold text-white">Add your first section</button>
        </div>
      ) : (
        p.sections.map((s, i) => <SectionView key={s.id} s={s} i={i} count={p.sections.length} ctx0={{ p, api, actions }} />)
      )}
    </article>
    </LiveMap.Provider>
  );
}

void makeBlock;
