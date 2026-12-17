import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { Listings } from "@/components/Listings";

export const metadata: Metadata = { title: "Shortlist" };

export default function Page() {
  return (
    <>
      <PageHead title="Shortlist" lead="The homes you saved, with their price guides side by side." />
      <Listings onlySaved />
    </>
  );
}
