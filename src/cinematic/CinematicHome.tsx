import CloudDrift from "./CloudDrift";
import { useEffect, useRef, useState } from "react";
import { media } from "./media";
import styles from "./CinematicHome.module.css";

export default function CinematicHome() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [autoplay] = useState(() =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  const [entry, setEntry] = useState<"checking" | "blocked" | "ready">(
    autoplay ? "checking" : "ready"
  );

  useEffect(() => {
    const element = video.current;
    if (!element || !autoplay) return;
    let cancelled = false;

    // Prefer audible playback; use muted autoplay if the browser requires it.
    element.muted = false;
    const fallback = window.setTimeout(() => setEntry("ready"), 2500);
    void element.play().then(() => {
      if (!cancelled) setEntry("ready");
    }).catch(async (error: unknown) => {
      if (cancelled) return;
      window.clearTimeout(fallback);
      if (!(error instanceof DOMException) || error.name !== "NotAllowedError") {
        setEntry("ready");
        setPlaying(false);
        return;
      }
      setEntry("blocked");
      element.muted = true;
      setMuted(true);
      await element.play().catch(() => setPlaying(false));
    });

    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
    };
  }, [autoplay]);

  function enterWithSound() {
    const element = video.current;
    if (!element) return;

    element.muted = false;
    element.volume = 1;
    setMuted(false);
    setEntry("ready");
    void element.play().catch(() => {
      element.muted = true;
      setMuted(true);
      void element.play().catch(() => setPlaying(false));
    });
  }

  function toggleSound() {
    const element = video.current;
    if (!element) return;

    // Apply unmuting within the user's click, before React re-renders.
    element.muted = !element.muted;
    if (!element.muted) {
      element.volume = 1;
    }
    setMuted(element.muted);
  }

  return (
    <main className={styles.stage} data-entry={entry}>
      <div className={styles.viewport}>
        <video
          ref={video}
          className={styles.scene}
          src={media.idle}
          poster={media.poster}
          muted={muted}
          playsInline
          loop
          preload="none"
          aria-hidden="true"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
      />
        <CloudDrift video={video} />
      </div>
        <button
          type="button"
          className={styles.entrance}
          disabled={entry !== "blocked"}
          aria-hidden={entry !== "blocked"}
          aria-label="Enter portfolio with sound"
          onClick={enterWithSound}
        >
          <span className={styles.name}>Darin H. Hajou</span>
          <span className={styles.enterLabel}>
            <span aria-hidden="true" className={styles.wave}>
              <span /><span /><span /><span /><span />
            </span>
            Enter portfolio
          </span>
        </button>
        <div className={styles.intro}>
          <h1>Darin H. Hajou</h1>
          <p>Frontend Developer · Product Builder</p>
          <a href="/portfolio#work">Explore my work <span aria-hidden="true">→</span></a>
        </div>
        <div className={styles.controls}>
          <button onClick={() => playing ? video.current?.pause() : video.current?.play().catch(() => setPlaying(false))}>
            {playing ? "Pause" : "Play"}
          </button>
          <button onClick={toggleSound}>
            {muted ? "Enable sound" : "Mute"}
          </button>
        </div>
      </main>
    );
  }
