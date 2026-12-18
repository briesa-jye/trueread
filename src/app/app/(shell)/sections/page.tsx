import type { Metadata } from "next";
import { SectionsView } from "@/components/proposal/AdminViews";

export const metadata: Metadata = { title: "Sections" };

export default function Page() {
  return <SectionsView />;
}
