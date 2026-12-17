"use client";

import { useState } from "react";
import { setTheme, useTheme } from "./Theme";
import { Card, Tabs, btnGhost, btnPrimary, input } from "./dash";
import { useStored } from "@/lib/store";
import { Pill } from "./ui";

type Tab = "profile" | "plan" | "appearance" | "data";

export function SettingsTabs() {
  const [tab, setTab] = useState<Tab>("profile");
  const [profile, setProfile] = useStored("profile", { name: "Trueread demo", email: "demo@example.com", company: "Sample Pty Ltd" });
  const [saved, setSaved] = useState(false);
  const theme = useTheme();
  return (
    <>
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[{ id: "profile", label: "Profile" }, { id: "plan", label: "Plan" }, { id: "appearance", label: "Appearance" }, { id: "data", label: "Your data" }]} />
      {tab === "profile" && (
        <form className="max-w-lg space-y-4" onSubmit={(e) => { e.preventDefault(); setSaved(true); setTimeout(() => setSaved(false), 1600); }}>
          {(["name", "email", "company"] as const).map((k) => (
            <label key={k} className="block text-sm font-semibold capitalize">{k}
              <input className={`${input} mt-2`} value={profile[k]} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} />
            </label>
          ))}
          <button className={btnPrimary}>{saved ? "Saved" : "Save changes"}</button>
        </form>
      )}
      {tab === "plan" && (
        <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
          <Card title="Your plan" action={<Pill tone="accent">Current</Pill>}>
            <p className="font-display text-3xl font-extrabold">Free</p>
            <p className="mt-2 text-sm text-ink-soft">50 price guide checks a month. You’ve used 14.</p>
            <div className="mt-4 h-2 rounded-full bg-tint"><div className="h-2 w-[28%] rounded-full bg-accent" /></div>
          </Card>
          <Card title="Trueread Pro">
            <p className="font-display text-3xl font-extrabold">$9.99 <span className="text-base font-semibold text-ink-soft">a month</span></p>
            <p className="mt-2 text-sm text-ink-soft">Unlimited price guide checks. Cancel any time.</p>
            <button className={`${btnGhost} mt-4`} disabled title="Billing isn’t switched on in the demo">Billing opens at launch</button>
          </Card>
        </div>
      )}
      {tab === "appearance" && (
        <div className="grid max-w-lg grid-cols-2 gap-4">
          {(["light", "dark"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)} className={`rounded-2xl border p-4 text-left ${theme === t ? "border-accent ring-2 ring-accent/30" : "border-line"}`}>
              <span className={`block h-20 rounded-xl border ${t === "dark" ? "border-[#333] bg-[#1f1e1d]" : "border-[#ddd] bg-[#fbfaf8]"}`}>
                <span className="m-3 block h-2 w-10 rounded-full bg-[#E3832E]" />
              </span>
              <span className="mt-3 block text-sm font-bold capitalize">{t}</span>
            </button>
          ))}
        </div>
      )}
      {tab === "data" && (
        <Card className="max-w-lg" title="Stored on this device only">
          <p className="text-sm text-ink-soft">Your shortlist, venues, enquiries and settings live in this browser. Clearing them puts the demo back as it was.</p>
          <button
            className={`${btnGhost} mt-4`}
            onClick={() => {
              Object.keys(localStorage).filter((k) => k.startsWith("trueread:")).forEach((k) => localStorage.removeItem(k));
              location.reload();
            }}
          >
            Reset the demo
          </button>
        </Card>
      )}
    </>
  );
}
