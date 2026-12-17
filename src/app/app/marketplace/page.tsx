import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { MarketplaceView } from "@/components/WorkViews";

export const metadata: Metadata = { title: "Buyer marketplace" };

export default function Page() {
  return (
    <>
      <PageHead title="Buyer marketplace" lead="Buyers list what they want. Find the ones your home suits, and contact them." />
      <Suspense><MarketplaceView /></Suspense>
    </>
  );
}
