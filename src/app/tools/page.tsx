import type { Metadata } from "next";
import { ToolsRegistry } from "@/components/tools/ToolsRegistry";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Tools",
  description:
    "Luv Labs: free, privacy-first web tools built by Luv Patel — a typing trainer, URL shortener, YouTube downloader and browser-based audio editor.",
  path: "/tools",
});

export default function ToolsPage() {
  return <ToolsRegistry />;
}
