export type Align = "left" | "center" | "right";
export type ArtKind = "house" | "interior" | "street" | "aerial" | "agent" | "pool";

export type Comp = { id: string; address: string; suburb: string; beds: number; baths: number; cars: number; note: string; price: string; art: ArtKind };
export type School = { id: string; name: string; type: string };

type B<T extends string, X = object> = { id: string; type: T } & X;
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
  | B<"spacer", { h: number }>
  | B<"divider">;

export type BlockType = Block["type"];

export type Section = {
  id: string;
  name: string;
  layout: "stack" | "split" | "cols2";
  bg: "white" | "tint" | "dark" | "accent" | "image";
  art?: ArtKind;
  src?: string;
  pad: "sm" | "md" | "lg";
  blocks: Block[];
};

export type Property = {
  address: string; suburb: string; state: string; postcode: string;
  type: string; land: string; beds: string; baths: string; cars: string;
  council: string; zoning: string; estLow: string; estHigh: string; method: string;
};
export type Agent = { name: string; title: string; phone: string; email: string };
export type Brand = { agency: string; accent: string; font: "sans" | "serif" };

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
