"use client";

import { useRef, type ReactNode } from "react";
import { Icon } from "../Icons";
import type { ArtKind, Block, Fmt, Proposal, Section, Style } from "@/lib/proposals/types";
import { SWATCHES } from "@/lib/proposals/theme";
import type { DocApi } from "./Doc";
import { fileToDataUrl } from "./Art";

/* ---------- controls ---------- */
const label = "text-[11px] font-semibold text-black/55";

export function Group({ title, children, open = true }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-black/10 py-1">
      <summary className="flex cursor-pointer list-none items-center justify-between py-2.5 text-xs font-bold uppercase tracking-wider text-black/70">{title}<Icon name="down" className="h-4 w-4 text-black/40 transition-transform group-open:rotate-180" /></summary>
      <div className="space-y-3.5 pb-3">{children}</div>
    </details>
  );
}
export function Row({ text, children, aside }: { text: string; children: ReactNode; aside?: ReactNode }) {
  return <div><div className="mb-1.5 flex items-center justify-between"><span className={label}>{text}</span>{aside}</div>{children}</div>;
}
export function Seg<T extends string | number>({ value, onChange, options, name }: { value: T | undefined; onChange: (v: T) => void; options: { v: T; l: ReactNode; t?: string }[]; name: string }) {
  return (
    <div role="group" aria-label={name} className="flex gap-0.5 rounded-lg bg-black/5 p-0.5">
      {options.map((o) => <button key={String(o.v)} type="button" title={o.t} aria-pressed={value === o.v} onClick={() => onChange(o.v)} className={`h-8 min-w-0 flex-1 rounded-md px-1.5 text-xs font-semibold ${value === o.v ? "bg-white shadow-sm" : "text-black/55 hover:text-black"}`}>{o.l}</button>)}
    </div>
  );
}
export function Slider({ text, value, min, max, step = 1, onChange, unit = "", auto }: { text: string; value: number | undefined; min: number; max: number; step?: number; onChange: (v: number | undefined) => void; unit?: string; auto?: string }) {
  return (
    <Row text={text} aside={<span className="flex items-center gap-2 text-[11px] tabular-nums text-black/55">{value == null ? (auto ?? "Auto") : `${value}${unit}`}{value != null && <button type="button" aria-label={`Reset ${text}`} onClick={() => onChange(undefined)} className="font-semibold text-blue-600 hover:underline">Reset</button>}</span>}>
      <input type="range" aria-label={text} min={min} max={max} step={step} value={value ?? min} onChange={(e) => onChange(Number(e.target.value))} className="h-2 w-full cursor-pointer accent-blue-600" />
    </Row>
  );
}
export function Color({ text, value, onChange, extra = [] }: { text: string; value: string | undefined; onChange: (v: string | undefined) => void; extra?: string[] }) {
  const sw = [...extra, ...SWATCHES];
  return (
    <Row text={text} aside={value && <button type="button" onClick={() => onChange(undefined)} className="text-[11px] font-semibold text-blue-600 hover:underline">Reset</button>}>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" aria-label={`${text}: none`} aria-pressed={!value} onClick={() => onChange(undefined)} className={`relative h-6 w-6 overflow-hidden rounded-full border border-black/20 bg-white ${!value ? "ring-2 ring-blue-600 ring-offset-1" : ""}`}><span className="absolute inset-0 m-auto h-px w-8 rotate-45 bg-red-500" /></button>
        {sw.map((c, i) => <button key={c + i} type="button" aria-label={c} aria-pressed={value === c} onClick={() => onChange(c)} className={`h-6 w-6 rounded-full border border-black/15 ${value === c ? "ring-2 ring-blue-600 ring-offset-1" : ""}`} style={{ background: c }} />)}
        <label className="relative flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-black/20 bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]" title="Any colour">
          <input type="color" aria-label={`${text}: custom colour`} value={/^#[0-9a-f]{6}$/i.test(value ?? "") ? value : "#888888"} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        </label>
      </div>
    </Row>
  );
}
export function Toggle({ text, on, onChange }: { text: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between rounded-lg py-1 text-left">
      <span className="text-xs font-semibold text-black/75">{text}</span>
      <span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${on ? "bg-blue-600" : "bg-black/20"}`}><span className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : ""}`} /></span>
    </button>
  );
}
const field = "h-9 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-black focus:border-blue-500 focus:outline-none";

