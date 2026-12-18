export const SITE_URL = "https://trueread.com.au";
export const SITE_NAME = "Trueread";
export const EMAIL = "matt@trueread.com.au";
export const ABN = "97 671 329 567";
export const TAGLINE = "Intelligence to decide with";
export const DESCRIPTION =
  "Trueread reads the figures behind decisions that cost money, and shows where each one came from. Proposals, property, weather, custom and law intelligence from an independent Australian company.";
export const CHROME_URL = "https://chromewebstore.google.com/search/trueread";

export type Product = {
  slug: "proposals" | "property" | "weather" | "custom" | "law";
  name: string;
  status: string;
  line: string;
  body: string;
  href: string;
};

export const PRODUCTS: Product[] = [
  {
    slug: "proposals",
    name: "Proposals",
    status: "Free to try",
    line: "Proposals that win the listing.",
    body: "Build beautiful digital proposals, CMAs and brochures for real estate agents from templates. Send one link. See when it’s opened, accepted or when your client wants a call.",
    href: "/proposals",
  },
  {
    slug: "property",
    name: "Property Intelligence",
    status: "Free in the Chrome Web Store",
    line: "See the price guide behind “Contact Agent”.",
    body: "A free Chrome extension that shows the figure the agent entered on Domain and realestate.com.au, next to what the ad says, and where it came from.",
    href: "/property",
  },
  {
    slug: "weather",
    name: "Weather Intelligence",
    status: "In private testing",
    line: "Know tomorrow’s trade before you write the roster.",
    body: "Hour-by-hour sales forecasts for cafés, pubs, bars and ice-cream shops, with roster suggestions for who to add or take off.",
    href: "/weather",
  },
  {
    slug: "custom",
    name: "Custom Intelligence",
    status: "Taking enquiries",
    line: "Forecasts built from your own figures.",
    body: "A reading built from the records you already keep, tested on your own history, for a decision your company makes often.",
    href: "/custom",
  },
  {
    slug: "law",
    name: "Law Intelligence",
    status: "Free · in testing",
    line: "Australian law, on one shelf.",
    body: "The Acts, regulations and rules of the Commonwealth and every state and territory, split into sections so an AI can cite the exact one.",
    href: "/law",
  },
];

export const GUIDES = [
  {
    slug: "what-does-contact-agent-mean",
    title: "What “Contact Agent” hides, and how to see it",
    summary:
      "Agents enter a price guide so buyers searching by price can find a home, then hide it from the ad. Here is where it still lives.",
    minutes: 4,
  },
  {
    slug: "weather-and-hospitality-sales",
    title: "How weather moves a venue’s trade, hour by hour",
    summary:
      "A hot Saturday is not just busier. It is busier at particular hours. Why that matters when you write the roster.",
    minutes: 5,
  },
  {
    slug: "when-a-forecast-is-worth-having",
    title: "When a forecast is worth having: beating the rule of thumb",
    summary:
      "A reading has to beat the average of the last four weeks on your own history. If it doesn’t, it shouldn’t go live.",
    minutes: 4,
  },
  {
    slug: "connect-claude-to-australian-law",
    title: "Connect Claude or ChatGPT to Australian legislation",
    summary:
      "Paste one link and an AI reads only the section it needs, then cites it with its register and date.",
    minutes: 3,
  },
];
