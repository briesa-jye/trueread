"use client";

import { useState } from "react";
import { EMAIL } from "@/lib/site";

const field = "mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-base focus:border-accent focus:ring-2 focus:ring-accent/30";

/** Opens the visitor's own email app with the enquiry filled in. Nothing is sent from this page. */
export function EnquiryForm() {
  const [sent, setSent] = useState(false);
  return (
    <form
      className="mt-8 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const body = `Name: ${f.get("name")}\nCompany: ${f.get("company") || "-"}\nEmail: ${f.get("email")}\n\nThe decision I want read:\n${f.get("decision")}`;
        window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Trueread Custom enquiry")}&body=${encodeURIComponent(body)}`;
        setSent(true);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold">Name<input required name="name" autoComplete="name" className={field} /></label>
        <label className="text-sm font-semibold">Company (optional)<input name="company" autoComplete="organization" className={field} /></label>
      </div>
      <label className="block text-sm font-semibold">Your enquiry, by email. We’ll reply to this address.
        <input required type="email" name="email" autoComplete="email" className={field} />
      </label>
      <label className="block text-sm font-semibold">The decision you want read
        <textarea required name="decision" rows={5} placeholder="For example: how many staff to roster each day, or how much stock to order." className={field} />
      </label>
      <button className="rounded-full bg-accent px-7 py-3 text-sm font-bold text-[#0d0d0e] hover:brightness-105">Write the email</button>
      {sent && <p role="status" className="text-sm text-ink-soft">Your email app should open with the enquiry ready to send. Or write to {EMAIL}.</p>}
    </form>
  );
}
