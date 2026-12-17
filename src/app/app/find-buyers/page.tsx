import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { FindBuyersView } from "@/components/WorkViews";

export const metadata: Metadata = { title: "Find buyers" };

export default function Page() {
  return (
    <>
      <PageHead title="Find buyers" lead="Pick one of your listings and see the buyers whose search it fits." />
      <Suspense><FindBuyersView /></Suspense>
    </>
  );
}
