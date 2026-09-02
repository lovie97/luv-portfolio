import { test, before } from "node:test";
import assert from "node:assert";

/**
 * The audio utilities run on Web Audio buffers. We stand in a minimal
 * OfflineAudioContext/AudioBuffer so the pure sample math can be verified.
 */
class FakeBuffer {
  numberOfChannels: number;
  length: number;
  sampleRate: number;
  private data: Float32Array[];
  constructor(channels: number, length: number, sampleRate: number) {
    this.numberOfChannels = channels;
    this.length = length;
    this.sampleRate = sampleRate;
    this.data = Array.from({ length: channels }, () => new Float32Array(length));
  }
  get duration() {
    return this.length / this.sampleRate;
  }
  getChannelData(ch: number) {
    return this.data[ch];
  }
}

class FakeOfflineAudioContext {
  createBuffer(channels: number, length: number, sampleRate: number) {
    return new FakeBuffer(channels, length, sampleRate);
  }
}

let utils: typeof import("../lib/audio-utils");

before(async () => {
  (globalThis as unknown as { OfflineAudioContext: unknown }).OfflineAudioContext = FakeOfflineAudioContext;
  utils = await import("../lib/audio-utils");
});

function ramp(length: number, channels = 1, sampleRate = 100) {
  const b = new FakeBuffer(channels, length, sampleRate);
  for (let c = 0; c < channels; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < length; i++) d[i] = i / length;
  }
  return b as unknown as AudioBuffer;
}

test("formatTime pads minutes, seconds and centiseconds", () => {
  assert.strictEqual(utils.formatTime(0), "00:00.00");
  assert.strictEqual(utils.formatTime(61.5), "01:01.50");
  assert.strictEqual(utils.formatTime(125.257), "02:05.25");
});

test("trimAudio keeps only the selected range", () => {
  const out = utils.trimAudio(ramp(100), 0.2, 0.5); // samples 20..50
  assert.strictEqual(out.length, 30);
  assert.ok(Math.abs(out.getChannelData(0)[0] - 0.2) < 1e-6);
  assert.ok(Math.abs(out.getChannelData(0)[29] - 0.49) < 1e-6);
});

test("cutAudio removes the selected range and joins the rest", () => {
  const out = utils.cutAudio(ramp(100, 2), 0.2, 0.5);
  assert.strictEqual(out.length, 70);
  assert.strictEqual(out.numberOfChannels, 2);
  const d = out.getChannelData(1);
  assert.ok(Math.abs(d[19] - 0.19) < 1e-6, "sample before the cut is untouched");
  assert.ok(Math.abs(d[20] - 0.5) < 1e-6, "sample after the cut moves up");
});

test("applyFadeIn / applyFadeOut scale amplitude and don't mutate the source", () => {
  const src = ramp(100);
  const original = src.getChannelData(0)[10];
  const faded = utils.applyFadeIn(src, 0.5); // 50 samples
  assert.strictEqual(faded.getChannelData(0)[0], 0);
  assert.ok(faded.getChannelData(0)[25] < src.getChannelData(0)[25]);
  assert.strictEqual(src.getChannelData(0)[10], original, "source buffer is not mutated");

  const out = utils.applyFadeOut(src, 0.5);
  const d = out.getChannelData(0);
  assert.ok(d[99] < 0.02, "last sample is (almost) silent");
  assert.strictEqual(d[10], src.getChannelData(0)[10], "samples before the fade are untouched");
});

test("audioBufferToWav writes a valid 16-bit PCM header and clamps samples", async () => {
  const b = new FakeBuffer(2, 4, 8000);
  b.getChannelData(0).set([0, 0.5, -0.5, 2]);
  b.getChannelData(1).set([0, -1, 1, -2]);
  const blob = utils.audioBufferToWav(b as unknown as AudioBuffer);
  assert.strictEqual(blob.type, "audio/wav");
  const view = new DataView(await blob.arrayBuffer());
  const str = (o: number, n: number) => String.fromCharCode(...new Uint8Array(view.buffer, o, n));
  assert.strictEqual(str(0, 4), "RIFF");
  assert.strictEqual(str(8, 4), "WAVE");
  assert.strictEqual(view.getUint16(22, true), 2, "channels");
  assert.strictEqual(view.getUint32(24, true), 8000, "sample rate");
  assert.strictEqual(view.getUint16(34, true), 16, "bit depth");
  assert.strictEqual(view.getUint32(40, true), 4 * 2 * 2, "data size");
  assert.strictEqual(view.byteLength, 44 + 16);
  assert.strictEqual(view.getInt16(44 + 2 * 3 * 2, true), 0x7fff, "over-range sample clamps to max");
  assert.strictEqual(view.getInt16(44 + 2 * 3 * 2 + 2, true), -0x7fff, "under-range sample clamps to min");
});
