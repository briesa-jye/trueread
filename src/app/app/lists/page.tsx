import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { ListsView } from "@/components/WorkViews";

export const metadata: Metadata = { title: "Lists" };

export default function Page() {
  return (
    <>
      <PageHead title="Lists" lead="Keep homes together: a shortlist, the ones to inspect, the ones to forget." />
      <Suspense><ListsView /></Suspense>
    </>
  );
}
