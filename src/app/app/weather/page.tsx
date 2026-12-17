import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { Forecast } from "@/components/WeatherViews";

export const metadata: Metadata = { title: "Forecast" };

export default function Page() {
  return (
    <>
      <PageHead title="Forecast" lead="Each trading hour for the next days, against a usual day, for The Corner Hotel (sample)." />
      <Forecast />
    </>
  );
}
