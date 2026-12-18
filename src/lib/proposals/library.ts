import type { ArtKind, Block, Brand, Comp, Proposal, Property, Section, Settings } from "./types";
import { PALETTES } from "./theme";

export const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- merge fields ---------- */
export const MERGE_FIELDS = ["Client_name", "Property_address", "Property_suburb", "Agent_name", "Agent_phone", "Agent_email", "Agency_name", "Date"] as const;
export function mergeValues(p: Pick<Proposal, "client" | "property" | "agent" | "brand">, date = new Date()): Record<string, string> {
  return {
    Client_name: p.client.name,
    Property_address: [p.property.address, p.property.suburb].filter(Boolean).join(", "),
    Property_suburb: p.property.suburb,
    Agent_name: p.agent.name,
    Agent_phone: p.agent.phone,
    Agent_email: p.agent.email,
    Agency_name: p.brand.agency,
    Date: date.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" }),
  };
}

/* ---------- deterministic sample comparables ---------- */
function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const STREETS = ["Saville Road", "Exmouth Road", "Werowi Street", "Kundle Street", "Laver Road", "Essex Street", "Alcoomie Crescent", "Sanderson Road", "Marlin Street", "Banksia Avenue", "Orchard Way", "Coral Parade"];
const ARTS: ArtKind[] = ["house", "pool", "street", "house"];
const num = (s: string) => Number(String(s).replace(/[^\d.]/g, "")) || 0;
const aud = (n: number) => `$${Math.round(n / 5000) * 5000}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function makeComps(prop: Property, kind: "sold" | "available", n: number): Comp[] {
  const r = rng(`${prop.suburb}${kind}`);
  const mid = (num(prop.estLow) + num(prop.estHigh)) / 2 || 900000;
  return Array.from({ length: n }, (_, i) => {
    const beds = Math.max(1, (num(prop.beds) || 3) + Math.round(r() * 2 - 1));
    return {
      id: uid(),
      address: `${Math.floor(r() * 90) + 2} ${STREETS[Math.floor(r() * STREETS.length)]}`,
      suburb: prop.suburb || "Suburb",
      beds,
      baths: Math.max(1, Math.round(beds / 2)),
      cars: Math.floor(r() * 3),
      note: kind === "sold" ? `Sold ${Math.floor(r() * 50) + 5} days ago` : `Listed ${Math.floor(r() * 30) + 2} days ago`,
      price: aud(mid * (0.86 + r() * 0.28)),
      art: ARTS[(i + Math.floor(r() * 4)) % ARTS.length],
    };
  });
}

/* ---------- block makers ---------- */
const H = (text: string, size: "xl" | "lg" | "md" = "lg", align: "left" | "center" | "right" = "left", italic = false): Block => ({ id: uid(), type: "heading", text, size, align, italic });
const T = (text: string, align: "left" | "center" | "right" = "left", size: "sm" | "md" | "lg" = "md"): Block => ({ id: uid(), type: "text", text, align, size });

export type SectionKey = "cover" | "title" | "letter" | "property" | "sold" | "available" | "schools" | "development" | "methods" | "campaign" | "fees" | "stats" | "testimonial" | "nextsteps" | "accept" | "rent" | "listed" | "footer";

export const LIBRARY: { key: SectionKey; name: string; category: string; blurb: string }[] = [
  { key: "cover", name: "Cover", category: "Opening", blurb: "Full-width photo with your agency name." },
  { key: "title", name: "Title and date", category: "Opening", blurb: "The property address and today’s date." },
  { key: "letter", name: "Letter from the agent", category: "Opening", blurb: "A personal note, with your photo and contact details." },
  { key: "property", name: "Your property", category: "Property", blurb: "Property details beside a map." },
  { key: "sold", name: "Similar properties sold", category: "Market", blurb: "Recent sales near the property." },
  { key: "available", name: "Nearby properties available", category: "Market", blurb: "What buyers can choose from right now." },
  { key: "schools", name: "Nearby schools", category: "Property", blurb: "Schools around the property, with a map." },
  { key: "development", name: "Development scope", category: "Property", blurb: "Zoning and what can be built." },
  { key: "stats", name: "Track record", category: "Credibility", blurb: "Your numbers: sold, days on market, price achieved." },
  { key: "testimonial", name: "Client testimonial", category: "Credibility", blurb: "A short quote from a past client." },
  { key: "methods", name: "Sales methods", category: "Strategy", blurb: "Auction, private treaty, expressions of interest, off market." },
  { key: "campaign", name: "Campaign and timing", category: "Strategy", blurb: "Pre-campaign, marketing items and inspections." },
  { key: "fees", name: "Marketing and fees", category: "Strategy", blurb: "A clear quote, line by line." },
  { key: "rent", name: "Rental appraisal", category: "Rentals", blurb: "Weekly rent range and management fees." },
  { key: "listed", name: "Just listed", category: "Brochures", blurb: "Hero photo, price guide, features and inspection times." },
  { key: "nextsteps", name: "Next steps", category: "Closing", blurb: "Three steps from here to sold." },
  { key: "accept", name: "Accept this proposal", category: "Closing", blurb: "Your client accepts, or asks for a call back." },
  { key: "footer", name: "Disclaimer", category: "Closing", blurb: "Small print and data sources." },
];

const S = (name: string, layout: Section["layout"], bg: Section["bg"], pad: Section["pad"], blocks: Block[], art?: ArtKind): Section => ({ id: uid(), name, layout, bg, pad, blocks, art });

export function makeSection(key: SectionKey, prop: Property): Section {
  switch (key) {
    case "cover":
      return S("Cover", "stack", "image", "lg", [H("[Agency_name]", "xl", "center"), T("R E A L   E S T A T E", "center", "lg")], "house");
    case "title":
      return S("Title and date", "stack", "white", "md", [H("[Property_address]", "lg", "center", true), { id: uid(), type: "spacer", h: 16 }, H("[Date]", "md", "center")]);
    case "letter":
      return S("Letter from the agent", "split", "white", "lg", [
        { id: uid(), type: "image", art: "agent", ratio: "portrait" },
        H("Dear [Client_name],", "md"),
        T("We appreciate your invitation to evaluate your property and offer guidance on the selling process. We understand the significance of this responsibility and approach it with utmost care.\n\nOur primary goal is to ensure that selling your property is a seamless and stress-free experience. We want you to have complete confidence in our ability to listen to your needs, fulfil our promises, and achieve the best possible outcome for your property.\n\nOur focus lies in providing you with expert advice on the most effective approach for selling your property. We strive to make the entire process transparent, keeping you well-informed every step of the way."),
        { id: uid(), type: "agent" },
      ]);
    case "property":
      return S("Your property", "cols2", "white", "lg", [{ id: uid(), type: "specs" }, { id: uid(), type: "map", label: "Property location" }]);
    case "sold":
      return S("Similar properties sold", "stack", "white", "lg", [H("**Similar** Properties Sold", "lg", "center"), { id: uid(), type: "comps", items: makeComps(prop, "sold", 6), columns: 3 }]);
    case "available":
      return S("Nearby properties available", "stack", "tint", "lg", [H("**Nearby** Properties Available", "lg", "center"), { id: uid(), type: "comps", items: makeComps(prop, "available", 3), columns: 3 }]);
    case "schools":
      return S("Nearby schools", "cols2", "white", "lg", [
        { id: uid(), type: "map", label: "Schools nearby" },
        { id: uid(), type: "schools", items: ["Public School", "Catholic Primary School", "High School", "Public High School", "Christian College", "Primary School"].map((t, i) => ({ id: uid(), name: `${prop.suburb || "Local"} ${["North", "Central", "Park", "Heights", "Bay", "Hill"][i]} ${t}`, type: t.includes("Catholic") || t.includes("Christian") ? "Non-government" : "Government" })) },
      ]);
    case "development":
      return S("Development scope", "stack", "image", "lg", [H("Development Scope", "xl", "center", true), T(`Zoning type: ${prop.zoning || "R2 (Low Density Residential)"}`, "center", "md")], "aerial");
    case "stats":
      return S("Track record", "stack", "dark", "lg", [H("Our **track record**", "lg", "center"), { id: uid(), type: "stats", items: [
        { id: uid(), value: "142", label: "Homes sold last year" }, { id: uid(), value: "27", label: "Average days on market" },
        { id: uid(), value: "101.8%", label: "Of price guide achieved" }, { id: uid(), value: "4.9★", label: "Client rating" },
      ] }]);
    case "testimonial":
      return S("Client testimonial", "stack", "tint", "lg", [{ id: uid(), type: "quote", text: "From the first appraisal to the final handshake, every step was explained and every promise kept. We sold above our expectations in under a month.", by: "Recent vendor, " + (prop.suburb || "your area") }]);
    case "methods":
      return S("Sales methods", "split", "white", "lg", [
        { id: uid(), type: "image", art: "interior", ratio: "portrait" },
        H("Sales **Methods**", "lg"),
        T("Assessing the value of a property is consistently challenging. The ultimate sale price is highly susceptible to fluctuations based on market trends and the motivation levels of prospective buyers throughout the sales process."),
        { id: uid(), type: "methods", recommended: prop.method || "Auction", items: [
          { id: uid(), name: "Auction", body: "The auction method of selling is widely acknowledged as a rapid and highly effective approach to achieving an optimal price for your property. It grants you greater control over the sales process, offering enhanced peace of mind." },
          { id: uid(), name: "Private Treaty", body: "In contrast to auctions, the private treaty method takes a more discreet approach by setting a predetermined asking price at the beginning of the marketing process. Typically, this price allows for some negotiation." },
          { id: uid(), name: "Expressions of Interest", body: "Expressions of interest, a relatively new marketing approach, has emerged as a viable alternative to tender-based sales for properties that are better suited to a flexible sale." },
          { id: uid(), name: "Off Market", body: "An off market campaign offers a discreet and cost-effective method to reach the right buyers, with minimal public exposure." },
        ] },
      ]);
    case "campaign":
      return S("Campaign and timing", "stack", "tint", "lg", [H("Campaign / Sales **Strategy & Timing**", "lg", "center"), { id: uid(), type: "timeline", steps: [
        { id: uid(), title: "Pre-campaign period", items: ["Buyer database preparation", "Coming soon videography and photography", "Coming soon social posts"] },
        { id: uid(), title: "Marketing items", items: ["Physical signboard installed", "Professional photography and floorplan", "Premier ad on realestate.com.au and Domain", "Letterbox distribution to immediate area", "Social media advertising launched"] },
        { id: uid(), title: "Inspection and opens", items: ["Saturday open for inspections", "Thursday open for inspections", "Private inspections by appointment"] },
      ] }]);
    case "fees":
      return S("Marketing and fees", "stack", "white", "lg", [H("Marketing **quote** for [Property_address]", "lg"), { id: uid(), type: "fees", rows: [
        { id: uid(), label: "Estimated value", value: "[price]" }, { id: uid(), label: "Photography and floorplan", value: "$850" }, { id: uid(), label: "Online listings", value: "$2,400" }, { id: uid(), label: "Signboard and print", value: "$600" }, { id: uid(), label: "Social media advertising", value: "$500" },
      ], note: "Fees are indicative and confirmed in your agency agreement." }]);
    case "rent":
      return S("Rental appraisal", "cols2", "white", "lg", [
        { id: uid(), type: "price", label: "Estimated weekly rent" },
        { id: uid(), type: "fees", rows: [{ id: uid(), label: "Management fee", value: "6.6% of rent" }, { id: uid(), label: "Letting fee", value: "1 week’s rent" }, { id: uid(), label: "Advertising", value: "Included" }, { id: uid(), label: "Routine inspections", value: "Quarterly" }], note: "All fees include GST." },
      ]);
    case "listed":
      return S("Just listed", "stack", "white", "md", [
        { id: uid(), type: "image", art: "house", ratio: "banner" },
        H("Just Listed", "xl", "left", true), H("[Property_address]", "md", "left"),
        { id: uid(), type: "price", label: "Price guide" },
        { id: uid(), type: "specs" },
        T("Open for inspection\nSaturday 10:00am to 10:30am\nWednesday 5:30pm to 6:00pm", "left", "md"),
        { id: uid(), type: "agent" },
      ]);
    case "nextsteps":
      return S("Next steps", "stack", "white", "lg", [H("Next **steps**", "lg", "center"), { id: uid(), type: "stats", items: [{ id: uid(), value: "1", label: "Sign the agency agreement" }, { id: uid(), value: "2", label: "We prepare and launch your campaign" }, { id: uid(), value: "3", label: "Inspections, offers and a result" }] }]);
    case "accept":
      return S("Accept this proposal", "stack", "accent", "lg", [{ id: uid(), type: "accept", title: "Ready to go?", body: "Accept this proposal and we’ll be in touch the same day to sign the agency agreement and book photography. Or ask for a call back first. No obligation." }]);
    case "footer":
      return S("Disclaimer", "stack", "white", "sm", [T("All figures are estimates based on recent comparable sales and are not a valuation. Sales and listing data are sample data until a data provider is connected. Past results don’t guarantee future outcomes.", "left", "sm")]);
  }
}

/* ---------- templates ---------- */
export type Template = { id: string; name: string; category: string; blurb: string; keys: SectionKey[]; accent: string };
export const TEMPLATES: Template[] = [
  { id: "sales-appraisal", name: "Sales appraisal", category: "Sales", blurb: "The full vendor proposal: your property, the market, your strategy and your fees.", keys: ["cover", "title", "letter", "property", "sold", "available", "schools", "development", "methods", "campaign", "fees", "accept", "footer"], accent: "#1f4d3a" },
  { id: "vendor-proposal", name: "Vendor proposal", category: "Sales", blurb: "A tighter pitch led by your track record.", keys: ["cover", "letter", "stats", "sold", "methods", "campaign", "testimonial", "accept"], accent: "#1e3a5f" },
  { id: "cma", name: "Comparative market analysis", category: "Sales", blurb: "Property details and the sales that support your price.", keys: ["title", "property", "sold", "available", "footer"], accent: "#334155" },
  { id: "marketing-strategy", name: "Marketing strategy", category: "Sales", blurb: "How the campaign will run, week by week.", keys: ["cover", "methods", "campaign", "fees", "accept"], accent: "#6b1d2a" },
  { id: "prospecting", name: "Prospecting letter", category: "Prospecting", blurb: "A short, personal introduction to a new neighbourhood.", keys: ["cover", "letter", "stats", "sold", "testimonial"], accent: "#8a6a3b" },
  { id: "just-listed", name: "Just listed brochure", category: "Brochures", blurb: "A one-page digital brochure for a new listing.", keys: ["listed", "property", "footer"], accent: "#1f4d3a" },
  { id: "open-home", name: "Open home brochure", category: "Brochures", blurb: "Inspection times, features and your contact details.", keys: ["listed", "schools", "footer"], accent: "#1e3a5f" },
  { id: "rental", name: "Rental appraisal", category: "Rentals", blurb: "A rent estimate with management fees laid out clearly.", keys: ["cover", "title", "letter", "property", "rent", "accept"], accent: "#44403c" },
];

export const SAMPLE_PROPERTY: Property = {
  address: "12 Byron Street", suburb: "Warilla", state: "NSW", postcode: "2528", type: "House", land: "604", beds: "4", baths: "2", cars: "2",
  council: "Shellharbour City Council", zoning: "R2 (Low Density Residential)", estLow: "$1,050,000", estHigh: "$1,150,000", method: "Auction",
};

export function makeProposal(opts: { template?: Template; title?: string; property?: Property; client?: { name: string; email: string }; settings: Settings; keys?: SectionKey[] }): Proposal {
  const prop = opts.property ?? SAMPLE_PROPERTY;
  const keys = opts.keys ?? opts.template?.keys ?? ["cover", "title", "letter", "accept"];
  const now = new Date().toISOString();
  const s = opts.settings;
  return {
    id: uid() + uid(),
    title: opts.title ?? (prop.address ? `${prop.address}, ${prop.suburb}` : "Untitled proposal"),
    status: "draft", online: false, createdAt: now, updatedAt: now, owner: s.name, views: 0, favourite: false, archived: false,
    labels: opts.template ? [opts.template.category] : [], collaborators: [],
    client: opts.client ?? { name: "", email: "" },
    property: prop,
    agent: { name: s.name, title: s.title, phone: s.phone, email: s.email },
    brand: brandFor(s, opts.template?.accent),
    sections: keys.map((k) => makeSection(k, prop)),
    activity: [{ id: uid(), kind: "edit", at: now, text: "Proposal created" }],
    templateId: opts.template?.id,
  };
}

function brandFor(s: Settings, templateAccent?: string): Brand {
  const accent = templateAccent && s.accent === DEFAULT_SETTINGS.accent ? templateAccent : s.accent;
  const pal = PALETTES.find((x) => x.accent === accent);
  return { agency: s.agency, accent, font: s.font, dark: pal?.dark ?? s.dark, tint: pal?.tint ?? s.tint, radius: s.radius ?? 6 };
}
export const DEFAULT_SETTINGS: Settings = {
  name: "Jordan Reyes", title: "Principal · Licensed Agent", phone: "0400 000 000", email: "jordan@example.com.au",
  agency: "Northside Real Estate", company: "Northside Real Estate Pty Ltd", accent: "#1f4d3a", dark: "#0f1f19", tint: "#f4f1ea", font: "sans",
};

export type BlockType = Block["type"];
export const BLOCK_PALETTE: { type: BlockType; label: string; hint: string }[] = [
  { type: "heading", label: "Heading", hint: "A title, with **bold** words" },
  { type: "text", label: "Text", hint: "A paragraph with merge fields" },
  { type: "image", label: "Image", hint: "A photo you upload" },
  { type: "quote", label: "Quote", hint: "A testimonial" },
  { type: "stats", label: "Numbers", hint: "Three or four big figures" },
  { type: "button", label: "Button", hint: "A link" },
  { type: "divider", label: "Divider", hint: "A thin line" },
  { type: "list", label: "List", hint: "Ticks, bullets or numbers" },
  { type: "gallery", label: "Gallery", hint: "A grid of photos" },
  { type: "spacer", label: "Space", hint: "Breathing room" },
  { type: "price", label: "Price guide", hint: "From your property" },
  { type: "specs", label: "Property details", hint: "From your property" },
  { type: "map", label: "Map", hint: "Where the property is" },
  { type: "comps", label: "Comparable properties", hint: "Sold or available" },
  { type: "schools", label: "Schools", hint: "A list of nearby schools" },
  { type: "methods", label: "Sales methods", hint: "With a recommendation" },
  { type: "timeline", label: "Timeline", hint: "Steps with bullet points" },
  { type: "fees", label: "Fees table", hint: "Line by line" },
  { type: "agent", label: "Agent card", hint: "Your photo and contact" },
  { type: "accept", label: "Accept block", hint: "Accept or ask for a call" },
];

export function makeBlock(type: BlockType, prop: Property): Block {
  const id = uid();
  switch (type) {
    case "heading": return { id, type, text: "A new **heading**", size: "lg", align: "left" };
    case "text": return { id, type, text: "Write something here. Use [Client_name] or [Property_address] to fill in details automatically.", align: "left", size: "md" };
    case "image": return { id, type, art: "house", ratio: "wide" };
    case "quote": return { id, type, text: "A short quote from a happy client.", by: "Client name" };
    case "stats": return { id, type, items: [{ id: uid(), value: "100", label: "Label" }, { id: uid(), value: "200", label: "Label" }, { id: uid(), value: "300", label: "Label" }] };
    case "button": return { id, type, label: "Call me", href: "tel:0400000000" };
    case "divider": return { id, type };
    case "list": return { id, type, title: "What’s **included**", mark: "check", columns: 1, items: ["Professional photography", "Floor plan and video", "Premium online listing", "Open home presentation"].map((text) => ({ id: uid(), text })) };
    case "gallery": return { id, type, columns: 3, ratio: "wide", gap: 12, items: (["house", "interior", "pool"] as const).map((art) => ({ id: uid(), art })) };
    case "spacer": return { id, type, h: 40 };
    case "price": return { id, type, label: "Estimated price guide" };
    case "specs": return { id, type };
    case "map": return { id, type, label: "Location" };
    case "comps": return { id, type, items: makeComps(prop, "sold", 3), columns: 3 };
    case "schools": return { id, type, items: [{ id: uid(), name: "Local Public School", type: "Government" }] };
    case "methods": return { id, type, recommended: "Auction", items: [{ id: uid(), name: "Auction", body: "Describe the method." }, { id: uid(), name: "Private Treaty", body: "Describe the method." }] };
    case "timeline": return { id, type, steps: [{ id: uid(), title: "Step one", items: ["First thing", "Second thing"] }] };
    case "fees": return { id, type, rows: [{ id: uid(), label: "Item", value: "$0" }], note: "" };
    case "agent": return { id, type };
    case "accept": return { id, type, title: "Ready to go?", body: "Accept this proposal, or ask for a call back." };
  }
}