export const ARTS: { v: ArtKind; l: string }[] = [{ v: "house", l: "House" }, { v: "interior", l: "Interior" }, { v: "street", l: "Street" }, { v: "aerial", l: "Aerial" }, { v: "pool", l: "Pool" }, { v: "agent", l: "Person" }];

/* ---------- block ---------- */
function TextFormat({ fmt, set, defaultHead, italic = false }: { fmt: Fmt | undefined; set: (x: Partial<Fmt>) => void; defaultHead: boolean; italic?: boolean }) {
  const f = fmt ?? {};
  return (
    <Group title="Text">
      <Slider text="Size" value={f.size} min={12} max={120} unit="px" onChange={(size) => set({ size })} />
      <Row text="Weight"><Seg name="Weight" value={f.weight} onChange={(weight) => set({ weight })} options={[{ v: 300, l: "Light" }, { v: 400, l: "Regular" }, { v: 600, l: "Semi" }, { v: 800, l: "Bold" }]} /></Row>
      <Row text="Typeface"><Seg name="Typeface" value={(f.head ?? defaultHead) ? "head" : "body"} onChange={(v) => set({ head: v === "head" })} options={[{ v: "head", l: "Heading font" }, { v: "body", l: "Body font" }]} /></Row>
      <Slider text="Letter spacing" value={f.track} min={-0.05} max={0.4} step={0.01} onChange={(track) => set({ track })} />
      <Slider text="Line height" value={f.lh} min={0.9} max={2.2} step={0.05} onChange={(lh) => set({ lh })} />
      <Color text="Text colour" value={f.color} onChange={(color) => set({ color })} />
      <div className="grid grid-cols-2 gap-3"><Toggle text="Italic" on={f.italic ?? italic} onChange={(italic) => set({ italic })} /><Toggle text="Capitals" on={!!f.upper} onChange={(upper) => set({ upper })} /></div>
    </Group>
  );
}

