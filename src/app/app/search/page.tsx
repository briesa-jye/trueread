import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { SearchView } from "@/components/SearchView";

export const metadata: Metadata = { title: "Price guide search" };

export default function Page() {
  return (
    <>
      <PageHead title="Price guide search" lead="Every price guide Trueread has recorded, by address, suburb, kind of home, bedrooms and price. Open a home to see how its guide has moved." />
      <Suspense><SearchView /></Suspense>
    </>
  );
}
