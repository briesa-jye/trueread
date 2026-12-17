"use client";

import { useState } from "react";
import { useStored } from "@/lib/store";
import { Icon } from "./Icons";
import { btnGhost } from "./dash";

const LINK = "https://trueread.com.au/app/?invite=HZJ6AUZ7";
const DEFAULT_MSG = "Trueread shows the price guide behind homes that only say “Contact agent” or “Auction”, so you can see what fits your budget before you inspect. Sign up with my link and we both get a week free:";

function Medal({ tone, className = "h-24 w-24" }: { tone: "gold" | "silver" | "bronze"; className?: string }) {
  const c = { gold: ["#F4D26B", "#C9961F", "#8a6a12"], silver: ["#F1F2F4", "#A9AEB5", "#6f747b"], bronze: ["#E8A06B", "#B8683A", "#7a3f1d"] }[tone];
  const id = `m-${tone}`;
  return (
    <svg viewBox="0 0 96 110" className={className} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient></defs>
      <path d="M26 2h16l10 34H36z" fill="#E3832E" /><path d="M54 2h16L58 36H44z" fill="#737578" />
      <circle cx="48" cy="70" r="36" fill={`url(#${id})`} stroke={c[2]} strokeWidth="2" />
      <circle cx="48" cy="70" r="27" fill="none" stroke={c[2]} strokeOpacity=".45" strokeWidth="2" />
      <path d="M36 74l8-10 6 5 10-14" fill="none" stroke={c[2]} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InviteView() {
  const [msg, setMsg] = useStored("invite-msg", DEFAULT_MSG);
  const [feed, setFeed] = useStored<boolean>("invite-feed", false);
  const [copied, setCopied] = useState("");
  const copy = async (what: string, text: string) => {
    try { await navigator.clipboard.writeText(text); } catch { /* the link stays selectable */ }
    setCopied(what);
    setTimeout(() => setCopied(""), 1600);
  };
  const full = `${msg} ${LINK}`;
  const share = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(full)}` },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent("A week of Trueread Pro, free")}&body=${encodeURIComponent(full)}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(LINK)}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(LINK)}` },
  ];
  const tiers = [
    { tone: "bronze" as const, name: "Bronze", reward: "2 weeks extra free", goal: 10 },
    { tone: "silver" as const, name: "Silver", reward: "1 month extra free", goal: 25 },
    { tone: "gold" as const, name: "Gold", reward: "6 months extra free", goal: 50 },
  ];
  const friends = 0;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Invite a friend. You both get a week free.</h1>
          <p className="mt-3 max-w-md text-ink-soft">They get a week of Pro when they sign up with your link. You get a week of Agent Pro once they’ve looked up 3 homes.</p>
        </div>
        <Medal tone="gold" className="hidden h-32 w-32 shrink-0 sm:block" />
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-bg p-5 sm:p-6">
        <label className="block text-xs font-semibold text-ink-soft" htmlFor="msg">Your message (change it if you like)</label>
        <textarea id="msg" rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} className="mt-2 w-full resize-y rounded-xl border border-line bg-surface p-4 text-base focus:border-accent focus:ring-2 focus:ring-accent/30" />
        <div className="mt-3 flex items-center gap-2 rounded-full border border-line bg-surface p-1.5 pl-5">
          <code className="min-w-0 flex-1 truncate font-mono text-sm">{LINK}</code>
          <button type="button" onClick={() => copy("link", LINK)} className="flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-[#0d0d0e]"><Icon name={copied === "link" ? "check" : "file"} className="h-4 w-4" />{copied === "link" ? "Copied" : "Copy link"}</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => copy("both", full)} className={btnGhost}>{copied === "both" ? "Copied" : "Copy message and link"}</button>
          {share.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={btnGhost}>{s.label}</a>)}
          <button type="button" onClick={async () => { if (navigator.share) { try { await navigator.share({ text: msg, url: LINK }); } catch { /* cancelled */ } } else copy("both", full); }} className={btnGhost}>More</button>
        </div>
      </div>

      <h2 className="mt-12 font-display text-xl font-extrabold">Keep going and get more</h2>
      <p className="mt-1 text-ink-soft">These are on top of a week for every friend.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {tiers.map((t) => (
          <div key={t.name} className="rounded-2xl border border-line bg-bg p-5 text-center transition-transform hover:-translate-y-0.5">
            <Medal tone={t.tone} className="mx-auto h-24 w-24" />
            <p className="mt-3 font-display text-lg font-extrabold">{t.name}</p>
            <p className="text-sm text-ink-soft">{t.reward}</p>
            <div className="mt-4 h-1.5 rounded-full bg-tint"><div className="h-1.5 rounded-full bg-accent" style={{ width: `${(friends / t.goal) * 100}%` }} /></div>
            <p className="mt-2 text-xs text-ink-soft">{friends} of {t.goal} friends. {t.goal - friends} to go.</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-soft">Want your first name in the Live feed when a friend joins?{" "}
        <button type="button" role="switch" aria-checked={feed} onClick={() => setFeed(!feed)} className="font-semibold text-ink underline underline-offset-4 hover:text-accent">{feed ? "Turn it off" : "Turn it on"}</button>.
      </p>
    </div>
  );
}
