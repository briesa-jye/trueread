import type { CSSProperties } from "react";
import type { Brand, FontKey, Proposal, Section } from "./types";

export const FONTS: { key: FontKey; label: string; stack: string | undefined; sample: string }[] = [
  { key: "sans", label: "Modern sans", stack: undefined, sample: "Aa" },
  { key: "geometric", label: "Geometric", stack: "Futura, 'Century Gothic', 'Avenir Next', 'Trebuchet MS', Arial, sans-serif", sample: "Aa" },
  { key: "humanist", label: "Humanist", stack: "'Gill Sans', 'Gill Sans MT', Calibri, 'Trebuchet MS', sans-serif", sample: "Aa" },
  { key: "rounded", label: "Friendly", stack: "'Avenir Next Rounded', 'Arial Rounded MT Bold', Nunito, 'Trebuchet MS', sans-serif", sample: "Aa" },
  { key: "serif", label: "Georgia", stack: "Georgia, 'Times New Roman', serif", sample: "Aa" },
  { key: "classic", label: "Classic", stack: "'Palatino Linotype', Palatino, 'Book Antiqua', serif", sample: "Aa" },
  { key: "didone", label: "Fashion", stack: "'Bodoni 72', Didot, 'Bodoni MT', 'Playfair Display', Georgia, serif", sample: "Aa" },
  { key: "mono", label: "Technical", stack: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace", sample: "Aa" },
];
export const fontStack = (k?: FontKey) => FONTS.find((f) => f.key === (k ?? "sans"))?.stack;

export const PALETTES: { name: string; accent: string; dark: string; tint: string }[] = [
  { name: "Forest", accent: "#1f4d3a", dark: "#0f1f19", tint: "#f4f1ea" },
  { name: "Navy", accent: "#1e3a5f", dark: "#0d1b2a", tint: "#eef1f5" },
  { name: "Slate", accent: "#334155", dark: "#0f172a", tint: "#f1f3f5" },
  { name: "Bordeaux", accent: "#6b1d2a", dark: "#1c0e11", tint: "#f6efec" },
  { name: "Sand", accent: "#8a6a3b", dark: "#1b1712", tint: "#f6f1e7" },
  { name: "Stone", accent: "#44403c", dark: "#12100e", tint: "#f5f3ef" },
  { name: "Eucalyptus", accent: "#0f766e", dark: "#0f1f1e", tint: "#eef5f3" },
  { name: "Ink", accent: "#111827", dark: "#0b0b0c", tint: "#f4f4f5" },
];

export const SWATCHES = ["#ffffff", "#f4f1ea", "#0f1f19", "#1d2330", "#1f4d3a", "#1e3a5f", "#6b1d2a", "#8a6a3b", "#44403c", "#0f766e", "#c9b79c", "#e8e4dc"];

/** True when white text reads better on this colour. */
export function isDark(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.4;
}

export const THEME_DEFAULTS = { dark: "#0f1f19", tint: "#f4f1ea", radius: 6 };

/** CSS variables a proposal sets on its root. */
export function docVars(b: Brand): CSSProperties {
  return {
    "--pa": b.accent,
    "--pd": b.dark ?? THEME_DEFAULTS.dark,
    "--pt": b.tint ?? THEME_DEFAULTS.tint,
    "--pr": `${b.radius ?? THEME_DEFAULTS.radius}px`,
    "--fh": fontStack(b.head ?? b.font) ?? "inherit",
    fontFamily: fontStack(b.font),
  } as CSSProperties;
}

export const WIDTH = { narrow: "max-w-3xl", normal: "max-w-5xl", wide: "max-w-6xl", full: "max-w-none" } as const;

/** Resolve the look of a section: its colours and whether text should be light. */
export function sectionLook(s: Section, p: Proposal): { bg?: string; light: boolean } {
  if (s.bgColor) return { bg: s.bgColor, light: s.tone ? s.tone === "light" : isDark(s.bgColor) };
  const dark = p.brand.dark ?? THEME_DEFAULTS.dark;
  const base: { bg?: string; light: boolean } = s.bg === "dark" ? { bg: dark, light: true } : s.bg === "accent" ? { bg: p.brand.accent, light: isDark(p.brand.accent) } : s.bg === "image" ? { light: true } : s.bg === "tint" ? { bg: "var(--pt)", light: false } : { light: false };
  return { ...base, light: s.tone ? s.tone === "light" : base.light };
}
