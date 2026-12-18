import type { Metadata } from "next";
import { ClientOnly } from "@/components/ClientOnly";
import { PublicView } from "@/components/proposal/PublicView";

export const metadata: Metadata = { title: "Your proposal", robots: { index: false, follow: false } };

export default function Page() {
  return <ClientOnly><PublicView /></ClientOnly>;
}
