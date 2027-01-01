const base = "/media/astronaut/";

export const media = {
  sunrise: base + "sunrise.mp4",
  dawnPoster: base + "sunrise.webp",
  poster: base + "idle-poster.webp",
  idle: base + "idle-1080p.mp4",
  turn: base + "turn-1080p.mp4",
  pushIn: base + "push-in-1080p.mp4",
  terminal: base + "terminal-blank.webp",
  press: base + "button-press-1080p.mp4",
} as const;

const mobile = base + "mobile/";
export const portraitMedia = {
  poster: mobile + "idle.webp",
  idle: mobile + "idle.mp4",
  // The turn and zoom share one continuous audio track.
  turn: mobile + "approach.mp4",
  terminal: mobile + "terminal.webp",
  press: mobile + "press.mp4",
} as const;
