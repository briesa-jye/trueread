import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { SavedSearchesView } from "@/components/WorkViews";

export const metadata: Metadata = { title: "Saved searches" };

export default function Page() {
  return (
    <>
      <PageHead title="Saved searches" lead="Searches you’ve saved, one click from their results." />
      <Suspense><SavedSearchesView /></Suspense>
    </>
  );
}
