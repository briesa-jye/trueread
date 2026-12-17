"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, Logo, type IconName } from "./Icons";
import { setTheme, useTheme } from "./Theme";
import { useStored } from "@/lib/store";

type NavItem = { href: string; label: string; icon: IconName };
export const NAV_GROUPS: { label?: string; items: NavItem[] }[] = [
  { items: [{ href: "/app", label: "Dashboard", icon: "grid" }] },
  {
    label: "Property",
    items: [
      { href: "/app/property", label: "Price guides", icon: "home" },
      { href: "/app/property/shortlist", label: "Shortlist", icon: "bookmark" },
      { href: "/app/property/alerts", label: "Alerts", icon: "bell" },
    ],
  },
  {
    label: "Weather",
    items: [
      { href: "/app/weather", label: "Forecast", icon: "sun" },
      { href: "/app/weather/roster", label: "Roster", icon: "users" },
      { href: "/app/weather/venues", label: "Venues", icon: "store" },
    ],
  },
  {
    label: "Custom",
    items: [
      { href: "/app/custom", label: "Readings", icon: "chart" },
      { href: "/app/custom/enquiries", label: "Enquiries", icon: "mail" },
    ],
  },
  {
    label: "Law",
    items: [
      { href: "/app/law", label: "The shelf", icon: "book" },
      { href: "/app/law/changes", label: "This week’s changes", icon: "scale" },
    ],
  },
];

function useHiddenSidebar() {
  const [hidden, set] = useStored<boolean>("sidebar-hidden", false);
  return [hidden, set] as const;
}

function AccountMenu({ onSettings }: { onSettings?: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  void onSettings;
  const row = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-tint";
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-10 w-10 items-center justify-center rounded-full bg-accent/25 text-xs font-bold hover:bg-accent/35 ${open ? "ring-2 ring-accent" : ""}`}
      >
        TR
      </button>
      {open && (
        <div role="menu" className="fixed inset-x-4 top-[4.25rem] z-50 overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[19rem]">
          <div className="flex items-center gap-3 border-b border-line px-5 py-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/25 text-sm font-bold">TR</span>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-extrabold">Trueread demo</p>
              <p className="truncate text-xs text-ink-soft">Sample account · stays on this device</p>
            </div>
          </div>
          <div className="p-2" onClick={() => setOpen(false)}>
            <Link role="menuitem" href="/app/settings" className={row}><Icon name="settings" className="h-[18px] w-[18px]" /> Settings</Link>
            <Link role="menuitem" href="/app/help" className={row}><Icon name="help" className="h-[18px] w-[18px]" /> Help</Link>
            <Link role="menuitem" href="/" className={row}><Icon name="external" className="h-[18px] w-[18px]" /> Back to trueread.com.au</Link>
          </div>
          <div className="border-t border-line p-2">
            <button type="button" role="menuitem" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className={`${row} w-full`}>
              <Icon name={theme === "dark" ? "sun" : "moon"} className="h-[18px] w-[18px]" />
              {theme === "dark" ? "Use the light theme" : "Use the dark theme"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setHidden] = useHiddenSidebar();

  const isActive = (href: string) => (href === "/app" ? pathname === href : pathname.startsWith(href));
  const current = NAV_GROUPS.flatMap((g) => g.items).filter((n) => isActive(n.href)).sort((a, b) => b.href.length - a.href.length)[0];
  const inSettings = pathname.startsWith("/app/settings");
  const inHelp = pathname.startsWith("/app/help");

  const sidebar = (
    <div className="sidebar-swap flex h-full min-h-0 flex-col">
      <Link href="/app" className="flex h-16 shrink-0 items-center px-5" onClick={() => setOpen(false)}>
        <Logo />
      </Link>
      <div className="mx-3 shrink-0 rounded-xl border border-line bg-surface px-3 py-2.5">
        <p className="truncate text-sm font-bold">Trueread demo</p>
        <p className="text-xs text-ink-soft">Demo workspace</p>
      </div>
      <nav aria-label="App" className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 pb-3">
        {NAV_GROUPS.map((g, gi) => (
          <div key={gi}>
            {g.label && <p className="px-3 pb-1.5 font-mono text-[11px] uppercase tracking-widest text-ink-soft">{g.label}</p>}
            <div className="space-y-0.5">
              {g.items.map((n) => {
                const active = n === current;
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${active ? "bg-accent/20 text-ink" : "text-ink-soft hover:bg-tint hover:text-ink"}`}
                  >
                    <Icon name={n.icon} className="h-[18px] w-[18px]" />
                    {n.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="m-3 flex shrink-0 items-center justify-between gap-2 max-lg:hidden">
        <Link href="/app/help" className="flex h-10 items-center gap-2 rounded-full bg-tint px-4 text-sm font-semibold text-ink-soft transition-colors hover:bg-accent/25 hover:text-ink">
          <Icon name="help" className="h-[18px] w-[18px]" /> Help
        </Link>
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Collapse navigation"
          title="Collapse navigation"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-tint text-ink-soft transition-colors hover:bg-accent/25 hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2.5" />
            <path d="M9.5 5v14" />
          </svg>
        </button>
      </div>
    </div>
  );

  return (
    <div className={`app-shell min-h-screen bg-bg text-ink lg:grid lg:grid-rows-[minmax(0,1fr)] ${collapsed ? "lg:grid-cols-[minmax(0,1fr)]" : "lg:grid-cols-[16rem_minmax(0,1fr)]"}`}>
      <aside className={`sticky top-0 z-40 hidden h-dvh bg-bg ${collapsed ? "" : "lg:block"}`}>{sidebar}</aside>

      {collapsed && (
        <button
          type="button"
          onClick={() => setHidden(false)}
          aria-label="Show the menu"
          title="Show the menu"
          className="fixed left-0 top-24 z-40 hidden h-14 w-5 items-center justify-center rounded-r-lg bg-accent text-[#0d0d0e] shadow-md transition-all hover:w-7 focus-visible:w-7 lg:flex"
        >
          <Icon name="arrow" className="h-3.5 w-3.5" />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-overlay" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-bg shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col lg:h-dvh">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 bg-bg px-3 sm:h-16 sm:gap-3 sm:px-8">
          <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-tint lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
            <Icon name="menu" className="h-6 w-6" />
          </button>
          <p className="font-display text-lg font-extrabold tracking-tight">{current?.label ?? (inSettings ? "Settings" : inHelp ? "Help" : "Trueread")}</p>
          <span className="ml-auto flex items-center gap-2 sm:gap-3">
            <span className="hidden rounded-full bg-tint px-3 py-1 text-[11px] font-semibold text-ink-soft sm:inline">Sample data</span>
            <Link href="/app/help" aria-label="Help" title="Help" className={`flex h-10 w-10 items-center justify-center rounded-full hover:bg-tint max-lg:hidden ${inHelp ? "bg-accent/20" : ""}`}>
              <Icon name="help" className="h-5 w-5" />
            </Link>
            <Link href="/app/settings" aria-label="Settings" title="Settings" className={`flex h-10 w-10 items-center justify-center rounded-full hover:bg-tint max-lg:hidden ${inSettings ? "bg-accent/20" : ""}`}>
              <Icon name="settings" className="h-5 w-5" />
            </Link>
            <AccountMenu />
          </span>
        </header>
        <div className="min-h-0 flex-1 lg:pr-3 lg:pb-3">
          <main id="main" className="app-content h-full overflow-y-auto bg-surface p-4 sm:p-8 lg:rounded-3xl lg:border lg:border-line">
            <div className="mx-auto max-w-5xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
