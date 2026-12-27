import { useEffect, useRef, useState } from "react";
import { media } from "./media";
import styles from "./CinematicHome.module.css";

export default function CinematicHome() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [autoplay] = useState(() =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const element = video.current;
    if (!element || !autoplay) return;
    let cancelled = false;

    // Prefer audible playback; use muted autoplay if the browser requires it.
    element.muted = false;
    void element.play().catch(async (error: unknown) => {
      if (cancelled) return;
      if (!(error instanceof DOMException) || error.name !== "NotAllowedError") {
        setPlaying(false);
        return;
      }
      setAudioBlocked(true);
      element.muted = true;
      setMuted(true);
      await element.play().catch(() => setPlaying(false));
    });

    return () => { cancelled = true; };
  }, [autoplay]);

  function enterWithSound() {
    const element = video.current;
    if (!element) return;

    element.muted = false;
    element.volume = 1;
    setMuted(false);
    void element.play().then(() => setAudioBlocked(false)).catch(() => {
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
    <main className={styles.stage}>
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
      <div className={styles.intro}>
        <h1>Darin H. Hajou</h1>
        <p>Frontend Developer · Product Builder</p>
        <div className={styles.introActions}>
          <a href="/portfolio#work">Explore my work <span aria-hidden="true">→</span></a>
          {audioBlocked && (
            <button className={styles.enterSound} type="button" onClick={enterWithSound}>
              Enter with sound
            </button>
          )}
        </div>
      </div>
      <div className={styles.controls}>
        <button onClick={() => playing ? video.current?.pause() : video.current?.play().catch(() => setPlaying(false))}>
          {playing ? "Pause" : "Play"}
        </button>
        {!audioBlocked && (
          <button onClick={toggleSound}>
            {muted ? "Enable sound" : "Mute"}
          </button>
        )}
      </div>
    </main>
  );
}
