"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FEED, HOMES, fullAddress, money, specs } from "@/lib/homes";
import { useWatched } from "@/lib/app-state";
import { useStored } from "@/lib/store";
import { Icon, type IconName } from "./Icons";
import { input } from "./dash";
import { HomeSheet } from "./HomeSheet";
import type { Home } from "@/lib/homes";

const QUICK: { href: string; label: string; icon: IconName }[] = [
  { href: "/app/changes", label: "Guide changes", icon: "spark" },
  { href: "/app/changes?dir=down", label: "Price drops", icon: "down" },
  { href: "/app/listings", label: "Your listings", icon: "store" },
  { href: "/app/marketplace", label: "Buyer marketplace", icon: "file" },
  { href: "/app/alerts", label: "Alerts", icon: "bell" },
  { href: "/app/find-buyers", label: "Find buyers", icon: "users" },
  { href: "/app/invite", label: "Invite friends", icon: "gift" },
  { href: "/app/lists", label: "Lists", icon: "list" },
];

const STEPS = [
  { id: "home", text: "Look up your first home", href: "/app/search" },
  { id: "suburbs", text: "Choose the suburbs your alerts watch", href: "/app/alerts" },
  { id: "chrome", text: "Add Trueread to Chrome, to see price guides on Domain, realestate.com.au and Allhomes", href: "/property" },
  { id: "2fa", text: "Turn on two-step sign-in, to protect your account", href: "/app/settings" },
  { id: "invite", text: "Invite a friend, and you both get a week free", href: "/app/invite" },
];

const bold = (s: string) => s.split("**").map((p, i) => (i % 2 ? <b key={i} className="font-bold">{p}</b> : p));

