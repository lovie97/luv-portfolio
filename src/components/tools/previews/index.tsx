import type { Tool } from "@/lib/tools";
import { AudioPreview } from "./AudioPreview";
import { DownloaderPreview } from "./DownloaderPreview";
import { ShortenerPreview } from "./ShortenerPreview";
import { TypewriterPreview } from "./TypewriterPreview";

const previews: Record<string, (p: { className?: string }) => React.ReactElement> = {
  typewriter: TypewriterPreview,
  "url-shortener": ShortenerPreview,
  "youtube-downloader": DownloaderPreview,
  "audio-editor": AudioPreview,
};

/** Renders the micro-preview for a tool, scoped to its hue. */
export function ToolPreview({ tool, className }: { tool: Tool; className?: string }) {
  const Preview = previews[tool.id];
  if (!Preview) return null;
  return (
    <div data-hue={tool.hue} className={className} style={{ containerType: "inline-size" }}>
      <Preview className="h-full w-full" />
    </div>
  );
}