export function BlockInspector({ p, b, sid, api }: { p: Proposal; b: Block; sid: string; api: DocApi }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const patch = (x: Partial<Block>) => api.patchBlock(sid, b.id, x);
  const setFmt = (x: Partial<Fmt>) => api.patchBlock(sid, b.id, (cur) => ({ fmt: { ...cur.fmt, ...x } }));
  const st = b.style ?? {};
  const setSt = (x: Partial<Style>) => api.patchBlock(sid, b.id, (cur) => ({ style: { ...cur.style, ...x } }));
  const hasStyle = Object.keys(st).length > 0;
  return (
    <div>
      {(b.type === "heading" || b.type === "text") && (
        <Group title="Layout">
          <Row text="Align"><Seg name="Align" value={b.align} onChange={(align) => patch({ align } as Partial<Block>)} options={[{ v: "left", l: "Left" }, { v: "center", l: "Centre" }, { v: "right", l: "Right" }]} /></Row>
          {b.type === "heading" && <Row text="Size preset"><Seg name="Size" value={b.fmt?.size ? undefined : b.size} onChange={(size) => { patch({ size } as Partial<Block>); setFmt({ size: undefined }); }} options={[{ v: "md", l: "M" }, { v: "lg", l: "L" }, { v: "xl", l: "XL" }]} /></Row>}
          {b.type === "text" && <Row text="Size preset"><Seg name="Size" value={b.fmt?.size ? undefined : (b.size ?? "md")} onChange={(size) => { patch({ size } as Partial<Block>); setFmt({ size: undefined }); }} options={[{ v: "sm", l: "Small" }, { v: "md", l: "Normal" }, { v: "lg", l: "Spaced" }]} /></Row>}
        </Group>
      )}
      {(b.type === "heading" || b.type === "text" || b.type === "quote") && <TextFormat fmt={b.fmt} set={setFmt} defaultHead={b.type !== "text"} italic={b.type === "heading" && !!b.italic} />}

      {b.type === "image" && (
        <Group title="Image">
          <Row text="Shape"><Seg name="Shape" value={b.ratio} onChange={(ratio) => patch({ ratio } as Partial<Block>)} options={[{ v: "wide", l: "Wide" }, { v: "square", l: "Square" }, { v: "portrait", l: "Tall" }, { v: "banner", l: "Banner" }]} /></Row>
          <Toggle text="Very round corners" on={!!b.round} onChange={(round) => patch({ round } as Partial<Block>)} />
          <div className="flex gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} className="h-9 flex-1 rounded-lg bg-[#1d2330] text-xs font-semibold text-white">{b.src ? "Replace photo" : "Upload photo"}</button>
            {b.src && <button type="button" onClick={() => patch({ src: undefined } as Partial<Block>)} className="h-9 rounded-lg border border-black/15 px-3 text-xs font-semibold">Remove</button>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) patch({ src: await fileToDataUrl(f) } as Partial<Block>); e.target.value = ""; }} />
          {!b.src && <Row text="Stand-in picture"><div className="grid grid-cols-3 gap-1.5">{ARTS.map((a) => <button key={a.v} type="button" aria-pressed={b.art === a.v} onClick={() => patch({ art: a.v } as Partial<Block>)} className={`h-8 rounded-md border text-[11px] font-semibold ${b.art === a.v ? "border-blue-600 bg-blue-50" : "border-black/10"}`}>{a.l}</button>)}</div></Row>}
        </Group>
      )}
      {b.type === "gallery" && (
        <Group title="Gallery">
          <Row text="Columns"><Seg name="Columns" value={b.columns} onChange={(columns) => patch({ columns } as Partial<Block>)} options={[{ v: 2, l: "2" }, { v: 3, l: "3" }, { v: 4, l: "4" }]} /></Row>
          <Row text="Shape"><Seg name="Shape" value={b.ratio} onChange={(ratio) => patch({ ratio } as Partial<Block>)} options={[{ v: "wide", l: "Wide" }, { v: "square", l: "Square" }, { v: "portrait", l: "Tall" }]} /></Row>
          <Slider text="Gap" value={b.gap} min={0} max={40} unit="px" onChange={(gap) => patch({ gap: gap ?? 12 } as Partial<Block>)} />
          <p className="text-[11px] text-black/50">Hover a photo on the page to upload your own.</p>
        </Group>
      )}
      {b.type === "list" && (
        <Group title="List">
          <Row text="Marker"><Seg name="Marker" value={b.mark} onChange={(mark) => patch({ mark } as Partial<Block>)} options={[{ v: "check", l: "Tick" }, { v: "dot", l: "Dot" }, { v: "number", l: "Number" }]} /></Row>
          <Row text="Columns"><Seg name="Columns" value={b.columns} onChange={(columns) => patch({ columns } as Partial<Block>)} options={[{ v: 1, l: "One" }, { v: 2, l: "Two" }]} /></Row>
        </Group>
      )}
      {b.type === "comps" && (
        <Group title="Properties">
          <Row text="Columns"><Seg name="Columns" value={b.columns} onChange={(columns) => patch({ columns } as Partial<Block>)} options={[{ v: 2, l: "2" }, { v: 3, l: "3" }, { v: 4, l: "4" }]} /></Row>
        </Group>
      )}
      {b.type === "spacer" && <Group title="Space"><Slider text="Height" value={b.h} min={8} max={240} unit="px" onChange={(h) => patch({ h: h ?? 40 } as Partial<Block>)} /></Group>}
      {b.type === "button" && (
        <Group title="Button">
          <Row text="Label"><input className={field} value={b.label} onChange={(e) => patch({ label: e.target.value } as Partial<Block>)} /></Row>
          <Row text="Link"><input className={field} value={b.href} onChange={(e) => patch({ href: e.target.value } as Partial<Block>)} placeholder="https:// or tel:" /></Row>
          <Slider text="Corner radius" value={st.radius} min={0} max={40} unit="px" auto="Pill" onChange={(radius) => setSt({ radius })} />
        </Group>
      )}
      {b.type === "methods" && <Group title="Sales methods"><Row text="Recommended"><input className={field} value={b.recommended} onChange={(e) => patch({ recommended: e.target.value } as Partial<Block>)} /></Row></Group>}

      <Group title="Spacing and size" open={b.type === "spacer" || b.type === "divider"}>
        <Slider text="Space above" value={st.mt} min={0} max={160} unit="px" onChange={(mt) => setSt({ mt })} />
        <Slider text="Space below" value={st.mb} min={0} max={160} unit="px" onChange={(mb) => setSt({ mb })} />
        <Slider text="Padding across" value={st.px} min={0} max={120} unit="px" onChange={(px) => setSt({ px })} />
        <Slider text="Padding up and down" value={st.py} min={0} max={120} unit="px" onChange={(py) => setSt({ py })} />
        <Slider text="Maximum width" value={st.maxW} min={160} max={1100} step={10} unit="px" auto="Full" onChange={(maxW) => setSt({ maxW })} />
        {st.maxW != null && <Row text="Position"><Seg name="Position" value={st.self ?? "left"} onChange={(self) => setSt({ self })} options={[{ v: "left", l: "Left" }, { v: "center", l: "Centre" }, { v: "right", l: "Right" }]} /></Row>}
      </Group>
      <Group title="Box" open={false}>
        <Color text="Background" value={st.bg} onChange={(bg) => setSt({ bg })} extra={[p.brand.accent, p.brand.tint ?? "#f3f5f8"]} />
        <Color text="Text colour" value={st.color} onChange={(color) => setSt({ color })} extra={[p.brand.accent]} />
        <Slider text="Corner radius" value={st.radius} min={0} max={48} unit="px" onChange={(radius) => setSt({ radius })} />
        <Slider text="Opacity" value={st.opacity != null ? Math.round(st.opacity * 100) : undefined} min={10} max={100} unit="%" auto="100%" onChange={(o) => setSt({ opacity: o == null ? undefined : o / 100 })} />
        <div className="grid grid-cols-2 gap-3"><Toggle text="Outline" on={!!st.border} onChange={(border) => setSt({ border })} /><Toggle text="Shadow" on={!!st.shadow} onChange={(shadow) => setSt({ shadow })} /></div>
      </Group>
      <div className="space-y-3 py-3">
        <Toggle text="Hide from client" on={!!st.hidden} onChange={(hidden) => setSt({ hidden })} />
        {hasStyle && <button type="button" onClick={() => patch({ style: undefined, fmt: undefined } as Partial<Block>)} className="h-9 w-full rounded-lg border border-black/15 text-xs font-semibold hover:bg-black/5">Reset this element’s style</button>}
      </div>
    </div>
  );
}

