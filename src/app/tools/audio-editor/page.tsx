import type { Metadata } from "next";
import { getTool } from "@/lib/tools";
import { toolMetadata } from "@/lib/seo";
import { AudioStudio } from "./AudioStudio";

const tool = getTool("audio-editor");

export const metadata: Metadata = toolMetadata(tool);

export default function AudioEditorPage() {
  return <AudioStudio />;
}
