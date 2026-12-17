import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JsonLd, orgLd } from "@/lib/jsonld";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-[#0d0d0e]">
        Skip to content
      </a>
      <JsonLd data={orgLd()} />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
