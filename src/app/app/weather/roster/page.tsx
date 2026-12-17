import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { RosterView } from "@/components/WeatherViews";

export const metadata: Metadata = { title: "Roster" };

export default function Page() {
  return (
    <>
      <PageHead title="Roster" lead="Who to add to the roster or take off, by role. You decide; the figures are behind each suggestion." />
      <RosterView />
    </>
  );
}
