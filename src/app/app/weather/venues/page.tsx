import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { VenuesView } from "@/components/WeatherViews";

export const metadata: Metadata = { title: "Venues" };

export default function Page() {
  return (
    <>
      <PageHead title="Venues" lead="The venues Trueread Weather reads. In private testing now." />
      <VenuesView />
    </>
  );
}
