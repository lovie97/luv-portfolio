import type { Metadata } from "next";
import { getTool } from "@/lib/tools";
import { toolMetadata } from "@/lib/seo";
import { UrlShortener } from "./UrlShortener";

const tool = getTool("url-shortener");

export const metadata: Metadata = toolMetadata(tool);

export default function URLShortenerPage() {
  return <UrlShortener />;
}
