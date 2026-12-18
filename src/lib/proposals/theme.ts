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
  { name: "Harbour", accent: "#2f6fed", dark: "#14171d", tint: "#f3f5f8" },
  { name: "Eucalyptus", accent: "#0f766e", dark: "#0f1f1e", tint: "#eef5f3" },
  { name: "Sunset", accent: "#c2410c", dark: "#241410", tint: "#fbf3ee" },
  { name: "Heritage", accent: "#7c2d12", dark: "#1c1917", tint: "#f6f2ec" },
  { name: "Plum", accent: "#7c3aed", dark: "#1a1325", tint: "#f5f1fb" },
  { name: "Rose", accent: "#be123c", dark: "#220f16", tint: "#fbf0f3" },
  { name: "Gold", accent: "#a16207", dark: "#17140d", tint: "#f8f4e8" },
  { name: "Mono", accent: "#111827", dark: "#0b0b0c", tint: "#f4f4f5" },
];

export const SWATCHES = ["#ffffff", "#f3f5f8", "#14171d", "#1d2330", "#2f6fed", "#0f766e", "#7c3aed", "#c2410c", "#be123c", "#a16207", "#15803d", "#f5e9d6"];

/** True when white text reads better on this colour. */
export function isDark(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.4;
}

export const THEME_DEFAULTS = { dark: "#14171d", tint: "#f3f5f8", radius: 12 };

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
