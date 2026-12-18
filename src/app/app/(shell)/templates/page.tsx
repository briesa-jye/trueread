import type { Metadata } from "next";
import { TemplatesView } from "@/components/proposal/AdminViews";

export const metadata: Metadata = { title: "Templates" };

export default function Page() {
  return <TemplatesView />;
}
