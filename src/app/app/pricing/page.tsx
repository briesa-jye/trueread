import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { PricingView } from "@/components/WorkViews";

export const metadata: Metadata = { title: "Pricing" };

export default function Page() {
  return (
    <>
      <PageHead title="Pricing" lead="Free to start. One price for more." />
      <Suspense><PricingView /></Suspense>
    </>
  );
}
