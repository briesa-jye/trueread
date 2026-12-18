"use client";

import { useCallback, useRef, useState } from "react";
import { useStored } from "../store";
import { DEFAULT_SETTINGS, TEMPLATES, makeProposal, uid, SAMPLE_PROPERTY } from "./library";
import type { SavedSection, SavedTemplate, InventoryItem, Member, Property, Proposal, Settings } from "./types";

/* ---------- seeds ---------- */
const P = (address: string, suburb: string, postcode: string, over: Partial<Property> = {}): Property => ({ ...SAMPLE_PROPERTY, address, suburb, postcode, ...over });

export const SEED_INVENTORY: InventoryItem[] = [
  { id: "i1", ...P("12 Byron Street", "Warilla", "2528"), status: "Appraisal" },
  { id: "i2", ...P("28 Marlin Street", "Shellharbour", "2529", { beds: "3", baths: "1", cars: "1", land: "319", estLow: "$840,000", estHigh: "$920,000" }), status: "Listed" },
  { id: "i3", ...P("10 Altitude Street", "Barrack Heights", "2528", { beds: "3", baths: "2", land: "560", estLow: "$930,000", estHigh: "$1,010,000", method: "Private Treaty" }), status: "Listed" },
  { id: "i4", ...P("7/44 Harbour Lane", "Kiama", "2533", { type: "Apartment", beds: "2", baths: "2", cars: "1", land: "—", estLow: "$1,250,000", estHigh: "$1,380,000" }), status: "Appraisal" },
  { id: "i5", ...P("3 Orchard Way", "Albion Park", "2527", { beds: "5", baths: "3", cars: "3", land: "812", estLow: "$1,480,000", estHigh: "$1,620,000" }), status: "Sold" },
];

const ago = (d: number) => new Date(Date.UTC(2026, 11, 18, 2, 0) - d * 86400000).toISOString();
function seed(): Proposal[] {
  const defs: { title: string; inv: number; tpl: number; status: Proposal["status"]; online: boolean; views: number; d: number; client: string; fav?: boolean; labels?: string[] }[] = [
    { title: "12 Byron Street, Warilla", inv: 0, tpl: 0, status: "draft", online: false, views: 0, d: 0, client: "" },
    { title: "28 Marlin Street, Shellharbour", inv: 1, tpl: 0, status: "live", online: true, views: 6, d: 1, client: "Sam and Priya Nair", labels: ["Hot lead"] },
    { title: "Vendor proposal · The Okafor family", inv: 2, tpl: 1, status: "draft", online: false, views: 0, d: 1, client: "Chidi Okafor" },
    { title: "10 Altitude Street, Barrack Heights", inv: 2, tpl: 0, status: "accepted", online: true, views: 11, d: 3, client: "Helen Park", fav: true },
    { title: "7/44 Harbour Lane, Kiama · CMA", inv: 3, tpl: 2, status: "callback", online: true, views: 4, d: 5, client: "M. Lindqvist" },
    { title: "Just listed · 3 Orchard Way", inv: 4, tpl: 5, status: "live", online: true, views: 23, d: 8, client: "", labels: ["Brochure"] },
    { title: "Rental appraisal · 28 Marlin Street", inv: 1, tpl: 7, status: "live", online: true, views: 2, d: 12, client: "Dan Whitfield" },
  ];
  const s = DEFAULT_SETTINGS;
  return defs.map((d, i) => {
    const p = makeProposal({ template: TEMPLATES[d.tpl], title: d.title, property: SEED_INVENTORY[d.inv], client: { name: d.client, email: d.client ? `${d.client.split(" ")[0].toLowerCase().replace(/\W/g, "")}@example.com` : "" }, settings: s });
    return {
      ...p, id: `seed${i + 1}`, status: d.status, online: d.online, views: d.views, favourite: !!d.fav, labels: d.labels ?? p.labels,
      createdAt: ago(d.d), updatedAt: ago(d.d),
      acceptedBy: d.status === "accepted" ? d.client : undefined, acceptedAt: d.status === "accepted" ? ago(d.d - 1 < 0 ? 0 : 1) : undefined,
      callback: d.status === "callback" ? { name: d.client, phone: "0411 111 222", at: ago(2) } : undefined,
      activity: [
        ...(d.status === "accepted" ? [{ id: uid(), kind: "accept" as const, at: ago(1), text: `${d.client} accepted this proposal` }] : []),
        ...(d.status === "callback" ? [{ id: uid(), kind: "callback" as const, at: ago(2), text: `${d.client} asked for a call back` }] : []),
        ...(d.views ? [{ id: uid(), kind: "view" as const, at: ago(d.d ? d.d - 0.5 : 0), text: `Viewed ${d.views} ${d.views === 1 ? "time" : "times"}` }] : []),
        { id: uid(), kind: "edit" as const, at: ago(d.d), text: "Proposal created" },
      ],
    };
  });
}
let SEEDED: Proposal[] | null = null;
const seeded = () => (SEEDED ??= seed());

