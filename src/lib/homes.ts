/** Sample homes for the Property dashboard. Addresses follow the live app's style; every home is a demo record. */

export type Status = "For sale" | "Under offer" | "Sold";
export type Home = {
  id: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  kind: "House" | "Apartment" | "Townhouse" | "Duplex" | null;
  beds: number | null;
  baths: number | null;
  cars: number | null;
  land: number | null;
  guide: number | null;
  guideSource: "The figures in the ad" | "The figure the agent entered" | null;
  advertised: string;
  status: Status;
  method?: string;
  lastSeen: string;
  /** every move in the price guide, newest first. pct is the change on the one before. */
  history: { date: string; guide: number; pct: number | null; daysAgo: number }[];
};

const h = (date: string, guide: number, pct: number | null, daysAgo: number) => ({ date, guide, pct, daysAgo });

export const HOMES: Home[] = [
  { id: "h1", address: "15 Cole Street", suburb: "Kiama", state: "NSW", postcode: "2533", kind: "House", beds: 4, baths: 3, cars: 4, land: null, guide: null, guideSource: null, advertised: "PREVIEW - OPEN TO OFFERS", status: "For sale", lastSeen: "18 Dec 2026", history: [] },
  { id: "h2", address: "100 Cove Boulevard", suburb: "Shell Cove", state: "NSW", postcode: "2529", kind: null, beds: null, baths: null, cars: null, land: null, guide: 2390000, guideSource: "The figures in the ad", advertised: "$2,390,000", status: "For sale", lastSeen: "18 Dec 2026", history: [h("2 Dec 2026", 2390000, null, 16)] },
  { id: "h3", address: "100 Cove Boulevard", suburb: "Shell Cove", state: "NSW", postcode: "2529", kind: null, beds: null, baths: null, cars: null, land: null, guide: 1295000, guideSource: "The figures in the ad", advertised: "$1,295,000", status: "For sale", lastSeen: "18 Dec 2026", history: [h("2 Dec 2026", 1295000, null, 16)] },
  { id: "h4", address: "100 Cove Boulevard", suburb: "Shell Cove", state: "NSW", postcode: "2529", kind: null, beds: null, baths: null, cars: null, land: null, guide: 1695000, guideSource: "The figures in the ad", advertised: "$1,695,000", status: "For sale", lastSeen: "18 Dec 2026", history: [h("2 Dec 2026", 1695000, null, 16)] },
  { id: "h5", address: "100 Cove Boulevard", suburb: "Shell Cove", state: "NSW", postcode: "2529", kind: null, beds: 2, baths: null, cars: null, land: null, guide: 1030000, guideSource: "The figures in the ad", advertised: "Most Affordable 2 Bed $1,030,000", status: "For sale", lastSeen: "18 Dec 2026", history: [h("2 Dec 2026", 1030000, null, 16)] },
  { id: "h6", address: "8 David Street", suburb: "West Wollongong", state: "NSW", postcode: "2500", kind: "House", beds: 3, baths: 2, cars: 1, land: 752, guide: 1050000, guideSource: "The figure the agent entered", advertised: "under contract", status: "Under offer", method: "Private treaty", lastSeen: "18 Dec 2026", history: [h("20 Nov 2026", 1100000, null, 28), h("4 Dec 2026", 1050000, -4.5, 14)] },
  { id: "h7", address: "6/5 Portfield Drive", suburb: "Chiswick", state: "NSW", postcode: "2046", kind: "Apartment", beds: 2, baths: 2, cars: 1, land: null, guide: 1420000, guideSource: "The figure the agent entered", advertised: "Contact Agent", status: "For sale", method: "Private treaty", lastSeen: "17 Dec 2026", history: [h("24 Nov 2026", 1670000, null, 24), h("9 Dec 2026", 1420000, -15, 9)] },
  { id: "h8", address: "2/628-634 Crown Street", suburb: "Surry Hills", state: "NSW", postcode: "2010", kind: "Apartment", beds: 1, baths: 1, cars: 0, land: null, guide: 810000, guideSource: "The figure the agent entered", advertised: "Contact Agent", status: "For sale", method: "Auction", lastSeen: "18 Dec 2026", history: [h("1 Dec 2026", 900000, null, 17), h("12 Dec 2026", 810000, -10, 6)] },
  { id: "h9", address: "44 Queens Road", suburb: "Five Dock", state: "NSW", postcode: "2046", kind: "House", beds: 4, baths: 2, cars: 2, land: 560, guide: 2180000, guideSource: "The figure the agent entered", advertised: "Auction", status: "For sale", method: "Auction", lastSeen: "16 Dec 2026", history: [h("30 Oct 2026", 2000000, null, 49), h("1 Dec 2026", 2180000, 9, 17)] },
  { id: "h10", address: "12 Marine Parade", suburb: "Kiama", state: "NSW", postcode: "2533", kind: "Townhouse", beds: 3, baths: 2, cars: 2, land: null, guide: 1560000, guideSource: "The figure the agent entered", advertised: "Contact Agent", status: "For sale", method: "Private treaty", lastSeen: "18 Dec 2026", history: [h("14 Nov 2026", 1450000, null, 34), h("17 Dec 2026", 1560000, 7.6, 1)] },
  { id: "h11", address: "9 Elm Grove", suburb: "Abbotsford", state: "NSW", postcode: "2046", kind: "House", beds: 3, baths: 1, cars: 1, land: 410, guide: 1890000, guideSource: "The figure the agent entered", advertised: "Contact Agent", status: "For sale", method: "Private treaty", lastSeen: "15 Dec 2026", history: [h("10 Oct 2026", 1990000, null, 69), h("1 Dec 2026", 1890000, -5, 17)] },
  { id: "h12", address: "3/21 Gipps Street", suburb: "Wollongong", state: "NSW", postcode: "2500", kind: "Apartment", beds: 2, baths: 1, cars: 1, land: null, guide: 695000, guideSource: "The figures in the ad", advertised: "$695,000", status: "Sold", lastSeen: "10 Dec 2026", history: [] },
];

