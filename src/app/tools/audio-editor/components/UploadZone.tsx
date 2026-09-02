"use client";

import { useCallback, useState } from "react";
import { FileAudio, Upload } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFileLoaded: (file: File) => void;
  onReject?: (message: string) => void;
  busy?: boolean;
}

const FORMATS = ["WAV", "MP3", "OGG", "FLAC", "M4A"];
const EXT = /\.(wav|mp3|ogg|oga|flac|m4a|aac|aiff?|weba|webm|opus)$/i;

function isAudio(file: File) {
  return file.type.startsWith("audio/") || EXT.test(file.name);
}

const UploadZone = ({ onFileLoaded, onReject, busy }: UploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const accept = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!isAudio(file)) {
        onReject?.(`"${file.name}" isn't an audio file. Try ${FORMATS.join(", ")}.`);
        return;
      }
      onFileLoaded(file);
    },
    [onFileLoaded, onReject],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      accept(e.dataTransfer.files[0]);
    },
    [accept],
  );

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-xl)] border-2 border-dashed transition-[border-color,background-color] duration-200",
        isDragging
          ? "border-[var(--hue)] bg-[color-mix(in_oklab,var(--hue)_8%,var(--color-surface))]"
          : "border-line-2 bg-surface hover:border-line-3",
      )}
      onDragEnter={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 lattice opacity-30 mask-fade-y" />

      <label
        htmlFor="audio-file"
        className="relative flex min-h-[22rem] cursor-pointer flex-col items-center justify-center gap-6 p-8 text-center has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-4 has-[:focus-visible]:outline-[var(--hue)] sm:min-h-[26rem]"
      >
        <span
          className={cn(
            "grid size-20 place-items-center rounded-full border border-line-2 bg-bg text-[var(--hue)] transition-transform duration-300 ease-out-expo",
            isDragging && "scale-110",
          )}
        >
          <span className="absolute size-20 rounded-full border border-[var(--hue)] opacity-0 [animation:glyph-ping_2.4s_var(--ease-out-quart)_infinite] motion-reduce:hidden" aria-hidden="true" />
          {isDragging ? <FileAudio className="size-7" aria-hidden="true" /> : <Upload className="size-7" aria-hidden="true" />}
        </span>

        <span className="flex flex-col items-center gap-2">
          <span className="text-h3 text-ink">{isDragging ? "Drop it here" : "Drop an audio file here"}</span>
          <span className="text-[0.95rem] text-ink-3">or choose one from your device</span>
        </span>

        <span className="btn btn-hue btn-lg">Choose file</span>

        <input
          id="audio-file"
          type="file"
          accept="audio/*"
          className="visually-hidden"
          onChange={(e) => {
            accept(e.target.files?.[0]);
            e.target.value = "";
          }}
          disabled={busy}
        />

        <ul className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Supported formats">
          {FORMATS.map((f) => (
            <li key={f} className="chip">
              {f}
            </li>
          ))}
        </ul>
      </label>

      <p className="relative border-t border-line px-6 py-3.5 text-center text-[0.8rem] text-ink-4">
        Nothing leaves your device — decoding and every edit happen right here in this tab.
      </p>

      {busy ? (
        <div className="absolute inset-0 grid place-items-center bg-bg/70 backdrop-blur-sm" role="status">
          <span className="inline-flex items-center gap-2.5 text-sm text-ink">
            <Spinner /> Decoding audio…
          </span>
        </div>
      ) : null}
    </div>
  );
};

export default UploadZone;
