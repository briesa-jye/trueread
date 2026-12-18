import type { Metadata } from "next";
import { InventoryView } from "@/components/proposal/AdminViews";

export const metadata: Metadata = { title: "Inventory" };

export default function Page() {
  return <InventoryView />;
}
