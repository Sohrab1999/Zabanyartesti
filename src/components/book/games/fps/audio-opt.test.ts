import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  clearNoiseBufferCache,
  getConnectedGamepadFlag,
  getNoiseBufferCacheSize,
  getOrCreateNoiseBuffer,
  getOrCreateSynthMasterBus,
  setConnectedGamepadFlag,
} from "./audio";

describe("FPS v6 Phase 6 (V6-OPT-6): Web Audio Buffer Pooling, Synth Master Bus & Gamepad Haptic Guard", () => {
  it("V6-OPT-6.1: getOrCreateNoiseBuffer caches pre-baked noise per (mapId, weaponId) and slide with <0.1ms per SMG burst shot", () => {
    clearNoiseBufferCache();
    let createBufferCalls = 0;

    const fakeCtx = {
      sampleRate: 44100,
      createBuffer: (_channels: number, length: number, sampleRate: number) => {
        createBufferCalls++;
        const channel = new Float32Array(length);
        return {
          length,
          sampleRate,
          numberOfChannels: 1,
          duration: length / sampleRate,
          getChannelData: () => channel,
          copyFromChannel: () => {},
          copyToChannel: () => {},
        } as unknown as AudioBuffer;
      },
    };

    const buf1 = getOrCreateNoiseBuffer(fakeCtx, "gun:range:smg", 0.08, "exp");
    assert.equal(createBufferCalls, 1);
    assert.equal(getNoiseBufferCacheSize(), 1);
    assert.ok(buf1.getChannelData(0).length > 0);

    // 100 rapid SMG shots must allocate 0 new AudioBuffers and take <0.1ms per shot
    const t0 = performance.now();
    for (let i = 0; i < 100; i++) {
      const cached = getOrCreateNoiseBuffer(fakeCtx, "gun:range:smg", 0.08, "exp");
      assert.strictEqual(cached, buf1);
    }
    const elapsedPerShotMs = (performance.now() - t0) / 100;
    assert.equal(createBufferCalls, 1, "must not allocate any new AudioBuffer on subsequent shots");
    assert.ok(elapsedPerShotMs < 0.1, `expected <0.1ms per shot, got ${elapsedPerShotMs.toFixed(4)}ms`);

    // Distinct key (slide) allocates once and caches
    const slideBuf = getOrCreateNoiseBuffer(fakeCtx, "slide", 0.28, "linear");
    assert.equal(createBufferCalls, 2);
    assert.equal(getNoiseBufferCacheSize(), 2);
    assert.strictEqual(getOrCreateNoiseBuffer(fakeCtx, "slide", 0.28, "linear"), slideBuf);
  });

  it("V6-OPT-6.2: getOrCreateSynthMasterBus reuses persistent master gain and lowpass filters for the same AudioContext", () => {
    let gainCount = 0;
    let filterCount = 0;
    const fakeCtx = {
      currentTime: 0,
      destination: {} as AudioDestinationNode,
      createGain: () => {
        gainCount++;
        return {
          gain: { setValueAtTime: () => {}, setTargetAtTime: () => {} },
          connect: () => {},
        } as unknown as GainNode;
      },
      createBiquadFilter: () => {
        filterCount++;
        return {
          type: "lowpass",
          frequency: { setValueAtTime: () => {} },
          connect: () => {},
        } as unknown as BiquadFilterNode;
      },
    } as unknown as AudioContext;

    const bus1 = getOrCreateSynthMasterBus(fakeCtx);
    const bus2 = getOrCreateSynthMasterBus(fakeCtx);
    assert.strictEqual(bus1, bus2);
    assert.equal(gainCount, 1);
    assert.equal(filterCount, 2);
  });

  it("V6-OPT-6.3: setConnectedGamepadFlag updates module-level gamepad connection guard", () => {
    assert.equal(getConnectedGamepadFlag(), false);
    setConnectedGamepadFlag(true);
    assert.equal(getConnectedGamepadFlag(), true);
    setConnectedGamepadFlag(false);
    assert.equal(getConnectedGamepadFlag(), false);
  });
});
