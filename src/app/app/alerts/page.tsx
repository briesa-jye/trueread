import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { AlertsView } from "@/components/WorkViews";

export const metadata: Metadata = { title: "Alerts" };

export default function Page() {
  return (
    <>
      <PageHead title="Alerts" lead="Choose the suburbs Trueread watches and what it tells you about." />
      <Suspense><AlertsView /></Suspense>
    </>
  );
}
