"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon, Logo } from "./Icons";
import { setTheme, useTheme } from "./Theme";

const LINKS = [
  { href: "/proposals", label: "Proposals" },
  { href: "/property", label: "Property" },
  { href: "/weather", label: "Weather" },
  { href: "/custom", label: "Custom" },
  { href: "/law", label: "Law" },
  { href: "/guides", label: "Guides" },
];

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label={theme === "dark" ? "Switch to the light theme" : "Switch to the dark theme"}
      className={`flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-tint hover:text-ink ${className}`}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} className="h-[18px] w-[18px]" />
    </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="Trueread home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {LINKS.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  active ? "bg-accent/20 text-ink" : "text-ink-soft hover:bg-tint hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle className="max-md:hidden" />
          <Link href="/app" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-ink-soft hover:bg-tint hover:text-ink sm:block">
            Open Proposals
          </Link>
          <Link href="/property" className="hidden rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-[#0d0d0e] transition-transform hover:-translate-y-px sm:block">
            Add to Chrome
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-line bg-bg px-5 pb-6 pt-3 md:hidden">
          {[...LINKS, { href: "/app", label: "Open Proposals" }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-base font-semibold hover:bg-tint">
              {l.label}
            </Link>
          ))}
          <div className="mt-3 flex items-center justify-between rounded-xl bg-tint px-3 py-2">
            <span className="text-sm font-semibold text-ink-soft">Theme</span>
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
}
