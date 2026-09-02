"use client";

import { useEffect, useRef } from "react";
import WaveSurfer from "wavesurfer.js";
import RegionsPlugin, { type Region } from "wavesurfer.js/dist/plugins/regions.js";
import { audioBufferToWav } from "@/lib/audio-utils";

export type WaveSurferInstance = WaveSurfer & {
  regions: RegionsPlugin;
  getRegions: () => Region[];
};

interface WaveformProps {
  buffer: AudioBuffer;
  containerRef: React.RefObject<HTMLDivElement>;
  zoom: number;
  onReady: (ws: WaveSurferInstance) => void;
  onUnmount: () => void;
  onPlayStateChange: (playing: boolean) => void;
  onTimeUpdate: (time: number) => void;
  onRegionChange: (region: { start: number; end: number } | null) => void;
  blobUrlRef: React.MutableRefObject<string | null>;
}

const HUE = "245, 185, 66"; // --color-amber, the studio's personality colour

/**
 * Owns the WaveSurfer instance for one buffer. The parent remounts it (via
 * `key`) whenever the buffer changes, which keeps instance lifecycle simple.
 */
export default function Waveform({
  buffer,
  containerRef,
  zoom,
  onReady,
  onUnmount,
  onPlayStateChange,
  onTimeUpdate,
  onRegionChange,
  blobUrlRef,
}: WaveformProps) {
  const wsRef = useRef<WaveSurferInstance | null>(null);
  const isInternalReady = useRef(false);

  /**
   * Zoom is a multiplier of "fit to width": 1 shows the whole file, 8 shows an
   * eighth of it per screen. This keeps the control meaningful for short clips,
   * where a fixed pixels-per-second value would never exceed the container.
   */
  const applyZoom = (ws: WaveSurfer, factor: number) => {
    const width = containerRef.current?.clientWidth ?? 0;
    const duration = ws.getDuration();
    if (!width || !duration) return;
    ws.zoom((width / duration) * Math.max(1, factor));
  };

  // Handle zoom changes safely
  useEffect(() => {
    if (wsRef.current && isInternalReady.current) {
      try {
        applyZoom(wsRef.current, zoom);
      } catch {
        console.warn("Zoom failed: audio not ready");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom]);

  useEffect(() => {
    if (!containerRef.current) return;

    isInternalReady.current = false;

    // Destroy existing instance if present
    if (wsRef.current) {
      wsRef.current.destroy();
    }

    const regions = RegionsPlugin.create();
    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "rgba(244, 244, 242, 0.34)",
      progressColor: `rgb(${HUE})`,
      cursorColor: "#f4f4f2",
      cursorWidth: 1,
      height: window.innerWidth < 640 ? 150 : 200,
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      normalize: true,
      autoScroll: true,
      plugins: [regions],
    });

    // Ensure container handles horizontal scroll when zoomed
    containerRef.current.style.overflowX = "auto";
    containerRef.current.style.overflowY = "hidden";

    // Generate blob URL for this load
    const blobUrl = URL.createObjectURL(audioBufferToWav(buffer));
    blobUrlRef.current = blobUrl;

    ws.load(blobUrl).catch((err: unknown) => {
      if (err instanceof Error && err.name === "AbortError") return;
      console.error("WaveSurfer load error:", err);
    });

    regions.enableDragSelection({ color: `rgba(${HUE}, 0.12)` });

    regions.on("region-created", (region: Region) => {
      // Only one selection at a time
      regions.getRegions().forEach((r) => {
        if (r !== region) r.remove();
      });
      region.setOptions({ color: `rgba(${HUE}, 0.18)` });
      onRegionChange({ start: region.start, end: region.end });
    });

    regions.on("region-updated", (region: Region) => {
      onRegionChange({ start: region.start, end: region.end });
    });

    ws.on("timeupdate", (time: number) => onTimeUpdate(time));
    ws.on("play", () => onPlayStateChange(true));
    ws.on("pause", () => onPlayStateChange(false));
    ws.on("finish", () => onPlayStateChange(false));

    // Double-click to clear selection
    ws.on("dblclick", () => {
      regions.getRegions().forEach((r) => r.remove());
      onRegionChange(null);
    });

    const wsWithRegions = Object.assign(ws, {
      getRegions: () => regions.getRegions(),
      regions,
    }) as WaveSurferInstance;

    wsRef.current = wsWithRegions;

    ws.on("ready", () => {
      isInternalReady.current = true;
      if (zoom > 1) applyZoom(ws, zoom);
      onReady(wsWithRegions);
    });

    return () => {
      isInternalReady.current = false;
      const currentWs = wsRef.current;
      wsRef.current = null;

      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }

      if (currentWs) {
        currentWs.destroy();
      }
      onUnmount();
    };
    // `zoom` is intentionally excluded: it is applied by the effect above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buffer, onReady, onUnmount, onPlayStateChange, onTimeUpdate, onRegionChange, blobUrlRef, containerRef]);

  return null;
}
