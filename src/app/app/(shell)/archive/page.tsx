import type { Metadata } from "next";
import { ProposalsView } from "@/components/proposal/ProposalsView";

export const metadata: Metadata = { title: "Archive" };

export default function Page() {
  return <ProposalsView archived />;
}
