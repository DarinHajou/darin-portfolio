// Brightness at the upper and lower seams of idle-1080p.mp4, relative to
// the steady lighting. One sample per frame across the two spark bursts.
const fps = 24;
const desktopStart = 108;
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

// Average of both portrait cabin lamps, with a smaller range for readable text.
const mobileStart = 133;
const lamps = [
  108, 127, 131, 105, 87, 53, 29, 28, 26, 29, 53, 81, 105,
  108, 100, 54, 63, 81, 59, 34, 32, 31, 31, 31, 30, 30,
  30, 30, 47, 75, 104, 62, 37, 79, 70, 34, 30, 32, 68,
  96, 89, 32, 49, 72, 68, 43, 48, 69, 88, 93, 97, 99,
];
const nameLight = lamps.map(light => Math.round(100 + (light - 100) * 0.46));
const linkLight = lamps.map(light => Math.round(100 + (light - 100) * 0.32));

export function syncCabinLighting(video: HTMLVideoElement, target: HTMLElement, mobile: boolean) {
  const firstFrame = mobile ? mobileStart : desktopStart;
  const upper = mobile ? nameLight : ceiling;
  const lower = mobile ? linkLight : floor;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const portrait = matchMedia("(orientation: portrait)");
  let previous = -1;
  let id = 0;

  function reset() {
    target.style.removeProperty("--ceiling-light");
    target.style.removeProperty("--floor-light");
    previous = -1;
  }

  function sample(seconds: number) {
    const index = Math.round(seconds * fps) - firstFrame;
    if (index < 0 || index >= upper.length) {
      if (previous !== -1) reset();
      return;
    }
    if (index === previous) return;
    previous = index;
    target.style.setProperty("--ceiling-light", upper[index] + "%");
    target.style.setProperty("--floor-light", lower[index] + "%");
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
    if (!portrait.matches || (mobile && reduced.matches)) return;
    sample(video.currentTime);
    if (useFrames) id = video.requestVideoFrameCallback(onFrame);
    else fallback();
  }

  // Some browsers do not present a new video callback after a paused seek.
  if (mobile) video.addEventListener("seeked", sync);
  if (mobile) reduced.addEventListener("change", sync);
  portrait.addEventListener("change", sync);
  sync();
  return () => {
    if (mobile) video.removeEventListener("seeked", sync);
    if (mobile) reduced.removeEventListener("change", sync);
    portrait.removeEventListener("change", sync);
    stop();
  };
}
