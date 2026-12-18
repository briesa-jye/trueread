import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { ClientOnly } from "@/components/ClientOnly";

export const metadata: Metadata = { title: { default: "Proposals", template: "%s · Trueread" }, robots: { index: false, follow: false } };

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return <ClientOnly><AppShell>{children}</AppShell></ClientOnly>;
}
