import type { ArtKind } from "./types";

/** Real photography (Unsplash licence), grouped by what it shows. Replace any of it with your own photo in the editor. */
const POOL: Record<ArtKind, string[]> = {
  house: ["1600585154340-be6161a56a0c", "1600566753190-17f0baa2a6c3", "1600047509807-ba8f99d2cdde", "1568605114967-8130f3a36994", "1570129477492-45c003edd2be", "1523217582562-09d0def993a6", "1580587771525-78b9dba3b914"],
  interior: ["1600607687939-ce8a6c25118c", "1600210492486-724fe5c67fb0", "1560448204-e02f11c3d0e2", "1502672260266-1c1ef2d93688", "1493809842364-78817add7ffb", "1554995207-c18c203602cb", "1507089947368-19c1da9775ae"],
  pool: ["1600596542815-ffad4c1539a9", "1512917774080-9991f1c4c750", "1564013799919-ab600027ffc6", "1613490493576-7fde63acd811", "1613977257363-707ba9348227", "1416331108676-a22ccb276e35"],
  street: ["1449844908441-8829872d2607", "1570129477492-45c003edd2be", "1568605114967-8130f3a36994", "1523217582562-09d0def993a6"],
  aerial: ["1477959858617-67f85cf4f1df", "1480714378408-67cf0d13bc1b"],
  agent: ["1560250097-0b93528c311a", "1580489944761-15a19d654956", "1573496359142-b8d87734a5a2", "1507003211169-0a1dd7228f2d"],
};
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
export const photoUrl = (art: ArtKind, seed = "", w = 1200) => {
  const pool = POOL[art] ?? POOL.house;
  return `https://images.unsplash.com/photo-${pool[hash(seed) % pool.length]}?auto=format&fit=crop&w=${w}&q=72${art === "agent" ? "&crop=faces" : ""}`;
};