/* ---------- hooks ---------- */
export function useProposals() {
  const [list, setList] = useStored<Proposal[]>("proposals-v1", seeded());
  const update = useCallback((id: string, fn: (p: Proposal) => Proposal) => setList((l) => l.map((p) => (p.id === id ? { ...fn(p), updatedAt: new Date().toISOString() } : p))), [setList]);
  const add = useCallback((p: Proposal) => setList((l) => [p, ...l]), [setList]);
  const remove = useCallback((id: string) => setList((l) => l.filter((p) => p.id !== id)), [setList]);
  const duplicate = useCallback((id: string) => {
    let newId = "";
    setList((l) => {
      const src = l.find((p) => p.id === id);
      if (!src) return l;
      newId = uid() + uid();
      const copy: Proposal = JSON.parse(JSON.stringify(src));
      return [{ ...copy, id: newId, title: `${src.title} (copy)`, status: "draft", online: false, views: 0, favourite: false, archived: false, acceptedBy: undefined, acceptedAt: undefined, callback: undefined, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), activity: [{ id: uid(), kind: "edit", at: new Date().toISOString(), text: "Duplicated" }] }, ...l];
    });
    return newId;
  }, [setList]);
  return { list, setList, update, add, remove, duplicate };
}

/** One proposal, with undo and redo. Edits are saved as you make them. */
export function useProposal(id: string) {
  const { list, update } = useProposals();
  const p = list.find((x) => x.id === id) ?? null;
  const past = useRef<string[]>([]);
  const future = useRef<string[]>([]);
  const [depth, setDepth] = useState({ u: 0, r: 0 });
  const last = useRef<{ key: string; at: number } | null>(null);
  /** `key` joins quick successive edits (a slider drag, typing) into one undo step. */
  const edit = useCallback((fn: (p: Proposal) => Proposal, record = true, key?: string) => {
    if (key) {
      const now = Date.now();
      if (last.current?.key === key && now - last.current.at < 1500) record = false;
      last.current = { key, at: now };
    } else last.current = null;
    update(id, (cur) => {
      if (record) { past.current = [...past.current.slice(-59), JSON.stringify(cur)]; future.current = []; }
      return fn(cur);
    });
    setDepth({ u: past.current.length, r: future.current.length });
  }, [id, update]);
  const undo = useCallback(() => {
    const prev = past.current.pop();
    if (!prev) return;
    update(id, (cur) => { future.current.push(JSON.stringify(cur)); return JSON.parse(prev) as Proposal; });
    setDepth({ u: past.current.length, r: future.current.length });
  }, [id, update]);
  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next) return;
    update(id, (cur) => { past.current.push(JSON.stringify(cur)); return JSON.parse(next) as Proposal; });
    setDepth({ u: past.current.length, r: future.current.length });
  }, [id, update]);
  return { p, edit, undo, redo, canUndo: depth.u > 0, canRedo: depth.r > 0 };
}

export const useSettings = () => useStored<Settings>("settings-v1", DEFAULT_SETTINGS);
export const useInventory = () => useStored<InventoryItem[]>("inventory-v1", SEED_INVENTORY);
export const useTeam = () => useStored<Member[]>("team-v1", [
  { id: "m1", name: DEFAULT_SETTINGS.name, email: DEFAULT_SETTINGS.email, role: "Admin" },
  { id: "m2", name: "Sam Ellis", email: "sam@example.com.au", role: "Creator" },
  { id: "m3", name: "Priya Shah", email: "priya@example.com.au", role: "Creator" },
]);
export const useMySections = () => useStored<SavedSection[]>("my-sections-v1", []);
export const useMyTemplates = () => useStored<SavedTemplate[]>("my-templates-v1", []);
export const useIntegrations = () => useStored<string[]>("integrations-v1", ["maps"]);
export const useSeen = () => useStored<string>("notif-seen", "2026-12-10T00:00:00.000Z");

/* ---------- share links ---------- */
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function encodeProposal(p: Proposal): Promise<string> {
  const slim = { ...p, activity: [], collaborators: [] };
  const raw = new TextEncoder().encode(JSON.stringify(slim));
  if (typeof CompressionStream === "undefined") return "r" + b64(raw);
  const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return "z" + b64(new Uint8Array(await new Response(stream).arrayBuffer()));
}
export async function decodeProposal(s: string): Promise<Proposal | null> {
  try {
    const bytes = unb64(s.slice(1));
    if (s[0] === "r") return JSON.parse(new TextDecoder().decode(bytes));
    const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return JSON.parse(await new Response(stream).text());
  } catch { return null; }
}
