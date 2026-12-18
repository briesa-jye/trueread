"use client";

import { createContext, useContext } from "react";
import type { ArtKind } from "@/lib/proposals/types";
import { photoUrl } from "@/lib/proposals/photos";

/** A photograph. Uses your own `src` when set, otherwise a stock photo of the chosen kind. `seed` keeps each picture stable. */
export function Photo({ art, src, className = "", seed = "", w }: { art: ArtKind; src?: string; className?: string; seed?: string; w?: number }) {
  const url = src ?? photoUrl(art, seed, w ?? (art === "agent" ? 700 : 1200));
  return <div className={`bg-[#e5e2dc] bg-cover bg-center ${className}`} style={{ backgroundImage: `url(${url})` }} role="img" aria-label="Photo" />;
}

/** "view" shows real maps to the client; "edit" shows them without catching clicks. Off in thumbnails. */
export const LiveMap = createContext<false | "view" | "edit">(false);

/** The map of the property's area: a quiet illustration, replaced by a real map where it is allowed to load. */
export function MapArt({ label, suburb, query, className = "" }: { label: string; suburb: string; query: string; className?: string }) {
  const live = useContext(LiveMap);
  return (
    <div className={`relative overflow-hidden rounded-[var(--pr)] bg-[#e9ece6] ${className}`} role="img" aria-label={`Map of ${suburb || "the area"}`}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <rect width="400" height="300" fill="#e9ece6" />
        <path d="M0 0h400v62c-60 34-120-8-180 16S60 108 0 80z" fill="#b9d3df" />
        <path d="M-10 232c80-40 140 10 210-20s130-30 210-10" fill="none" stroke="#fafaf7" strokeWidth="12" />
        <path d="M60 300c20-90 70-100 110-150S260 60 300 0" fill="none" stroke="#fafaf7" strokeWidth="9" />
        <path d="M0 150h400M130 70v230M270 100v200" stroke="#fafaf7" strokeWidth="5" />
        <rect x="150" y="170" width="95" height="60" rx="3" fill="#d3dec6" /><rect x="296" y="205" width="56" height="48" rx="3" fill="#d3dec6" />
        <g transform="translate(200 120)"><circle r="16" fill="#1d2330" opacity=".15" /><circle r="8" fill="#1d2330" /><circle r="3" fill="#fff" /></g>
        <text x="200" y="98" textAnchor="middle" fontSize="13" fontWeight="600" letterSpacing="1.5" fill="#4b5563">{suburb.toUpperCase()}</text>
      </svg>
      {live && (
        <iframe
          title={`Map of ${suburb}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full border-0 ${live === "edit" ? "pointer-events-none" : ""}`}
        />
      )}
      {!live && <span className="absolute bottom-2 left-3 text-[10px] text-black/45">{label}</span>}
    </div>
  );
}

/** Reads an image file and shrinks it, so proposals stay small enough to save and share. */
export function fileToDataUrl(file: File, max = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(r.error);
    r.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Not an image"));
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.8));
      };
      img.src = String(r.result);
    };
    r.readAsDataURL(file);
  });
}
