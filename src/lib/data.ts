/** Sample data for the demo. Every address, venue and figure here is made up. */

export type Listing = {
  id: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  type: string;
  beds: number;
  baths: number;
  cars: number;
  method: "Private Treaty" | "Auction";
  daysListed: number;
  advertised: string;
  guide: number;
  guideKind: "Exact figure" | "Range";
  guideHigh?: number;
  median: number;
  fit: number;
  change?: number;
  site: "domain.com.au" | "realestate.com.au" | "allhomes.com.au";
  saved: boolean;
  checked: string;
};

export const LISTINGS: Listing[] = [
  { id: "l1", address: "14 Sample Street", suburb: "Marrickville", state: "NSW", postcode: "2204", type: "House", beds: 3, baths: 1, cars: 1, method: "Private Treaty", daysListed: 9, advertised: "Contact Agent", guide: 1850000, guideKind: "Exact figure", median: 1880000, fit: 82, change: -100000, site: "domain.com.au", saved: true, checked: "Today" },
  { id: "l2", address: "7/22 Example Road", suburb: "Newtown", state: "NSW", postcode: "2042", type: "Apartment", beds: 2, baths: 1, cars: 1, method: "Auction", daysListed: 21, advertised: "Auction", guide: 980000, guideHigh: 1050000, guideKind: "Range", median: 1020000, fit: 74, site: "realestate.com.au", saved: true, checked: "Today" },
  { id: "l3", address: "3 Sketch Lane", suburb: "Brunswick", state: "VIC", postcode: "3056", type: "Townhouse", beds: 3, baths: 2, cars: 2, method: "Private Treaty", daysListed: 4, advertised: "Contact Agent", guide: 1290000, guideKind: "Exact figure", median: 1310000, fit: 91, site: "domain.com.au", saved: false, checked: "Yesterday" },
  { id: "l4", address: "88 Placeholder Avenue", suburb: "Paddington", state: "QLD", postcode: "4064", type: "House", beds: 4, baths: 2, cars: 2, method: "Auction", daysListed: 33, advertised: "Auction", guide: 1650000, guideHigh: 1750000, guideKind: "Range", median: 1590000, fit: 63, change: -50000, site: "realestate.com.au", saved: false, checked: "2 days ago" },
  { id: "l5", address: "5 Mock Crescent", suburb: "Fremantle", state: "WA", postcode: "6160", type: "House", beds: 3, baths: 1, cars: 1, method: "Private Treaty", daysListed: 15, advertised: "Contact Agent", guide: 1120000, guideKind: "Exact figure", median: 1080000, fit: 69, site: "allhomes.com.au", saved: true, checked: "3 days ago" },
  { id: "l6", address: "12/9 Demo Parade", suburb: "Bondi", state: "NSW", postcode: "2026", type: "Apartment", beds: 1, baths: 1, cars: 0, method: "Private Treaty", daysListed: 2, advertised: "Contact Agent", guide: 840000, guideKind: "Exact figure", median: 905000, fit: 88, site: "domain.com.au", saved: false, checked: "Today" },
];

