"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDownToLine, FileAudio, RotateCcw } from "lucide-react";
import { getTool } from "@/lib/tools";
import { formatBytes } from "@/lib/format";
import { applyFadeIn, applyFadeOut, audioBufferToWav, cutAudio, decodeAudioFile, formatTime, trimAudio } from "@/lib/audio-utils";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import UploadZone from "./components/UploadZone";
import EditorToolbar from "./components/EditorToolbar";
import Waveform, { type WaveSurferInstance } from "./Waveform";

interface RegionRange {
  start: number;
  end: number;
}

interface FileMeta {
  name: string;
  size: number;
}

export function AudioStudio() {
  const tool = getTool("audio-editor");

  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [fileMeta, setFileMeta] = useState<FileMeta | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [region, setRegion] = useState<RegionRange | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [fadeInDuration, setFadeInDuration] = useState(1);
  const [fadeOutDuration, setFadeOutDuration] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [editKey, setEditKey] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [decodeError, setDecodeError] = useState<string | null>(null);

  const wsRef = useRef<WaveSurferInstance | null>(null);
  const containerRef = useRef<HTMLDivElement>(null!);
  const undoRef = useRef<AudioBuffer[]>([]);
  const redoRef = useRef<AudioBuffer[]>([]);
  const currentBufferRef = useRef<AudioBuffer | null>(null);
  const blobUrlRef = useRef<string | null>(null);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
      if (wsRef.current) {
        wsRef.current.destroy();
      }
    };
  }, []);

  /** Revoke the current blob URL and remount the waveform for the new buffer. */
  const reloadWaveform = useCallback(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setEditKey((prev) => prev + 1);
  }, []);

  const saveToUndo = useCallback(() => {
    undoRef.current.push(currentBufferRef.current!);
    setCanUndo(true);
    redoRef.current = [];
    setCanRedo(false);
  }, []);

  const handleFileLoaded = useCallback(
    async (file: File) => {
      try {
        setDecodeError(null);
        setIsLoading(true);
        setIsReady(false);
        const buffer = await decodeAudioFile(file);
        setAudioBuffer(buffer);
        setFileMeta({ name: file.name, size: file.size });
        currentBufferRef.current = buffer;
        undoRef.current = [];
        redoRef.current = [];
        setCanUndo(false);
        setCanRedo(false);
        setDuration(buffer.duration);
        setCurrentTime(0);
        setRegion(null);
        reloadWaveform();
      } catch (error) {
        // Handled: the UI explains the failure; keep the console free of error-level noise.
        console.warn("Audio decode failed:", error);
        setDecodeError(`Couldn't decode "${file.name}". The file may be corrupted or in a format this browser can't play.`);
      } finally {
        setIsLoading(false);
      }
    },
    [reloadWaveform],
  );

  const handleRegionChange = useCallback((next: RegionRange | null) => {
    setRegion(next);
  }, []);

  const handleTimeUpdate = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  const handlePlayStateChange = useCallback((playing: boolean) => {
    setIsPlaying(playing);
  }, []);

  const handleReady = useCallback((ws: WaveSurferInstance) => {
    wsRef.current = ws;
    setIsReady(true);
  }, []);

  const handleUnmount = useCallback(() => {
    wsRef.current = null;
    setIsReady(false);
  }, []);

  const handleStop = useCallback(() => {
    if (wsRef.current && isReady) {
      wsRef.current.stop();
      wsRef.current.setTime(0);
      setCurrentTime(0);
      setIsPlaying(false);
    }
  }, [isReady]);

  const handlePlayPause = useCallback(() => {
    if (wsRef.current && isReady) {
      if (isPlaying) {
        wsRef.current.pause();
      } else {
        wsRef.current.play();
      }
    }
  }, [isPlaying, isReady]);

  /** Selection without a pointer drag: mark the current playhead as the start or end. */
  const setSelectionEdge = useCallback(
    (edge: "start" | "end") => {
      const ws = wsRef.current;
      if (!ws || !isReady) return;
      const total = ws.getDuration();
      const t = Math.min(Math.max(ws.getCurrentTime(), 0), total);
      const existing = ws.getRegions()[0];
      const minLen = Math.min(0.05, total / 2);
      let start: number;
      let end: number;
      if (edge === "start") {
        start = Math.min(t, total - minLen);
        end = existing ? Math.max(existing.end, start + minLen) : total;
      } else {
        end = Math.max(t, minLen);
        start = existing ? Math.min(existing.start, end - minLen) : 0;
      }
      if (existing) {
        existing.setOptions({ start, end });
      } else {
        ws.regions.addRegion({ start, end, color: "rgba(245, 185, 66, 0.18)", drag: true, resize: true });
      }
      setRegion({ start, end });
    },
    [isReady],
  );

  const seekBy = useCallback(
    (delta: number) => {
      const ws = wsRef.current;
      if (!ws || !isReady) return;
      const next = Math.min(Math.max(ws.getCurrentTime() + delta, 0), ws.getDuration());
      ws.setTime(next);
      setCurrentTime(next);
    },
    [isReady],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!audioBuffer || !isReady) return;
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "BUTTON") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch (e.code) {
        case "Space":
          e.preventDefault();
          handlePlayPause();
          break;
        case "ArrowLeft":
          e.preventDefault();
          seekBy(e.shiftKey ? -5 : -1);
          break;
        case "ArrowRight":
          e.preventDefault();
          seekBy(e.shiftKey ? 5 : 1);
          break;
        case "Home":
          e.preventDefault();
          wsRef.current?.setTime(0);
          setCurrentTime(0);
          break;
        case "KeyI":
          e.preventDefault();
          setSelectionEdge("start");
          break;
        case "KeyO":
          e.preventDefault();
          setSelectionEdge("end");
          break;
        default:
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [audioBuffer, isReady, handlePlayPause, seekBy, setSelectionEdge]);

  /** Apply an edit that produces a new buffer, then refresh the waveform. */
  const commit = useCallback(
    (next: AudioBuffer, opts: { clearRegion?: boolean; nextTime?: number } = {}) => {
      saveToUndo();
      currentBufferRef.current = next;
      setAudioBuffer(next);
      setDuration(next.duration);
      setIsPlaying(false);
      setIsReady(false);
      if (opts.clearRegion) {
        wsRef.current?.getRegions().forEach((r) => r.remove());
        setRegion(null);
      }
      if (opts.nextTime !== undefined) setCurrentTime(opts.nextTime);
      reloadWaveform();
    },
    [reloadWaveform, saveToUndo],
  );

  /** A selection must leave at least a few milliseconds of audio on either side of the edit. */
  const MIN_SAMPLES = 64;

  const handleTrim = useCallback(() => {
    if (!wsRef.current || !currentBufferRef.current || !isReady) return;
    const regions = wsRef.current.getRegions();
    if (regions.length === 0) return;
    const { start, end } = regions[0];
    const buffer = currentBufferRef.current;
    if (Math.floor((end - start) * buffer.sampleRate) < MIN_SAMPLES) {
      setDecodeError("That selection is too short to keep. Drag a wider region and try again.");
      return;
    }
    setDecodeError(null);
    commit(trimAudio(buffer, start, end), { clearRegion: true, nextTime: 0 });
  }, [commit, isReady]);

  const handleCut = useCallback(() => {
    if (!wsRef.current || !currentBufferRef.current || !isReady) return;
    const regions = wsRef.current.getRegions();
    if (regions.length === 0) return;
    const { start, end } = regions[0];
    const buffer = currentBufferRef.current;
    const remaining = buffer.length - (Math.floor(end * buffer.sampleRate) - Math.floor(start * buffer.sampleRate));
    if (remaining < MIN_SAMPLES) {
      setDecodeError("That selection covers the whole file — cutting it would leave nothing. Use Trim to keep a part instead.");
      return;
    }
    setDecodeError(null);
    const next = cutAudio(buffer, start, end);
    commit(next, { clearRegion: true, nextTime: Math.min(currentTime, next.duration) });
  }, [commit, currentTime, isReady]);

  const handleFadeIn = useCallback(() => {
    if (!currentBufferRef.current || !isReady) return;
    commit(applyFadeIn(currentBufferRef.current, fadeInDuration));
  }, [commit, fadeInDuration, isReady]);

  const handleFadeOut = useCallback(() => {
    if (!currentBufferRef.current || !isReady) return;
    commit(applyFadeOut(currentBufferRef.current, fadeOutDuration));
  }, [commit, fadeOutDuration, isReady]);

  const handleDownload = useCallback(() => {
    if (!currentBufferRef.current) return;

    const wavBlob = audioBufferToWav(currentBufferRef.current);
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement("a");
    a.href = url;
    const base = fileMeta?.name.replace(/\.[^.]+$/, "") || "audio-edit";
    a.download = `${base}-edit.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [fileMeta]);

  const handleUndo = useCallback(() => {
    if (undoRef.current.length > 0) {
      const previousBuffer = undoRef.current.pop()!;
      redoRef.current.push(currentBufferRef.current!);
      currentBufferRef.current = previousBuffer;
      setAudioBuffer(previousBuffer);
      setDuration(previousBuffer.duration);
      setCanUndo(undoRef.current.length > 0);
      setCanRedo(true);
      setIsPlaying(false);
      setIsReady(false);
      setRegion(null);
      reloadWaveform();
    }
  }, [reloadWaveform]);

  const handleRedo = useCallback(() => {
    if (redoRef.current.length > 0) {
      const nextBuffer = redoRef.current.pop()!;
      undoRef.current.push(currentBufferRef.current!);
      currentBufferRef.current = nextBuffer;
      setAudioBuffer(nextBuffer);
      setDuration(nextBuffer.duration);
      setCanRedo(redoRef.current.length > 0);
      setCanUndo(true);
      setIsPlaying(false);
      setIsReady(false);
      setRegion(null);
      reloadWaveform();
    }
  }, [reloadWaveform]);

  /** Back to the upload state. The Waveform unmount revokes the blob URL and destroys WaveSurfer. */
  const handleReset = useCallback(() => {
    try {
      wsRef.current?.stop();
    } catch {
      /* instance may already be gone */
    }
    setAudioBuffer(null);
    setFileMeta(null);
    currentBufferRef.current = null;
    undoRef.current = [];
    redoRef.current = [];
    setCanUndo(false);
    setCanRedo(false);
    setRegion(null);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setIsReady(false);
    setZoom(1);
    setDecodeError(null);
  }, []);

  const channels = audioBuffer ? (audioBuffer.numberOfChannels === 1 ? "Mono" : audioBuffer.numberOfChannels === 2 ? "Stereo" : `${audioBuffer.numberOfChannels} ch`) : "";

  return (
    <ToolShell tool={tool}>
      {decodeError ? (
        <Notice tone="error" className="mb-5">
          {decodeError}
        </Notice>
      ) : null}

      {audioBuffer ? (
        <div className="flex flex-col gap-4">
          {/* File bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-line-2 bg-surface px-4 py-3.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[color-mix(in_oklab,var(--hue)_16%,transparent)] text-[var(--hue)]">
                <FileAudio className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[0.95rem] font-medium text-ink">{fileMeta?.name ?? "Audio"}</p>
                <p className="mt-0.5 font-mono text-[0.72rem] text-ink-3">
                  {formatTime(duration)} · {(audioBuffer.sampleRate / 1000).toFixed(1)} kHz · {channels}
                  {fileMeta ? ` · ${formatBytes(fileMeta.size)}` : ""}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={handleReset} icon={<RotateCcw className="size-4" aria-hidden="true" />}>
                Replace file
              </Button>
              <Button variant="hue" size="sm" onClick={handleDownload} icon={<ArrowDownToLine className="size-4" aria-hidden="true" />}>
                Export WAV
              </Button>
            </div>
          </div>

          {/* Stage */}
          <div className="panel-elevated overflow-hidden">
            <div className="p-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.72rem] text-ink-3">
                <span aria-live="off">
                  <span className="text-ink tabular-nums">{formatTime(currentTime)}</span> / <span className="tabular-nums">{formatTime(duration)}</span>
                </span>
                {region ? (
                  <span className="chip chip-hue normal-case tracking-normal">
                    Selection {formatTime(region.start)} → {formatTime(region.end)} · {(region.end - region.start).toFixed(2)}s
                  </span>
                ) : (
                  <span className="text-ink-4">Drag across the waveform to select, or tap to place the playhead and use Set start / Set end</span>
                )}
              </div>

              <div className="studio-wave relative rounded-[var(--radius-md)] border border-line bg-bg/60">
                <div ref={containerRef} className="min-h-[150px] w-full select-none px-2 py-3 sm:min-h-[200px]">
                  <Waveform
                    key={editKey}
                    buffer={audioBuffer}
                    containerRef={containerRef}
                    zoom={zoom}
                    onReady={handleReady}
                    onUnmount={handleUnmount}
                    onPlayStateChange={handlePlayStateChange}
                    onTimeUpdate={handleTimeUpdate}
                    onRegionChange={handleRegionChange}
                    blobUrlRef={blobUrlRef}
                  />
                </div>
                {!isReady ? (
                  <div className="absolute inset-0 grid place-items-center rounded-[inherit] bg-bg/40 backdrop-blur-[2px]" role="status">
                    <span className="inline-flex items-center gap-2 text-sm text-ink-2">
                      <Spinner /> Rendering waveform…
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            <EditorToolbar
              isPlaying={isPlaying}
              isReady={isReady}
              currentTime={currentTime}
              duration={duration}
              hasRegion={!!region}
              canUndo={canUndo}
              canRedo={canRedo}
              fadeInDuration={fadeInDuration}
              fadeOutDuration={fadeOutDuration}
              zoom={zoom}
              onPlayPause={handlePlayPause}
              onStop={handleStop}
              onTrim={handleTrim}
              onCut={handleCut}
              onFadeIn={handleFadeIn}
              onFadeOut={handleFadeOut}
              onDownload={handleDownload}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onFadeInChange={setFadeInDuration}
              onFadeOutChange={setFadeOutDuration}
              onZoomChange={setZoom}
              onMarkStart={() => setSelectionEdge("start")}
              onMarkEnd={() => setSelectionEdge("end")}
            />
          </div>

          <p className="text-[0.8rem] text-ink-4">
            <kbd className="rounded-[4px] border border-line-2 px-1.5 py-0.5 text-[0.7rem] text-ink-2">Space</kbd> play/pause ·{" "}
            <kbd className="rounded-[4px] border border-line-2 px-1.5 py-0.5 text-[0.7rem] text-ink-2">←</kbd>{" "}
            <kbd className="rounded-[4px] border border-line-2 px-1.5 py-0.5 text-[0.7rem] text-ink-2">→</kbd> seek (Shift for 5s) ·{" "}
            <kbd className="rounded-[4px] border border-line-2 px-1.5 py-0.5 text-[0.7rem] text-ink-2">I</kbd> /{" "}
            <kbd className="rounded-[4px] border border-line-2 px-1.5 py-0.5 text-[0.7rem] text-ink-2">O</kbd> set selection start / end. Trim keeps the selection, Cut removes it, and every edit can be undone until you export.
          </p>
        </div>
      ) : (
        <UploadZone onFileLoaded={handleFileLoaded} onReject={setDecodeError} busy={isLoading} />
      )}
    </ToolShell>
  );
}
