export type Align = "left" | "center" | "right";
export type ArtKind = "house" | "interior" | "street" | "aerial" | "agent" | "pool";

export type Comp = { id: string; address: string; suburb: string; beds: number; baths: number; cars: number; note: string; price: string; art: ArtKind };
export type School = { id: string; name: string; type: string };

/** Spacing, colour and shape for any block. Every field is optional so older proposals still open. */
export type Style = { mt?: number; mb?: number; px?: number; py?: number; bg?: string; color?: string; radius?: number; maxW?: number; self?: Align; border?: boolean; shadow?: boolean; opacity?: number; hidden?: boolean };
/** Text formatting for headings, text and quotes. */
export type Fmt = { size?: number; weight?: number; italic?: boolean; upper?: boolean; track?: number; lh?: number; color?: string; head?: boolean };

type B<T extends string, X = object> = { id: string; type: T; style?: Style; fmt?: Fmt } & X;
export type Block =
  | B<"heading", { text: string; size: "xl" | "lg" | "md"; align: Align; italic?: boolean }>
  | B<"text", { text: string; align: Align; size?: "sm" | "md" | "lg" }>
  | B<"image", { art: ArtKind; src?: string; ratio: "wide" | "square" | "portrait" | "banner"; round?: boolean }>
  | B<"specs">
  | B<"map", { label: string }>
  | B<"price", { label: string }>
  | B<"comps", { items: Comp[]; columns: 2 | 3 | 4 }>
  | B<"schools", { items: School[] }>
  | B<"methods", { recommended: string; items: { id: string; name: string; body: string }[] }>
  | B<"timeline", { steps: { id: string; title: string; items: string[] }[] }>
  | B<"fees", { rows: { id: string; label: string; value: string }[]; note: string }>
  | B<"agent">
  | B<"stats", { items: { id: string; value: string; label: string }[] }>
  | B<"quote", { text: string; by: string }>
  | B<"accept", { title: string; body: string }>
  | B<"button", { label: string; href: string }>
  | B<"list", { title: string; items: { id: string; text: string }[]; mark: "check" | "dot" | "number"; columns: 1 | 2 }>
  | B<"gallery", { items: { id: string; art: ArtKind; src?: string }[]; columns: 2 | 3 | 4; ratio: "wide" | "square" | "portrait"; gap: number }>
  | B<"spacer", { h: number }>
  | B<"divider">;

export type BlockType = Block["type"];

export type Section = {
  id: string;
  name: string;
  layout: "stack" | "split" | "splitR" | "cols2" | "cols3";
  bg: "white" | "tint" | "dark" | "accent" | "image";
  art?: ArtKind;
  src?: string;
  pad: "sm" | "md" | "lg";
  /** custom background colour, overrides bg */
  bgColor?: string;
  tone?: "auto" | "light" | "dark";
  padY?: number;
  width?: "narrow" | "normal" | "wide" | "full";
  gap?: number;
  overlay?: number;
  hidden?: boolean;
  align?: Align;
  blocks: Block[];
};

export type Property = {
  address: string; suburb: string; state: string; postcode: string;
  type: string; land: string; beds: string; baths: string; cars: string;
  council: string; zoning: string; estLow: string; estHigh: string; method: string;
};
export type Agent = { name: string; title: string; phone: string; email: string };
export type FontKey = "sans" | "serif" | "classic" | "didone" | "humanist" | "rounded" | "geometric" | "mono";
export type Brand = {
  agency: string; accent: string; font: FontKey;
  head?: FontKey; dark?: string; tint?: string; radius?: number; width?: "narrow" | "normal" | "wide";
  logo?: string; header?: boolean; headerBg?: "white" | "dark" | "accent";
};
export type SavedSection = { id: string; name: string; section: Section };
export type SavedTemplate = { id: string; name: string; blurb: string; sections: Section[]; brand: Brand };

export type Activity = { id: string; kind: "view" | "accept" | "callback" | "share" | "edit"; at: string; text: string };

export type Proposal = {
  id: string;
  title: string;
  status: "draft" | "live" | "accepted" | "callback";
  online: boolean;
  createdAt: string;
  updatedAt: string;
  owner: string;
  views: number;
  favourite: boolean;
  archived: boolean;
  labels: string[];
  collaborators: string[];
  client: { name: string; email: string };
  property: Property;
  agent: Agent;
  brand: Brand;
  sections: Section[];
  acceptedBy?: string;
  acceptedAt?: string;
  callback?: { name: string; phone: string; at: string };
  activity: Activity[];
  templateId?: string;
};

export type Settings = Agent & Brand & { company: string };

export type InventoryItem = Property & { id: string; status: "Appraisal" | "Listed" | "Sold" };
export type Member = { id: string; name: string; email: string; role: "Admin" | "Creator"; pending?: boolean };
