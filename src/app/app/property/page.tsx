import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { Listings } from "@/components/Listings";

export const metadata: Metadata = { title: "Price guides" };

export default function Page() {
  return (
    <>
      <PageHead title="Price guides" lead="The figure the agent entered, next to what the ad says. Pick a listing to see where each figure came from." />
      <Listings />
    </>
  );
}
