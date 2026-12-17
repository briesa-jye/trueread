import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { SellerLeadsView } from "@/components/WorkViews";

export const metadata: Metadata = { title: "Seller leads" };

export default function Page() {
  return (
    <>
      <PageHead title="Seller leads" lead="Sellers asking for an agent. Request an introduction." />
      <Suspense><SellerLeadsView /></Suspense>
    </>
  );
}