/* ---------- section ---------- */
export function SectionInspector({ p, s, api }: { p: Proposal; s: Section; api: DocApi }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (x: Partial<Section>) => api.patchSection(s.id, x);
  const img = s.bg === "image" && !s.bgColor;
  return (
    <div>
      <Group title="Section">
        <Row text="Name"><input className={field} value={s.name} onChange={(e) => set({ name: e.target.value })} /></Row>
        <Row text="Layout">
          <div className="grid grid-cols-5 gap-1">
            {([["stack", "Stack", "▭"], ["split", "Left", "◧"], ["splitR", "Right", "◨"], ["cols2", "Two", "▥"], ["cols3", "Three", "▦"]] as const).map(([v, l, g]) => (
              <button key={v} type="button" aria-pressed={s.layout === v} onClick={() => set({ layout: v })} className={`flex h-14 flex-col items-center justify-center rounded-lg border text-[10px] font-semibold ${s.layout === v ? "border-blue-600 bg-blue-50" : "border-black/10 hover:bg-black/5"}`}><span className="text-lg leading-none">{g}</span>{l}</button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-black/45">Left and Right put the first element beside the rest.</p>
        </Row>
        <Row text="Align text"><Seg name="Align" value={s.align ?? "left"} onChange={(align) => set({ align })} options={[{ v: "left", l: "Left" }, { v: "center", l: "Centre" }, { v: "right", l: "Right" }]} /></Row>
      </Group>
      <Group title="Background">
        <Row text="Style"><Seg name="Background" value={s.bgColor ? ("custom" as never) : s.bg} onChange={(bg) => set({ bg, bgColor: undefined })} options={[{ v: "white", l: "White" }, { v: "tint", l: "Soft" }, { v: "dark", l: "Dark" }, { v: "accent", l: "Brand" }, { v: "image", l: "Photo" }]} /></Row>
        <Color text="Custom colour" value={s.bgColor} onChange={(bgColor) => set({ bgColor })} extra={[p.brand.accent, p.brand.dark ?? "#14171d", p.brand.tint ?? "#f3f5f8"]} />
        {img && (
          <>
            <div className="flex gap-2"><button type="button" onClick={() => fileRef.current?.click()} className="h-9 flex-1 rounded-lg bg-[#1d2330] text-xs font-semibold text-white">{s.src ? "Replace photo" : "Upload photo"}</button>{s.src && <button type="button" onClick={() => set({ src: undefined })} className="h-9 rounded-lg border border-black/15 px-3 text-xs font-semibold">Remove</button>}</div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) set({ src: await fileToDataUrl(f, 1800) }); e.target.value = ""; }} />
            {!s.src && <Row text="Stand-in picture"><div className="grid grid-cols-3 gap-1.5">{ARTS.filter((a) => a.v !== "agent").map((a) => <button key={a.v} type="button" aria-pressed={(s.art ?? "interior") === a.v} onClick={() => set({ art: a.v })} className={`h-8 rounded-md border text-[11px] font-semibold ${(s.art ?? "interior") === a.v ? "border-blue-600 bg-blue-50" : "border-black/10"}`}>{a.l}</button>)}</div></Row>}
            <Slider text="Darken photo" value={s.overlay} min={0} max={85} unit="%" auto="45%" onChange={(overlay) => set({ overlay })} />
          </>
        )}
        <Row text="Text on this background"><Seg name="Text tone" value={s.tone ?? "auto"} onChange={(tone) => set({ tone })} options={[{ v: "auto", l: "Auto" }, { v: "light", l: "Light" }, { v: "dark", l: "Dark" }]} /></Row>
      </Group>
      <Group title="Spacing">
        <Row text="Height preset"><Seg name="Padding" value={s.padY == null ? s.pad : undefined} onChange={(pad) => set({ pad, padY: undefined })} options={[{ v: "sm", l: "Tight" }, { v: "md", l: "Normal" }, { v: "lg", l: "Airy" }]} /></Row>
        <Slider text="Padding top and bottom" value={s.padY} min={0} max={260} step={4} unit="px" onChange={(padY) => set({ padY })} />
        <Slider text="Gap between elements" value={s.gap} min={0} max={96} step={2} unit="px" auto="24px" onChange={(gap) => set({ gap })} />
        <Row text="Content width"><Seg name="Width" value={s.width ?? "auto"} onChange={(w) => set({ width: w === "auto" ? undefined : (w as Section["width"]) })} options={[{ v: "auto", l: "Default" }, { v: "narrow", l: "Narrow" }, { v: "normal", l: "Normal" }, { v: "wide", l: "Wide" }, { v: "full", l: "Full" }]} /></Row>
      </Group>
      <div className="space-y-3 py-3">
        <Toggle text="Hide from client" on={!!s.hidden} onChange={(hidden) => set({ hidden })} />
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => api.saveSection(s.id)} className="h-9 rounded-lg border border-black/15 text-xs font-semibold hover:bg-black/5">Save</button>
          <button type="button" onClick={() => api.duplicateSection(s.id)} className="h-9 rounded-lg border border-black/15 text-xs font-semibold hover:bg-black/5">Duplicate</button>
          <button type="button" onClick={() => api.removeSection(s.id)} className="h-9 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button>
        </div>
      </div>
    </div>
  );
}
