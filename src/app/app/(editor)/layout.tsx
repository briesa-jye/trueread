import type { Metadata } from "next";

import { ClientOnly } from "@/components/ClientOnly";

export const metadata: Metadata = { title: "Editor · Trueread", robots: { index: false, follow: false } };

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <div className="bg-white"><ClientOnly>{children}</ClientOnly></div>;
}
