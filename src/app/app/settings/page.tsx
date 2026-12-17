import type { Metadata } from "next";
import { PageHead } from "@/components/dash";
import { SettingsTabs } from "@/components/SettingsTabs";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <>
      <PageHead title="Settings" />
      <SettingsTabs />
    </>
  );
}
