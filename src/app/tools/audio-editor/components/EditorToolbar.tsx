"use client";

import { ArrowLeftToLine, ArrowRightToLine, Crop, Pause, Play, Redo2, Scissors, SkipBack, Undo2, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

interface EditorToolbarProps {
  isPlaying: boolean;
  isReady: boolean;
  currentTime: number;
  duration: number;
  hasRegion: boolean;
  canUndo: boolean;
  canRedo: boolean;
  fadeInDuration: number;
  fadeOutDuration: number;
  zoom: number;
  onPlayPause: () => void;
  onStop: () => void;
  onTrim: () => void;
  onCut: () => void;
  onFadeIn: () => void;
  onFadeOut: () => void;
  onDownload: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onFadeInChange: (val: number) => void;
  onFadeOutChange: (val: number) => void;
  onZoomChange: (val: number) => void;
  /** Mark the current playhead as the selection start / end (touch + keyboard friendly). */
  onMarkStart: () => void;
  onMarkEnd: () => void;
}

function Sep() {
  return <span className="mx-1 hidden h-6 w-px bg-line-2 sm:block" aria-hidden="true" />;
}

function FadeControl({
  id,
  label,
  value,
  onChange,
  onApply,
  disabled,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  onApply: () => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-line px-2.5 py-1">
      <label htmlFor={id} className="whitespace-nowrap font-mono text-[0.7rem] uppercase tracking-wider text-ink-3">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={5}
        step={0.1}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="range w-20"
        disabled={disabled}
      />
      <span className="w-8 font-mono text-[0.72rem] tabular-nums text-ink-2">{value.toFixed(1)}s</span>
      <button type="button" onClick={onApply} disabled={disabled || value <= 0} className="ctl min-h-8 min-w-0 px-2.5 text-[0.72rem]">
        Apply
      </button>
    </div>
  );
}

/**
 * Transport + editing controls. Every action is disabled until the waveform
 * reports ready, and edits additionally require a selection.
 */
const EditorToolbar = ({
  isPlaying,
  isReady,
  hasRegion,
  canUndo,
  canRedo,
  fadeInDuration,
  fadeOutDuration,
  zoom,
  onPlayPause,
  onStop,
  onTrim,
  onCut,
  onFadeIn,
  onFadeOut,
  onUndo,
  onRedo,
  onFadeInChange,
  onFadeOutChange,
  onZoomChange,
  onMarkStart,
  onMarkEnd,
}: EditorToolbarProps) => {
  return (
    <div className={cn("flex flex-wrap items-center gap-2 border-t border-line bg-surface/70 px-4 py-3 sm:px-6", !isReady && "opacity-70")} aria-busy={!isReady}>
      <div role="group" aria-label="Transport" className="flex items-center gap-1.5">
        <button type="button" onClick={onStop} disabled={!isReady} className="ctl" aria-label="Stop and rewind">
          <SkipBack className="size-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={onPlayPause} disabled={!isReady} className="ctl ctl-hue min-w-[3.5rem]" aria-label={isPlaying ? "Pause" : "Play"}>
          {isPlaying ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
        </button>
      </div>

      <Sep />

      <div role="group" aria-label="History" className="flex items-center gap-1.5">
        <button type="button" onClick={onUndo} disabled={!canUndo || !isReady} className="ctl" aria-label="Undo">
          <Undo2 className="size-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={onRedo} disabled={!canRedo || !isReady} className="ctl" aria-label="Redo">
          <Redo2 className="size-4" aria-hidden="true" />
        </button>
      </div>

      <Sep />

      <div role="group" aria-label="Selection" className="flex items-center gap-1.5">
        <button type="button" onClick={onMarkStart} disabled={!isReady} className="ctl" title="Set selection start at the playhead (I)">
          <ArrowLeftToLine className="size-4" aria-hidden="true" />
          <span>Set start</span>
        </button>
        <button type="button" onClick={onMarkEnd} disabled={!isReady} className="ctl" title="Set selection end at the playhead (O)">
          <ArrowRightToLine className="size-4" aria-hidden="true" />
          <span>Set end</span>
        </button>
      </div>

      <Sep />

      <div role="group" aria-label="Edit selection" className="flex items-center gap-1.5">
        <button type="button" onClick={onTrim} disabled={!hasRegion || !isReady} className="ctl" title="Keep only the selection">
          <Crop className="size-4" aria-hidden="true" />
          <span>Trim</span>
        </button>
        <button type="button" onClick={onCut} disabled={!hasRegion || !isReady} className="ctl ctl-danger" title="Remove the selection">
          <Scissors className="size-4" aria-hidden="true" />
          <span>Cut</span>
        </button>
      </div>

      <Sep />

      <div role="group" aria-label="Fades" className="flex flex-wrap items-center gap-2">
        <FadeControl id="fade-in" label="Fade in" value={fadeInDuration} onChange={onFadeInChange} onApply={onFadeIn} disabled={!isReady} />
        <FadeControl id="fade-out" label="Fade out" value={fadeOutDuration} onChange={onFadeOutChange} onApply={onFadeOut} disabled={!isReady} />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ZoomIn className="size-3.5 text-ink-3" aria-hidden="true" />
        <label htmlFor="zoom" className="visually-hidden">
          Zoom
        </label>
        <input id="zoom" type="range" min={1} max={16} step={0.5} value={zoom} onChange={(e) => onZoomChange(parseFloat(e.target.value))} className="range w-24 sm:w-28" disabled={!isReady} aria-valuetext={`${zoom.toFixed(1)} times`} />
        <span className="w-10 font-mono text-[0.72rem] tabular-nums text-ink-3">{zoom.toFixed(1)}×</span>
      </div>
    </div>
  );
};

export default EditorToolbar;
