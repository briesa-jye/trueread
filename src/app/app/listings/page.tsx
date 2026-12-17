import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { ListingsView } from "@/components/WorkViews";

export const metadata: Metadata = { title: "Your listings" };

export default function Page() {
  return (
    <>
      <PageHead title="Your listings" lead="The homes you’re selling, seen the way buyers see them." />
      <Suspense><ListingsView /></Suspense>
    </>
  );
}
