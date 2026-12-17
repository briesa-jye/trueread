import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { EnquiriesView } from "@/components/CustomViews";

export const metadata: Metadata = { title: "Enquiries" };

export default function Page() {
  return (
    <>
      <PageHead title="Enquiries" lead="Decisions you’ve asked Trueread to read." />
      <EnquiriesView />
    </>
  );
}
