// Brightness at the upper and lower seams of idle-1080p.mp4, relative to
// the steady lighting. One sample per frame across the two spark bursts.
const fps = 24;
const firstFrame = 108;
const ceiling = [
  100, 98, 92, 86, 89, 96, 92, 80, 77, 77, 79, 81,
  84, 85, 88, 89, 91, 93, 95, 97, 97, 97, 97, 97,
  97, 97, 94, 83, 82, 91, 91, 90, 79, 79, 79, 82,
  85, 86, 88, 89, 91, 94, 96, 96, 97, 97, 97, 98,
];
const floor = [
  100, 99, 95, 86, 89, 96, 97, 88, 85, 85, 87, 88,
  89, 90, 93, 94, 94, 96, 98, 99, 99, 99, 99, 99,
  99, 99, 95, 84, 84, 95, 96, 96, 86, 86, 86, 88,
  89, 90, 92, 93, 94, 96, 98, 98, 99, 99, 99, 99,
];

export function syncCabinLighting(video: HTMLVideoElement, viewport: HTMLElement) {
  const portrait = matchMedia("(orientation: portrait)");
  let previous = -1;
  let id = 0;

  function reset() {
    viewport.style.removeProperty("--ceiling-light");
    viewport.style.removeProperty("--floor-light");
    previous = -1;
  }

  function sample(seconds: number) {
    const index = Math.round(seconds * fps) - firstFrame;
    if (index < 0 || index >= ceiling.length) {
      if (previous !== -1) reset();
      return;
    }
    if (index === previous) return;
    previous = index;
    viewport.style.setProperty("--ceiling-light", ceiling[index] + "%");
    viewport.style.setProperty("--floor-light", floor[index] + "%");
  }

  const useFrames = typeof video.requestVideoFrameCallback === "function";
  function onFrame(_: number, frame: VideoFrameCallbackMetadata) {
    sample(frame.mediaTime);
    id = video.requestVideoFrameCallback(onFrame);
  }
  function fallback() {
    sample(video.currentTime);
    id = requestAnimationFrame(fallback);
  }
  function stop() {
    if (useFrames) video.cancelVideoFrameCallback(id);
    else cancelAnimationFrame(id);
    reset();
  }
  function sync() {
    stop();
    if (!portrait.matches) return;
    sample(video.currentTime);
    if (useFrames) id = video.requestVideoFrameCallback(onFrame);
    else fallback();
  }

  portrait.addEventListener("change", sync);
  sync();
  return () => {
    portrait.removeEventListener("change", sync);
    stop();
  };
}
