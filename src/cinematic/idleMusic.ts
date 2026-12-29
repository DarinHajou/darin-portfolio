// The opening plays once. The last four seconds crossfade into the opening,
// so the next sample after 44s belongs at 4s.
export function createIdleMusic() {
  const context = new AudioContext({ latencyHint: "balanced" });
  const gain = context.createGain();
  const musicLevel = 10 ** (10 / 20); // +10 dB relative to the mastered guitar track
  gain.gain.value = 0;
  gain.connect(context.destination);
  const controller = new AbortController();
  let source: AudioBufferSourceNode | undefined;
  let stopped = false;
  let audible = false;
  let suspendTimer: number | undefined;

  function ramp(level: number, seconds: number) {
    const now = context.currentTime;
    const current = gain.gain.value;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(current, now);
    gain.gain.linearRampToValueAtTime(level, now + seconds);
  }

  async function load() {
    const response = await fetch("/media/astronaut/idle-guitar.mp3", {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Idle music unavailable");
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    if (stopped) return;
    source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 4;
    source.loopEnd = 44;
    source.connect(gain);
    source.start();
    if (audible) ramp(musicLevel, 0.08);
  }

  void load().catch(() => {
    // Leave the original scene audio playing if the soundtrack cannot load.
  });

  return {
    resume() {
      if (audible && context.state === "running") return;
      window.clearTimeout(suspendTimer);
      audible = true;
      void context.resume().catch(() => {});
      if (source) ramp(musicLevel, 0.04);
    },
    pause() {
      if (!audible) return;
      audible = false;
      ramp(0, 0.025);
      suspendTimer = window.setTimeout(() => {
        void context.suspend().catch(() => {});
      }, 40);
    },
    fadeOut() {
      if (!source || context.state !== "running") return 0;
      ramp(0, 0.45);
      return 450;
    },
    dispose() {
      stopped = true;
      window.clearTimeout(suspendTimer);
      controller.abort();
      void context.close();
    },
  };
}

// Breathing and sparks share the idle clip. Restore the original level around
// the crackle (4.6–6.4s), with gradual changes on either side.
const breathingLevel = 10 ** (-1.5 / 20);
export function balanceIdleAudio(clip: HTMLVideoElement) {
  let frame = 0;
  let fadeStart: number | undefined;

  function update() {
    const t = clip.currentTime;
    const spark = Math.max(0, Math.min(1, (t - 4.2) / 0.4, (6.8 - t) / 0.4));
    const level = breathingLevel + spark * (1 - breathingLevel);
    const fade = fadeStart === undefined ? 1 : Math.max(0, 1 - (performance.now() - fadeStart) / 420);
    const volume = level * fade;
    if (Math.abs(clip.volume - volume) > 0.0001) clip.volume = volume;
    if (!clip.paused && fade > 0) frame = requestAnimationFrame(update);
  }

  function sync() {
    cancelAnimationFrame(frame);
    update();
  }

  clip.addEventListener("play", sync);
  clip.addEventListener("seeked", sync);
  sync();
  return {
    fadeOut() { fadeStart = performance.now(); },
    dispose() {
      cancelAnimationFrame(frame);
      clip.removeEventListener("play", sync);
      clip.removeEventListener("seeked", sync);
    },
  };
}
