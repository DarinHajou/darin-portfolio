import { useRef, useState } from "react";
import { media } from "./media";
import styles from "./CinematicHome.module.css";

export default function CinematicHome() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [autoplay] = useState(() =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  return (
    <main className={styles.stage}>
      <video
        ref={video}
        className={styles.scene}
        src={media.idle}
        poster={media.poster}
        autoPlay={autoplay}
        muted={muted}
        playsInline
        loop
        preload="none"
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className={styles.intro}>
        <h1>Darin H. Hajou</h1>
        <p>Frontend Developer · Product Builder</p>
        <a href="/portfolio#work">Explore my work <span aria-hidden="true">→</span></a>
      </div>
      <div className={styles.controls}>
        <button onClick={() => playing ? video.current?.pause() : video.current?.play().catch(() => setPlaying(false))}>
          {playing ? "Pause" : "Play"}
        </button>
        <button onClick={() => setMuted(!muted)}>
          {muted ? "Enable sound" : "Mute"}
        </button>
      </div>
    </main>
  );
}
