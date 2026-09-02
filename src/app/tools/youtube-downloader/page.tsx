import type { Metadata } from "next";
import { getTool } from "@/lib/tools";
import { toolMetadata } from "@/lib/seo";
import { YoutubeDownloader } from "./YoutubeDownloader";

const tool = getTool("youtube-downloader");

export const metadata: Metadata = toolMetadata(tool);

export default function YouTubeDownloaderPage() {
  return <YoutubeDownloader />;
}