function LiveFeed() {
  const [paused, setPaused] = useState(false);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setN((x) => x + 1), 4500);
    return () => clearInterval(t);
  }, [paused]);
  const rows = Array.from({ length: 6 }, (_, i) => FEED[(n + i) % FEED.length]);
  return (
    <section className="rounded-2xl border border-line bg-bg p-5" aria-label="Live on Trueread">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">Live on Trueread <span className={`h-2 w-2 rounded-full ${paused ? "bg-ink-soft" : "animate-pulse bg-green-500"}`} /></h2>
        <button type="button" onClick={() => setPaused((p) => !p)} className="text-xs font-semibold underline underline-offset-4 hover:text-accent">{paused ? "Resume" : "Pause"}</button>
      </div>
      <ul className="space-y-1" aria-live="off">
        {rows.map((f, i) => (
          <li key={`${n}-${i}`} className={`flex items-start gap-3 rounded-xl p-2.5 ${i === 0 && n > 0 ? "rise" : ""}`}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tint"><Icon name={f.kind === "agent" ? "users" : "home"} className="h-5 w-5 text-ink-soft" /></span>
            <div className="min-w-0 text-sm leading-snug"><p>{bold(f.text)}</p><p className="mt-0.5 text-xs text-ink-soft">{f.where} · {f.when}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeView() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [done, setDone] = useStored<string[]>("setup-done", ["home", "chrome"]);
  const [hidden, setHidden] = useStored<boolean>("setup-hidden", false);
  const [watched, setWatched] = useWatched();
  const [adding, setAdding] = useState(false);
  const [sub, setSub] = useState("");
  const [open, setOpen] = useState<Home | null>(null);

  const area = watched[0];
  const here = area ? HOMES.filter((h) => h.suburb.toLowerCase() === area.toLowerCase()) : [];
  const stat = (f: (h: Home) => boolean) => here.filter(f).length;
  const downs = stat((h) => h.history.some((e) => (e.pct ?? 0) < 0 && e.daysAgo <= 7));
  const ups = stat((h) => h.history.some((e) => (e.pct ?? 0) > 0 && e.daysAgo <= 7));
  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  const left = STEPS.length - STEPS.filter((s) => done.includes(s.id)).length;

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0">
        <div className="mx-auto max-w-2xl pt-4 text-center">
          <h1 className="rise font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Which home are you looking at?</h1>
          <form
            className="rise rise-2 relative mt-6"
            onSubmit={(e) => { e.preventDefault(); router.push(`/app/search?q=${encodeURIComponent(q.trim())}`); }}
          >
            <Icon name="search" className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft" />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Address, suburb or a listing link" placeholder="Address, suburb or a listing link" className="h-16 w-full rounded-full border border-line bg-bg pl-14 pr-20 text-base shadow-sm transition-shadow focus:border-accent focus:shadow-md focus:ring-2 focus:ring-accent/30" />
            <button aria-label="Search" className="absolute right-2.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-[#0d0d0e] transition-transform hover:scale-105">
              <Icon name="arrow" className="h-5 w-5 -rotate-90" />
            </button>
          </form>
        </div>

        <ul className="rise rise-3 mt-8 grid grid-cols-4 gap-x-2 gap-y-5 sm:grid-cols-8">
          {QUICK.map((a) => (
            <li key={a.label}>
              <Link href={a.href} className="group flex flex-col items-center gap-2 text-center text-xs font-semibold leading-tight">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-bg transition-all group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-accent/15"><Icon name={a.icon} className="h-5 w-5" /></span>
                {a.label}
              </Link>
            </li>
          ))}
        </ul>

        {!hidden && left > 0 && (
          <section className="mt-12">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold">Finish setting up <span className="ml-2 text-sm font-semibold text-ink-soft">{STEPS.length - left} of {STEPS.length}</span></h2>
              <button type="button" onClick={() => setHidden(true)} className="text-xs font-semibold underline underline-offset-4 hover:text-accent">Hide</button>
            </div>
            <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-tint"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${((STEPS.length - left) / STEPS.length) * 100}%` }} /></div>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
              {STEPS.map((s) => {
                const on = done.includes(s.id);
                return (
                  <li key={s.id} className="flex items-center gap-3 px-4 py-3.5">
                    <button type="button" role="checkbox" aria-checked={on} aria-label={`Mark done: ${s.text}`} onClick={() => toggle(s.id)} className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${on ? "border-accent bg-accent text-[#0d0d0e]" : "border-ink-soft hover:border-accent"}`}>
                      {on && <Icon name="check" className="h-3.5 w-3.5" />}
                    </button>
                    <Link href={s.href} className={`min-w-0 flex-1 text-sm ${on ? "text-ink-soft line-through decoration-line" : "font-semibold hover:text-accent"}`}>{s.text}</Link>
                    {!on && <Icon name="arrow" className="h-4 w-4 shrink-0 text-ink-soft" />}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold">{area ? `Homes in ${area}` : "Homes in your suburbs"}</h2>
            {area && <Link href={`/app/search?suburb=${encodeURIComponent(area)}`} className="text-xs font-semibold underline underline-offset-4 hover:text-accent">See all</Link>}
          </div>
          {here.length === 0 ? (
            <p className="mt-4 max-w-xl text-ink-soft">{area ? <>Trueread has no homes recorded in {area} yet. They arrive as members browse listings with the Trueread extension.</> : "Add a suburb to see its homes here."}</p>
          ) : (
            <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
              {here.slice(0, 4).map((h) => (
                <li key={h.id}><button type="button" onClick={() => setOpen(h)} className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left hover:bg-tint/60"><span className="min-w-0"><span className="block truncate font-bold">{fullAddress(h)}</span><span className="text-xs text-ink-soft">{specs(h) || h.advertised}</span></span><span className="font-display text-lg font-extrabold">{money(h.guide)}</span></button></li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold">{area ? `This week in ${area}` : "This week"}</h2>
            <Link href={area ? `/app/changes?suburb=${encodeURIComponent(area)}` : "/app/changes"} className="text-xs font-semibold underline underline-offset-4 hover:text-accent">See the changes</Link>
          </div>
          <dl className="mt-4 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-bg sm:grid-cols-4 [&>div]:p-5 [&>div+div]:border-l [&>div]:border-line max-sm:[&>div:nth-child(3)]:border-l-0 max-sm:[&>div:nth-child(n+3)]:border-t">
            {[[downs, "guides went down"], [ups, "guides went up"], [stat((h) => h.status === "For sale"), "new listings"], [stat((h) => h.status !== "For sale"), "sold or under offer"]].map(([n, l]) => (
              <div key={l as string}><dt className="order-2 text-sm text-ink-soft">{l}</dt><dd className="font-display text-3xl font-extrabold">{n}</dd></div>
            ))}
          </dl>
        </section>
      </div>

      <div className="space-y-6">
        <LiveFeed />
        <section className="rounded-2xl border border-line bg-bg p-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/20"><Icon name="pin" className="h-7 w-7 text-accent" /></span>
          <h2 className="mt-4 font-display text-lg font-extrabold">Track suburbs you care about</h2>
          <p className="mt-1 text-sm text-ink-soft">See new listings, guide changes and results as they happen.</p>
          {watched.length > 0 && (
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {watched.map((w) => (
                <li key={w} className="flex items-center gap-1 rounded-full bg-tint py-1 pl-3 pr-1 text-xs font-semibold">{w}<button type="button" aria-label={`Stop tracking ${w}`} onClick={() => setWatched((x) => x.filter((y) => y !== w))} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-line"><Icon name="close" className="h-3 w-3" /></button></li>
              ))}
            </ul>
          )}
          {adding ? (
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const s = sub.trim(); if (s && !watched.includes(s)) setWatched((x) => [...x, s]); setSub(""); setAdding(false); }}>
              <input autoFocus className={input} value={sub} onChange={(e) => setSub(e.target.value)} placeholder="Suburb" aria-label="Suburb" />
              <button className="h-11 rounded-xl bg-accent px-4 text-sm font-bold text-[#0d0d0e]">Add</button>
            </form>
          ) : (
            <button type="button" onClick={() => setAdding(true)} className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-line px-5 text-sm font-bold hover:bg-tint"><Icon name="plus" className="h-4 w-4" /> Add a suburb</button>
          )}
        </section>
      </div>
      {open && <HomeSheet home={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