export const money = (n: number) => `$${n.toLocaleString("en-AU")}`;
export const short = (n: number) => (n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2).replace(/0$/, "")}m` : `$${Math.round(n / 1000)}k`);
export const vsMedian = (l: Listing) => {
  const mid = l.guideHigh ? (l.guide + l.guideHigh) / 2 : l.guide;
  return ((mid - l.median) / l.median) * 100;
};

export type Hour = { hour: string; usual: number; forecast: number };
export const HOURS: Hour[] = [
  { hour: "11am", usual: 200, forecast: 210 },
  { hour: "12pm", usual: 420, forecast: 520 },
  { hour: "1pm", usual: 480, forecast: 600 },
  { hour: "2pm", usual: 380, forecast: 500 },
  { hour: "3pm", usual: 300, forecast: 420 },
  { hour: "4pm", usual: 320, forecast: 450 },
  { hour: "5pm", usual: 420, forecast: 600 },
  { hour: "6pm", usual: 500, forecast: 700 },
  { hour: "7pm", usual: 480, forecast: 680 },
  { hour: "8pm", usual: 420, forecast: 600 },
  { hour: "9pm", usual: 380, forecast: 480 },
  { hour: "10pm", usual: 300, forecast: 360 },
];
export const dayTotals = (h: Hour[]) => ({
  usual: h.reduce((s, x) => s + x.usual, 0),
  forecast: h.reduce((s, x) => s + x.forecast, 0),
});

export type Day = { label: string; weather: string; temp: number; usual: number; forecast: number };
export const FORECAST_DAYS: Day[] = [
  { label: "Sat", weather: "Hot and sunny", temp: 33, usual: 4600, forecast: 6120 },
  { label: "Sun", weather: "Sunny", temp: 31, usual: 3900, forecast: 4880 },
  { label: "Mon", weather: "Partly cloudy", temp: 27, usual: 2100, forecast: 2150 },
  { label: "Tue", weather: "Showers", temp: 22, usual: 2000, forecast: 1640 },
  { label: "Wed", weather: "Rain", temp: 20, usual: 2300, forecast: 1810 },
  { label: "Thu", weather: "Cloudy", temp: 23, usual: 2700, forecast: 2610 },
  { label: "Fri", weather: "Warm, clear", temp: 29, usual: 4300, forecast: 5120 },
];

export const ROSTER = [
  { role: "Bar", change: 1, note: "add 1 person, 12pm to 11pm" },
  { role: "Floor", change: 1, note: "add 1 person, 5pm to 10pm" },
  { role: "Kitchen", change: 0, note: "no change" },
];

export type Reading = {
  id: string;
  name: string;
  decision: string;
  figure: string;
  unit: string;
  usual: number;
  now: number;
  source: string;
  limits: string;
  beats: string;
  status: "Live" | "Testing";
};
export const READINGS: Reading[] = [
  { id: "r1", name: "Weekly enquiries", decision: "How many people to put on the phones", figure: "64", unit: "enquiries this week", usual: 52, now: 64, source: "The company’s enquiry log, read on Monday at 6 am. The usual week is the median of the last 12.", limits: "One of those 12 weeks had a public holiday in it, so the usual week may read a little low.", beats: "Beat the four-week average on 9 of the last 12 weeks.", status: "Live" },
  { id: "r2", name: "Fresh stock order", decision: "How much to order on Thursday", figure: "410", unit: "units for the weekend", usual: 380, now: 410, source: "Point-of-sale exports, read on Thursday at 5 am, plus the 7-day forecast for the area.", limits: "A new supplier started three weeks ago, so there is little history on their lead time.", beats: "Beat the four-week average on 8 of the last 12 weeks.", status: "Live" },
  { id: "r3", name: "Quote requests", decision: "Whether to book the second crew", figure: "18", unit: "requests next week", usual: 21, now: 18, source: "The web form and phone log, read on Friday at 4 pm.", limits: "Only 7 weeks of phone history exist, so the reading is still on trial.", beats: "Has not yet beaten the rule of thumb. It stays off until it does.", status: "Testing" },
];

export type Law = { id: string; title: string; jurisdiction: string; register: string; kind: "Act" | "Regulation" | "Rule"; status: "In force" | "Repealed"; current: string; text: "Full text" | "Linked" };
export const LAWS: Law[] = [
  { id: "g1", title: "Competition and Consumer Act 2010", jurisdiction: "Commonwealth", register: "Federal Register of Legislation", kind: "Act", status: "In force", current: "11 Dec 2026", text: "Full text" },
  { id: "g2", title: "Privacy Act 1988", jurisdiction: "Commonwealth", register: "Federal Register of Legislation", kind: "Act", status: "In force", current: "11 Dec 2026", text: "Full text" },
  { id: "g3", title: "Fair Work Act 2009", jurisdiction: "Commonwealth", register: "Federal Register of Legislation", kind: "Act", status: "In force", current: "4 Dec 2026", text: "Full text" },
  { id: "g4", title: "Property and Stock Agents Act 2002", jurisdiction: "New South Wales", register: "NSW legislation", kind: "Act", status: "In force", current: "2025 copy", text: "Full text" },
  { id: "g5", title: "Work Health and Safety Regulation 2017", jurisdiction: "New South Wales", register: "NSW legislation", kind: "Regulation", status: "In force", current: "2025 copy", text: "Full text" },
  { id: "g6", title: "Residential Tenancies Act 1997", jurisdiction: "Victoria", register: "Victorian Legislation", kind: "Act", status: "In force", current: "Official copy", text: "Linked" },
  { id: "g7", title: "Property Law Act 1974", jurisdiction: "Queensland", register: "Queensland legislation", kind: "Act", status: "In force", current: "8 Dec 2026", text: "Full text" },
  { id: "g8", title: "Residential Tenancies Act 1987", jurisdiction: "Western Australia", register: "WA legislation", kind: "Act", status: "In force", current: "1 Dec 2026", text: "Full text" },
  { id: "g9", title: "Electronic Transactions Act 2000", jurisdiction: "Tasmania", register: "Tasmanian legislation", kind: "Act", status: "In force", current: "27 Nov 2026", text: "Full text" },
  { id: "g10", title: "Cheques Act 1986 (superseded version)", jurisdiction: "Commonwealth", register: "Federal Register of Legislation", kind: "Act", status: "Repealed", current: "Archived", text: "Full text" },
];

export const CHANGES = [
  { id: "c1", kind: "New version", title: "Privacy Act 1988", detail: "11 sections changed. New penalties for serious interference with privacy.", weight: 94 },
  { id: "c2", kind: "New law", title: "Scams Prevention Framework Rules 2026", detail: "A new set of rules under the Scams Prevention Framework Act.", weight: 81 },
  { id: "c3", kind: "New version", title: "Fair Work Act 2009", detail: "3 sections changed in Part 3-1.", weight: 67 },
  { id: "c4", kind: "Repeal", title: "Cheques Act 1986 (Cth) schedule 2", detail: "A transitional schedule was repealed.", weight: 22 },
];

export const ENQUIRIES = [
  { id: "e1", company: "Harbour Bakehouse", decision: "How many loaves to bake each day", date: "17 Dec", status: "New" },
  { id: "e2", company: "Northside Plumbing", decision: "How many apprentices to roster on call-outs", date: "15 Dec", status: "Replied" },
  { id: "e3", company: "Kestrel Physio", decision: "Which weeks to expect appointment gaps", date: "11 Dec", status: "Quoted" },
];

export const VENUES = [
  { id: "v1", name: "The Corner Hotel (sample)", suburb: "Marrickville NSW", kind: "Pub", trading: "11am to 11pm" },
  { id: "v2", name: "Little Ember Café (sample)", suburb: "Newtown NSW", kind: "Café", trading: "6am to 3pm" },
];

export const ALERTS = [
  { id: "a1", text: "14 Sample Street, Marrickville: the price guide dropped $100k.", when: "2 hours ago", tone: "down" },
  { id: "a2", text: "88 Placeholder Avenue, Paddington: still unsold after 33 days.", when: "Yesterday", tone: "info" },
  { id: "a3", text: "A new listing in Brunswick matches your shortlist filter.", when: "2 days ago", tone: "info" },
];

export type Plan = { name: string; who: string; price: string; per?: string; note: string; features: string[]; hot?: boolean };
export const PLANS: Plan[] = [
  { name: "Free", who: "For buyers", price: "$0", note: "50 price guide checks a month. Prices on search results don’t count.", features: ["Price guide on every listing", "Suburb median comparison", "Shortlist and alerts"] },
  { name: "Trueread Pro", who: "For buyers", price: "$9.99", per: "a month", note: "Unlimited price guide checks. Cancel any time.", features: ["Everything in Free", "Unlimited checks", "Price change history"], hot: true },
  { name: "Agent", who: "For agents", price: "$0", note: "Your own listings, the way buyers see them.", features: ["See your listing as buyers do", "Check your guide against the suburb"] },
  { name: "Agent Pro", who: "For agents", price: "$29.90", per: "a month", note: "Guide check, the price for the filter, CSV and unlimited alerts.", features: ["Everything in Agent", "CSV export", "Unlimited alerts"] },
];
