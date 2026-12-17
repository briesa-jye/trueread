import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { ReadingsView } from "@/components/CustomViews";

export const metadata: Metadata = { title: "Readings" };

export default function Page() {
  return (
    <>
      <PageHead title="Readings" lead="Each reading is set against a usual week, with where it came from and what it can’t tell you." />
      <ReadingsView />
    </>
  );
}
