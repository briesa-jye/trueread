import type { Metadata } from "next";
import { NotificationsView } from "@/components/proposal/AdminViews";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
  return <NotificationsView />;
}
