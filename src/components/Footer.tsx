import Link from "next/link";
import { Logo } from "./Icons";
import { ABN, EMAIL } from "@/lib/site";

const COLS = [
  { title: "Products", links: [["Proposals", "/proposals"], ["Property", "/property"], ["Weather", "/weather"], ["Custom", "/custom"], ["Law", "/law"]] },
  { title: "Company", links: [["About Trueread", "/about"], ["Guides", "/guides"], ["Dashboard", "/app"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];

export function Footer() {
  return (
    <footer className="band-night mt-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-ink-soft">The figure that matters, and where it came from.</p>
          <a href={`mailto:${EMAIL}`} className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">
            {EMAIL}
          </a>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <p className="eyebrow">{c.title}</p>
            <ul className="mt-4 space-y-2.5">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-ink-soft transition-colors hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-6 text-xs leading-relaxed text-ink-soft sm:px-8">
          <p>Trueread is independent and isn’t affiliated with Domain, realestate.com.au, any government or any weather or point-of-sale company.</p>
          <p className="mt-1">© 2026 Trueread · ABN {ABN} · Sydney, Australia</p>
        </div>
      </div>
    </footer>
  );
}
