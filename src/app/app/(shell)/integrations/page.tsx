import type { Metadata } from "next";
import { IntegrationsView } from "@/components/proposal/AdminViews";

export const metadata: Metadata = { title: "Integrations" };

export default function Page() {
  return <IntegrationsView />;
}