export const money = (n: number | null) => (n == null ? "—" : `$${n.toLocaleString("en-AU")}`);
export const shortMoney = (n: number | null) =>
  n == null ? "—" : n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}m` : `$${Math.round(n / 1000)}k`;
export const fullAddress = (x: Home) => `${x.address}, ${x.suburb} ${x.state} ${x.postcode}`;
export const specs = (x: Home) =>
  [x.kind, x.beds != null && `${x.beds} bed`, x.baths != null && `${x.baths} bath`, x.cars != null && `${x.cars} car`, x.land != null && `${x.land} m²`]
    .filter(Boolean)
    .join(" · ");
export const lastChange = (x: Home) => x.history.find((e) => e.pct != null) ?? null;

export const STATES = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"];
export const KINDS = ["House", "Apartment", "Townhouse", "Duplex"];

/** Linear-interpolated percentile of a sorted list. */
export function percentile(sorted: number[], p: number) {
  if (!sorted.length) return 0;
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

export const FEED = [
  { text: "A “Contact Agent” unit has a **$6,500,000** guide", where: "Sydney, NSW", when: "19 hours ago", kind: "home" },
  { text: "An “Expressions of Interest” unit has a **$750,000** guide", where: "Coogee, NSW", when: "18 hours ago", kind: "home" },
  { text: "An unpriced 3-bed townhouse has a **$680,000** guide", where: "Whitlam, ACT", when: "46 min ago", kind: "home" },
  { text: "An unpriced 4-bed duplex has a **$2,900,000** guide", where: "Kiama, NSW", when: "21 min ago", kind: "home" },
  { text: "A new **real estate agent** joined Trueread", where: "NSW", when: "today", kind: "agent" },
  { text: "An unpriced 1-bed unit has a **$549,000** guide", where: "Barton, ACT", when: "41 min ago", kind: "home" },
  { text: "An unpriced 3-bed house has a **$850,000** guide", where: "Weston, ACT", when: "45 min ago", kind: "home" },
];

export type Buyer = { id: string; suburbs: string[]; state: string; kind: string; beds: number; baths: number; cars: number; budget: number; posted: string };
export const BUYERS: Buyer[] = [
  { id: "b1", suburbs: ["Kiama", "Shell Cove"], state: "NSW", kind: "House", beds: 4, baths: 2, cars: 2, budget: 2000000, posted: "Today" },
  { id: "b2", suburbs: ["Chiswick", "Abbotsford", "Five Dock"], state: "NSW", kind: "Apartment", beds: 2, baths: 1, cars: 1, budget: 1500000, posted: "Yesterday" },
  { id: "b3", suburbs: ["Wollongong"], state: "NSW", kind: "Apartment", beds: 2, baths: 1, cars: 1, budget: 750000, posted: "2 days ago" },
  { id: "b4", suburbs: ["Surry Hills", "Newtown"], state: "NSW", kind: "Apartment", beds: 1, baths: 1, cars: 0, budget: 900000, posted: "3 days ago" },
  { id: "b5", suburbs: ["Kiama"], state: "NSW", kind: "Townhouse", beds: 3, baths: 2, cars: 2, budget: 1650000, posted: "5 days ago" },
  { id: "b6", suburbs: ["Brunswick", "Northcote"], state: "VIC", kind: "House", beds: 3, baths: 1, cars: 1, budget: 1700000, posted: "Today" },
];

export const LEADS = [
  { id: "s1", name: "A seller in Kiama", detail: "Wants a price check on a 4-bed house before choosing an agent.", when: "Today" },
  { id: "s2", name: "A seller in Chiswick", detail: "Is comparing three agents for a 2-bed apartment.", when: "Yesterday" },
  { id: "s3", name: "A seller in Shell Cove", detail: "Asked how recent townhouse guides have moved.", when: "3 days ago" },
];

export type Plan = { name: string; who: string; price: string; per?: string; note: string; features: string[]; hot?: boolean };
export const PLANS: Plan[] = [
  { name: "Free", who: "For buyers", price: "$0", note: "50 price guide checks a month. Prices on search results don’t count.", features: ["Price guide on every listing", "Suburb median comparison", "Saved searches and lists"] },
  { name: "Trueread Pro", who: "For buyers", price: "$9.99", per: "a month", note: "Unlimited price guide checks. Cancel any time.", features: ["Everything in Free", "Unlimited checks", "Guide change history"], hot: true },
  { name: "Agent", who: "For agents", price: "$0", note: "Your own listings, the way buyers see them.", features: ["See your listing as buyers do", "Check your guide against the suburb"] },
  { name: "Agent Pro", who: "For agents", price: "$29.90", per: "a month", note: "Guide check, the price for the filter, CSV and unlimited alerts.", features: ["Everything in Agent", "CSV export", "Unlimited alerts"] },
  { name: "Agent Pro Plus", who: "For agents", price: "$79", per: "a month", note: "Adds Find buyers, seller leads and the presentation PDF.", features: ["Everything in Agent Pro", "Find buyers", "Seller leads", "Presentation PDF"] },
];
