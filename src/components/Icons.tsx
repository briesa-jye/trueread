const P = {
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4",
  bookmark: "M6 4h12v17l-6-4-6 4z",
  bell: "M6 17V11a6 6 0 1112 0v6l2 2H4zM10 21h4",
  cloud: "M7 18a4 4 0 010-8 5.5 5.5 0 0110.5 1.5A3.3 3.3 0 0117 18z",
  sun: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  users: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M17 4.5a3.5 3.5 0 010 6.5M18 14.8c2.4.6 4 2.3 4 5.2",
  store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a3 3 0 006 0 3 3 0 006 0 3 3 0 004 0M9 20v-5h6v5",
  chart: "M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8",
  spark: "M3 17l5-6 4 3 5-8 4 5",
  book: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13",
  scale: "M12 3v18M5 7h14M5 7l-3 7a3.5 3.5 0 006 0zM19 7l-3 7a3.5 3.5 0 006 0z",
  settings: "M12 9a3 3 0 100 6 3 3 0 000-6zM19 13a7 7 0 000-2l2-1.5-2-3.5-2.4.9a7 7 0 00-1.7-1L14.5 3h-5l-.4 2.9a7 7 0 00-1.7 1L5 6 3 9.500 5 11a7 7 0 000 2l-2 1.5 2 3.500 2.400-.9a7 7 0 001.700 1l.4 2.900h5l.4-2.900a7 7 0 001.700-1l2.400.9 2-3.500z",
  help: "M12 21a9 9 0 100-18 9 9 0 000 18zM9.500 9.500a2.500 2.500 0 114 2c-.8.6-1.500 1-1.500 2M12 17h.01",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  check: "M5 12.500l4.500 4.500L19 7.500",
  arrow: "M5 12h14M13 6l6 6-6 6",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  down: "M6 9l6 6 6-6",
  moon: "M20 14.500A8 8 0 019.500 4 8 8 0 1020 14.500z",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  pin: "M12 21s-7-6-7-11a7 7 0 1114 0c0 5-7 11-7 11zM12 7.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  sparkle: "M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8z",
  logout: "M10 4H4v16h6M16 8l4 4-4 4M20 12H9",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2 0-4-1-4-2.500S10 2 12 5c2-3 4-1.500 4 0S14 7 12 7z",
  tag: "M3 12V4h8l10 10-8 8zM7.500 8.500h.01",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M8.500 9.500h.01",
  undo: "M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3",
  redo: "M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z",
  share: "M12 4v12M7 9l5-5 5 5M5 14v6h14v-6",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.500l9 5 9-5",
  type: "M5 6V4h14v2M12 4v16M9 20h6",
  devices: "M3 5h13v10H3zM1 19h17M19 8h3v11h-3z",
  desktop: "M3 5h18v11H3zM8 21h8M12 16v5",
  phone: "M8 3h8v18H8zM11 18h2",
  archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  chevL: "M15 6l-6 6 6 6",
  link: "M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1",
  star: "M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z",
} as const;

export type IconName = keyof typeof P;

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={P[name]} />
    </svg>
  );
}

/** The Trueread mark: a bracketed reading line, in sodium. */
export function Mark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0D0D0E" />
      <path d="M9 9H7v14h2M23 9h2v14h-2" fill="none" stroke="#737578" strokeWidth="1.600" strokeLinecap="round" />
      <path d="M11 21l3.500-5 3 2.500L22 11" fill="none" stroke="#E3832E" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark />
      <span className="font-display text-xl font-extrabold tracking-tight">Trueread</span>
    </span>
  );
}
