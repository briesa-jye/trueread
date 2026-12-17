"use client";

import { useStored } from "./store";

export type HomeList = { id: string; name: string; homes: string[] };
export type SavedSearch = { id: string; label: string; query: string };

export const useLists = () => useStored<HomeList[]>("lists", [{ id: "shortlist", name: "Shortlist", homes: ["h6", "h10"] }]);
export const useSavedSearches = () => useStored<SavedSearch[]>("saved-searches", [{ id: "s0", label: "Kiama · House · from $1m", query: "suburb=Kiama&kind=House&min=1000000" }]);
export const useWatched = () => useStored<string[]>("suburbs", ["Warilla"]);
