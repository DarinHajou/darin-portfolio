// The opening plays once. The last four seconds crossfade into the opening,
// so the next sample after 44s belongs at 4s.
export function createIdleMusic() {
  const context = new AudioContext();
  const gain = context.createGain();
  const musicLevel = 10 ** (11.5 / 20); // +11.5 dB relative to the mastered guitar track
  gain.gain.value = musicLevel;
  gain.connect(context.destination);
  const controller = new AbortController();
  let source: AudioBufferSourceNode | undefined;
  let stopped = false;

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
  }

  void load().catch(() => {
    // Leave the original scene audio playing if the soundtrack cannot load.
  });

  return {
    resume() { void context.resume().catch(() => {}); },
    pause() { void context.suspend().catch(() => {}); },
    fadeOut() {
      if (!source || context.state !== "running") return 0;
      const now = context.currentTime;
      gain.gain.setValueAtTime(musicLevel, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.45);
      source.stop(now + 0.45);
      return 450;
    },
    dispose() {
      stopped = true;
      controller.abort();
      void context.close();
    },
  };
}
