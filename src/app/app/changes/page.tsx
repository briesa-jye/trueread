import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/dash";
import { ChangesView } from "@/components/ChangesView";

export const metadata: Metadata = { title: "Biggest price guide changes" };

export default function Page() {
  return (
    <>
      <PageHead title="Biggest price guide changes" lead="The homes whose price guide moved most, up and down, in a suburb or a group of suburbs." />
      <Suspense><ChangesView /></Suspense>
    </>
  );
}
