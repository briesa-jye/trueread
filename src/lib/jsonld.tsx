import { ABN, DESCRIPTION, EMAIL, PRODUCTS, SITE_URL } from "./site";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function orgLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Trueread",
        url: SITE_URL,
        description: DESCRIPTION,
        email: EMAIL,
        taxID: ABN,
        address: { "@type": "PostalAddress", addressLocality: "Sydney", addressRegion: "NSW", addressCountry: "AU" },
        areaServed: { "@type": "Country", name: "Australia" },
        brand: PRODUCTS.map((p) => ({ "@type": "Brand", name: `Trueread ${p.name}`, url: `${SITE_URL}${p.href}` })),
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Trueread", inLanguage: "en-AU", publisher: { "@id": `${SITE_URL}/#organization` } },
    ],
  };
}
