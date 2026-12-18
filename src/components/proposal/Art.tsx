"use client";

import { useId } from "react";
import type { ArtKind } from "@/lib/proposals/types";

const PAL: Record<string, string[]> = {
  house: ["#9ec5e8", "#e9f2fa", "#c9b8a3", "#7a5c48", "#5f8f4e"],
  street: ["#f2c6a0", "#fbe9d8", "#b9a99a", "#5d4a40", "#6b8f5a"],
  pool: ["#7fd0e6", "#e7f8fc", "#e3d6c3", "#8b6b52", "#4f9a63"],
  interior: ["#8d8277", "#cfc6bb", "#d9cdbd", "#4a3f36", "#b08c5e"],
  aerial: ["#7fb7d9", "#cfe6f2", "#c6d7a8", "#8a9a6a", "#4d7a53"],
  agent: ["#cfd5dc", "#eef0f3", "#2c3440", "#e3b89a", "#ffffff"],
};

/** A stylised photo stand-in, drawn in SVG. Replace it with a real photo from the editor. */
export function Photo({ art, src, className = "", initials }: { art: ArtKind; src?: string; className?: string; initials?: string }) {
  const id = useId().replace(/:/g, "");
  if (src) return <div className={`bg-cover bg-center ${className}`} style={{ backgroundImage: `url(${src})` }} role="img" aria-label="Photo" />;
  const [a, b, c, d, e] = PAL[art];
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        </defs>
        {art === "agent" ? (
          <>
            <rect width="400" height="300" fill={`url(#s${id})`} />
            <path d="M60 300c10-70 60-100 140-100s130 30 140 100z" fill={c} />
            <path d="M170 200l30 50 30-50z" fill="#fff" />
            <circle cx="200" cy="125" r="50" fill={d} />
            <path d="M150 115c5-45 95-45 100 0-20-22-80-22-100 0z" fill="#3b2f2a" />
            {initials && <text x="200" y="285" textAnchor="middle" fontSize="0" fill="#fff">{initials}</text>}
          </>
        ) : art === "interior" ? (
          <>
            <rect width="400" height="300" fill={a} />
            <rect y="210" width="400" height="90" fill={d} opacity=".55" />
            <rect x="250" y="40" width="110" height="130" rx="4" fill={b} /><path d="M305 40v130M250 105h110" stroke={a} strokeWidth="4" />
            <rect x="40" y="170" width="200" height="60" rx="14" fill={c} /><rect x="30" y="150" width="40" height="80" rx="12" fill={c} />
            <rect x="60" y="150" width="150" height="30" rx="10" fill={b} opacity=".7" />
            <rect x="290" y="190" width="60" height="40" rx="5" fill={e} />
            <circle cx="95" cy="80" r="26" fill={e} opacity=".55" />
          </>
        ) : art === "aerial" ? (
          <>
            <rect width="400" height="300" fill={a} />
            <path d="M0 210c80-30 160 10 260-20s100-30 140-10v120H0z" fill={c} />
            <path d="M0 250c120-30 200 5 400-25v75H0z" fill={e} opacity=".7" />
            {[[70, 190], [120, 200], [180, 185], [240, 195], [300, 175], [345, 190]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width="30" height="20" fill={d} opacity=".8" /><path d={`M${x - 3} ${y}l18-12 18 12z`} fill="#b5584a" opacity=".85" /></g>)}
            <path d="M0 150c60 10 140-20 400 10v-50H0z" fill={b} opacity=".6" />
          </>
        ) : (
          <>
            <rect width="400" height="300" fill={`url(#s${id})`} />
            <circle cx="330" cy="60" r="26" fill="#fff" opacity=".7" />
            <rect y="225" width="400" height="75" fill={e} />
            {art === "pool" && <rect x="215" y="245" width="150" height="40" rx="10" fill="#6ed0ea" stroke="#fff" strokeWidth="4" />}
            <rect x="60" y="120" width="190" height="115" fill={c} />
            <path d="M45 125L155 55l110 70z" fill={d} />
            <rect x="140" y="170" width="34" height="65" fill={d} opacity=".85" />
            <rect x="80" y="150" width="40" height="34" fill={b} /><rect x="195" y="150" width="40" height="34" fill={b} />
            <path d="M0 232h400" stroke="#0001" strokeWidth="2" />
            {art === "street" && <><circle cx="320" cy="170" r="42" fill={e} opacity=".95" /><rect x="316" y="195" width="8" height="40" fill={d} /></>}
            <rect x="285" y="215" width="70" height="18" rx="9" fill={e} opacity=".6" />
          </>
        )}
      </svg>
    </div>
  );
}

/** A stylised map of the property's area. */
export function MapArt({ label, suburb, className = "" }: { label: string; suburb: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-[#eef3ea] ${className}`} role="img" aria-label={`Map of ${suburb || "the area"}`}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <rect width="400" height="300" fill="#eef1e8" />
        <path d="M0 0h400v70c-60 40-120-10-180 20S60 120 0 90z" fill="#9fd6ea" />
        <path d="M-10 230c80-40 140 10 210-20s130-30 210-10" fill="none" stroke="#fff" strokeWidth="14" />
        <path d="M60 300c20-90 70-100 110-150S260 60 300 0" fill="none" stroke="#fff" strokeWidth="10" />
        <path d="M0 150h400M130 70v230M270 100v200" stroke="#fff" strokeWidth="6" />
        <path d="M0 150h400M130 70v230M270 100v200" stroke="#d9ddd0" strokeWidth="1" strokeDasharray="4 6" />
        <rect x="150" y="170" width="95" height="60" rx="8" fill="#cfe3c3" />
        <circle cx="330" cy="230" r="26" fill="#cfe3c3" />
        <g transform="translate(200 138)"><path d="M0 40C-24 14-24-14 0-22c24 8 24 36 0 62z" transform="translate(0 -18)" fill="#e0402f" /><circle cy="-30" r="8" fill="#fff" /></g>
        <text x="200" y="110" textAnchor="middle" fontSize="15" fontWeight="700" fill="#3e4a3a">{suburb}</text>
        <text x="68" y="250" fontSize="10" fill="#6b7a66" transform="rotate(-70 68 250)">Main Rd</text>
        <text x="300" y="145" fontSize="10" fill="#6b7a66">Station St</text>
      </svg>
      <span className="absolute bottom-2 left-3 text-[10px] text-black/45">{label} · illustrative map</span>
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
