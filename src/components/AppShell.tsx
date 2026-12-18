"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, Mark, type IconName } from "./Icons";
import { setTheme, useTheme } from "./Theme";
import { useStored } from "@/lib/store";
import { useProposals, useSeen, useSettings } from "@/lib/proposals/store";

type NavItem = { href: string; label: string; icon: IconName };
export const NAV: NavItem[] = [
  { href: "/app", label: "Proposals", icon: "file" },
  { href: "/app/templates", label: "Templates", icon: "layers" },
  { href: "/app/sections", label: "Sections", icon: "grid" },
  { href: "/app/inventory", label: "Inventory", icon: "home" },
  { href: "/app/integrations", label: "Integrations", icon: "spark" },
  { href: "/app/team", label: "Team", icon: "users" },
];

function AccountMenu({ initials, name, email }: { initials: string; name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  const row = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-tint";
  return (
    <div ref={box} className="relative">
      <button type="button" aria-label="Account menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`flex h-10 w-10 items-center justify-center rounded-full bg-accent/25 text-sm font-bold hover:bg-accent/35 ${open ? "ring-2 ring-accent" : ""}`}>{initials}</button>
      {open && (
        <div role="menu" className="fixed inset-x-4 top-[4.25rem] z-50 overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[19rem]">
          <div className="flex items-center gap-3 border-b border-line px-5 py-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/25 text-sm font-bold">{initials}</span>
            <div className="min-w-0"><p className="truncate font-display text-base font-extrabold">{name}</p><p className="truncate text-xs text-ink-soft">{email}</p></div>
          </div>
          <div className="p-2" onClick={() => setOpen(false)}>
            <Link role="menuitem" href="/app/settings" className={row}><Icon name="settings" className="h-[18px] w-[18px]" /> Settings</Link>
            <Link role="menuitem" href="/app/archive" className={row}><Icon name="archive" className="h-[18px] w-[18px]" /> Archive</Link>
            <Link role="menuitem" href="/app/help" className={row}><Icon name="help" className="h-[18px] w-[18px]" /> Help</Link>
            <Link role="menuitem" href="/" className={row}><Icon name="external" className="h-[18px] w-[18px]" /> Back to trueread.com.au</Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setHidden] = useStored<boolean>("sidebar-hidden", false);
  const theme = useTheme();
  const [s] = useSettings();
  const { list } = useProposals();
  const [seen] = useSeen();
  const unseen = list.some((p) => p.activity.some((a) => a.kind !== "edit" && a.kind !== "share" && a.at > seen));

  const isActive = (href: string) => (href === "/app" ? pathname === href || pathname.startsWith("/app/archive") : pathname.startsWith(href));
  const current = NAV.filter((n) => isActive(n.href)).sort((a, b) => b.href.length - a.href.length)[0];
  const title = current?.label ?? (pathname.startsWith("/app/settings") ? "Settings" : pathname.startsWith("/app/help") ? "Help" : pathname.startsWith("/app/notifications") ? "Notifications" : "Trueread");
  const initials = s.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "T";

  const sidebar = (
    <div className="sidebar-swap flex h-full min-h-0 flex-col">
      <Link href="/app" className="flex h-16 shrink-0 items-center gap-3 px-5" onClick={() => setOpen(false)} aria-label="Trueread Proposals home">
        <Mark className="h-8 w-8" />
        <span className="leading-tight"><span className="block font-display text-lg font-extrabold tracking-tight">Trueread</span><span className="block text-[11px] text-ink-soft">Proposals</span></span>
      </Link>
      <div className="px-3 pt-2">
        <Link href="/app/notifications" onClick={() => setOpen(false)} aria-current={pathname.startsWith("/app/notifications") ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${pathname.startsWith("/app/notifications") ? "bg-accent/20" : "text-ink-soft hover:bg-tint hover:text-ink"}`}>
          <span className="relative"><Icon name="bell" className="h-[18px] w-[18px]" />{unseen && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-red-500" />}</span> Notifications
        </Link>
      </div>
      <nav aria-label="App" className="mt-3 min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-3 pb-3">
        {NAV.map((n) => {
          const active = n === current;
          return (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${active ? "bg-accent/20 text-ink" : "text-ink-soft hover:bg-tint hover:text-ink"}`}>
              <Icon name={n.icon} className="h-[18px] w-[18px]" />{n.label}
            </Link>
          );
        })}
      </nav>
      <div className="mx-3 shrink-0 space-y-1 border-t border-line pt-3">
        <Link href="/app/settings" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-ink-soft hover:bg-tint hover:text-ink"><span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: s.accent }}>{s.agency[0]}</span><span className="truncate">{s.agency}</span></Link>
        <div className="flex items-center gap-3 px-3 py-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/25 text-xs font-bold">{initials}</span><span className="min-w-0 leading-tight"><span className="block truncate text-sm font-semibold">{s.name}</span><span className="block truncate text-[11px] text-ink-soft">{s.email}</span></span></div>
      </div>
      <div className="m-3 flex shrink-0 items-center justify-between gap-2 max-lg:hidden">
        <Link href="/app/help" className="flex h-10 items-center gap-2 rounded-full bg-tint px-4 text-sm font-semibold text-ink-soft transition-colors hover:bg-accent/25 hover:text-ink"><Icon name="help" className="h-[18px] w-[18px]" /> Help</Link>
        <button type="button" onClick={() => setHidden(true)} aria-label="Collapse navigation" title="Collapse navigation" className="flex h-10 w-10 items-center justify-center rounded-full bg-tint text-ink-soft transition-colors hover:bg-accent/25 hover:text-ink">
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M9.5 5v14" /></svg>
        </button>
      </div>
    </div>
  );

  return (
    <div className={`app-shell min-h-screen bg-bg text-ink lg:grid lg:grid-rows-[minmax(0,1fr)] ${collapsed ? "lg:grid-cols-[minmax(0,1fr)]" : "lg:grid-cols-[16.5rem_minmax(0,1fr)]"}`}>
      <aside className={`sticky top-0 z-40 hidden h-dvh bg-bg ${collapsed ? "" : "lg:block"}`}>{sidebar}</aside>
      {collapsed && <button type="button" onClick={() => setHidden(false)} aria-label="Show the menu" title="Show the menu" className="fixed left-0 top-24 z-40 hidden h-14 w-5 items-center justify-center rounded-r-lg bg-accent text-[#0d0d0e] shadow-md transition-all hover:w-7 focus-visible:w-7 lg:flex"><Icon name="arrow" className="h-3.5 w-3.5" /></button>}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-overlay" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-bg shadow-2xl">{sidebar}</aside>
        </div>
      )}
      <div className="flex min-h-screen min-w-0 flex-col lg:h-dvh">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 bg-bg px-3 sm:h-16 sm:px-8">
          <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-tint lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Icon name="menu" className="h-6 w-6" /></button>
          <p className="min-w-0 truncate font-display text-lg font-extrabold tracking-tight">{title}</p>
          <span className="ml-auto flex items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink-soft hover:bg-tint hover:text-ink" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
              <Icon name={theme === "dark" ? "sun" : "moon"} className="h-[18px] w-[18px]" /><span className="max-sm:hidden">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            <AccountMenu initials={initials} name={s.name} email={s.email} />
          </span>
        </header>
        <div className="min-h-0 flex-1 lg:pb-3 lg:pr-3">
          <main id="main" className="app-content h-full overflow-y-auto bg-surface p-4 sm:p-8 lg:rounded-3xl lg:border lg:border-line"><div className="mx-auto max-w-6xl">{children}</div></main>
        </div>
      </div>
    </div>
  );
}
