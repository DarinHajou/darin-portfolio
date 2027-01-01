import { useLocation, useNavigate } from "react-router-dom";
import Terminal from "./Terminal";
import SceneMenu from "./SceneMenu";
import CloudDrift from "./CloudDrift";
import { useEffect, useRef, useState } from "react";
import { balanceIdleAudio, createIdleMusic } from "./idleMusic";
import { media as desktopMedia, portraitMedia } from "./media";
import { syncCabinLighting } from "./cabinLighting";
import styles from "./CinematicHome.module.css";

type Shot = "idle" | "turn" | "pushIn" | "terminal";

export default function CinematicHome() {
  const [query] = useState(() => window.matchMedia("(orientation: portrait) and (width < 600px)"));
  const [mobile, setMobile] = useState(query.matches);
  useEffect(() => {
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [query]);

  return <Sequence key={mobile ? "portrait" : "wide"} mobile={mobile} />;
}

function Sequence({ mobile }: { mobile: boolean }) {
  const media = mobile ? portraitMedia : desktopMedia;
  const location = useLocation();
  const navigate = useNavigate();
  const [returning] = useState(() => location.hash === "#work");
  const initial = returning ? "terminal" : "idle";
  const [boot, setBoot] = useState(false);
  const intro = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const turn = useRef<HTMLVideoElement>(null);
  const pushIn = useRef<HTMLVideoElement>(null);
  const music = useRef<ReturnType<typeof createIdleMusic> | null>(null);
  const idleAudio = useRef<ReturnType<typeof balanceIdleAudio> | null>(null);
  const fadeTimer = useRef<number | undefined>(undefined);
  const active = useRef<Shot>(initial);
  const [shot, setShot] = useState<Shot>(initial);
  const [visible, setVisible] = useState<Shot>(initial);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [autoplay] = useState(() =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // Landscape phones use the wide videos too. Keep their original entry sequence.
  const [desktop] = useState(() =>
    !mobile && autoplay && !matchMedia("(width < 600px), (pointer: coarse) and (orientation: landscape) and (max-height: 540px)").matches
  );
  const sunrise = useRef<HTMLVideoElement>(null);
  const [opening, setOpening] = useState(desktop && !returning);
  const [showSunrise, setShowSunrise] = useState(opening);
  const idlePlayer = opening ? sunrise : video;

  const [entry, setEntry] = useState<"checking" | "blocked" | "ready">(
    autoplay && !returning ? "checking" : "ready"
  );

  function startMusic() {
    if (active.current !== "idle" || !window.AudioContext) return;
    music.current ??= createIdleMusic();
    music.current.resume();
  }

  function stopMusic() {
    window.clearTimeout(fadeTimer.current);
    music.current?.dispose();
    music.current = null;
  }

  useEffect(() => stopMusic, []);

  useEffect(() => {
    if (visible !== "idle" || !idlePlayer.current) return;
    idleAudio.current = balanceIdleAudio(idlePlayer.current);
    return () => {
      idleAudio.current?.dispose();
      idleAudio.current = null;
    };
  }, [visible, idlePlayer]);

  useEffect(() => {
    const element = idlePlayer.current;
    if (!element || !autoplay || returning || (desktop && !opening)) return;
    let cancelled = false;

    // Prefer audible playback; use muted autoplay if the browser requires it.
    element.muted = false;
    const fallback = window.setTimeout(() => setEntry("ready"), 2500);
    void element.play().then(() => {
      if (!cancelled) setEntry("ready");
    }).catch(async (error: unknown) => {
      if (cancelled || active.current !== "idle") return;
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
  }, [autoplay, returning, desktop, opening, idlePlayer]);

  useEffect(() => {
    const idle = video.current;
    const target = mobile ? intro.current : idle?.parentElement;
    if (visible === "idle" && idle && target) {
      return syncCabinLighting(idle, target, mobile);
    }
  }, [mobile, visible]);

  // Follow the video clock so buffering and frame drops cannot desync the cabin.
  useEffect(() => {
    const clip = pushIn.current;
    const frame = clip?.parentElement;
    if (visible !== "pushIn" || !clip || !frame) return;
    let raf = 0;
    function update(player: HTMLVideoElement, viewport: HTMLElement) {
      if (player.duration > 0) {
        const t = Math.min(1, player.currentTime / player.duration);
        const progress = t * t * (3 - 2 * t);
        viewport.style.setProperty("--push", String(progress));
        if (desktop) {
          // Fit the sun's displacement in the first second of the 1916×1080 push.
          // Its centre moves ~36px left at 0.5s and ~198px left at 1s.
          const seconds = Math.min(1, player.currentTime);
          const offset = seconds ** 2 * (90 + 108 * seconds);
          viewport.style.setProperty("--sun-x", `${-100 * offset / 540}%`);
          viewport.style.setProperty("--sun-y", `${-100 * offset * 0.06 / 300}%`);
          viewport.style.setProperty("--sun-fade", String((1 - seconds) ** 2));
        }
      }
      raf = requestAnimationFrame(() => update(player, viewport));
    }
    update(clip, frame);
    return () => {
      cancelAnimationFrame(raf);
      frame.style.removeProperty("--push");
      frame.style.removeProperty("--sun-x");
      frame.style.removeProperty("--sun-y");
      frame.style.removeProperty("--sun-fade");
    };
  }, [visible, desktop]);

  function enterWithSound() {
    const element = idlePlayer.current;
    if (!element) return;

    element.muted = false;
    startMusic();
    setMuted(false);
    setEntry("ready");
    void element.play().catch(() => {
      stopMusic();
      element.muted = true;
      setMuted(true);
      void element.play().catch(() => setPlaying(false));
    });
  }

  function showTerminal() {
    stopMusic();
    setOpening(false);
    setShowSunrise(false);
    setBoot(true);
    navigate("#work", { replace: true });
    active.current = "terminal";
    for (const ref of [sunrise, video, turn, pushIn]) ref.current?.pause();
    setShot("terminal");
    setVisible("terminal");
  }

  function playShot(next: Exclude<Shot, "terminal">) {
    sunrise.current?.pause();
    const clips = { idle: video, turn, pushIn };
    const player = clips[next].current;
    if (!player) return;
    active.current = next;
    setShot(next);
    for (const clip of Object.values(clips)) clip.current?.pause();
    player.currentTime = 0;
    player.muted = muted;
    // Keep the preceding frame visible until the next clip is playing.
    void player.play().catch((error: DOMException) => {
      if (active.current !== next || error.name === "AbortError") return;
      if (error.name === "NotAllowedError" && !player.muted) {
        player.muted = true;
        setMuted(true);
        void player.play().catch(() => {
          if (active.current === next) showTerminal();
        });
      } else if (next === "idle") {
        setOpening(false);
        setPlaying(false);
        music.current?.pause();
        setVisible("idle");
      } else {
        showTerminal();
      }
    });
  }

  function explore() {
    if (active.current !== "idle") return;
    if (!autoplay) showTerminal();
    else {
      const delay = muted || idlePlayer.current?.paused ? 0 : music.current?.fadeOut();
      const beginTurn = () => {
        stopMusic();
        playShot("turn");
      };
      if (delay) {
        idleAudio.current?.fadeOut();
        active.current = "turn";
        setShot("turn");
        fadeTimer.current = window.setTimeout(beginTurn, delay);
      } else beginTurn();
    }
  }

  function goBack() {
    navigate({ hash: "" }, { replace: true });
    if (autoplay) playShot("idle");
    else {
      active.current = "idle";
      setShot("idle");
      setVisible("idle");
    }
  }

  function toggleSound() {
    for (const ref of [sunrise, video, turn, pushIn]) {
      if (ref.current) ref.current.muted = !muted;
    }
    if (muted && playing) startMusic();
    else music.current?.pause();
    setMuted(!muted);
  }

  return (
    <main className={styles.stage} data-mobile={mobile} data-entry={entry} data-shot={shot}>
      <link rel="preload" as="image" href={media.terminal} />
      {mobile && (
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <defs>
            <filter id="portrait-grade" colorInterpolationFilters="sRGB">
              <feColorMatrix type="saturate" values="0.78" />
              <feComponentTransfer>
                <feFuncR type="table" tableValues=".007 .125 .25 .38 .508 .64 .77 .90 1" />
                <feFuncG type="table" tableValues=".008 .13 .264 .406 .547 .69 .822 .93 1" />
                <feFuncB type="table" tableValues=".009 .14 .288 .44 .59 .74 .88 .96 1" />
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>
      )}
      <SceneMenu onWork={() => {
        setEntry("ready");
        if (active.current !== "terminal") showTerminal();
      }} />
      <div className={styles.viewport} data-visible={visible}>
        <video
          ref={video}
          className={styles.scene}
          src={media.idle}
          poster={opening ? desktopMedia.dawnPoster : media.poster}
          muted={muted}
          playsInline
          loop
          preload={opening ? "auto" : "none"}
          aria-hidden="true"
          onPlaying={() => {
            if (active.current === "idle") {
              setOpening(false);
              // A video loop or brief buffering must not interrupt the independent guitar loop.
              if (!video.current?.muted) startMusic();
              setVisible("idle");
              setPlaying(true);
            }
          }}
          onPause={() => {
            music.current?.pause();
            setPlaying(false);
          }}
        />
        {(["turn", "pushIn"] as const).map((clip) => mobile && clip === "pushIn" ? null : (
          <video
            key={clip}
            ref={clip === "turn" ? turn : pushIn}
            className={styles.clip}
            style={{ opacity: visible === clip ? 1 : 0 }}
            src={clip === "turn" ? media.turn : desktopMedia.pushIn}
            muted={muted}
            playsInline
            preload={mobile && (returning || !autoplay) ? "none" : "auto"}
            aria-hidden="true"
            onPlaying={() => {
              if (active.current === clip) {
                setOpening(false);
                setVisible(clip);
              }
            }}
            onEnded={() => {
              if (active.current !== clip) return;
              if (!mobile && clip === "turn") playShot("pushIn");
              else showTerminal();
            }}
          />
        ))}
        {/* Keep the last cloud frame above the turn until the fade completes. */}
        {(visible === "idle" || visible === "turn") && <CloudDrift video={video} mobile={mobile} />}
        {desktop && visible !== "terminal" && (
          <div className={styles.sunlight} aria-hidden="true" />
        )}
        {showSunrise && visible !== "terminal" && (
          <video
            ref={sunrise}
            className={styles.sunrise}
            data-opening={opening}
            onTransitionEnd={() => {
              if (!opening) setShowSunrise(false);
            }}
            src={desktopMedia.sunrise}
            poster={desktopMedia.dawnPoster}
            muted={muted}
            playsInline
            preload="none"
            aria-hidden="true"
            onPlaying={() => {
              if (active.current !== "idle" || !opening) return;
              if (!sunrise.current?.muted) startMusic();
              setPlaying(true);
            }}
            onPause={event => {
              if (!opening || event.currentTarget.ended || active.current !== "idle") return;
              music.current?.pause();
              setPlaying(false);
            }}
            onEnded={() => {
              // Hold the final sunlit frame until idle actually starts playing.
              if (active.current === "idle" && opening) playShot("idle");
            }}
            onError={() => {
              if (active.current !== "idle" || !opening) return;
              setOpening(false);
              setEntry("ready");
              playShot("idle");
            }}
          />
        )}
        {visible === "terminal" && (
          <Terminal mobile={mobile} muted={muted} motion={autoplay} boot={boot} onBack={goBack} />
        )}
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
      <div ref={intro} className={styles.intro}>
        {mobile ? (
          <>
            <h1 aria-label="Darin H. Hajou">
              {Array.from("DARIN H. HAJOU", (letter, index) => {
                const cut = "DAROU".includes(letter) ? styles.verticalCut
                  : "HNJ".includes(letter) ? styles.horizontalCut : undefined;
                return letter === " " ? " " : (
                  <span key={index} aria-hidden="true" className={cut}>{letter}</span>
                );
              })}
            </h1>
            <p>Full-stack developer · AI product builder</p>
          </>
        ) : (
          <>
            <h1>Darin H. Hajou</h1>
            <p>Frontend Developer · Product Builder</p>
          </>
        )}
        <button type="button" onClick={explore} disabled={shot !== "idle"}>Explore my work <span aria-hidden="true">→</span></button>
      </div>
      <div className={styles.controls}>
        {shot === "idle" ? (
          <>
            <button aria-label={playing ? "Pause" : "Play"} onClick={() => playing ? idlePlayer.current?.pause() : idlePlayer.current?.play().catch(() => setPlaying(false))}>
              <span>{playing ? "Pause" : "Play"}</span>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M6 3v18l14-9z"} />
              </svg>
            </button>
            <button aria-label={muted ? "Enable sound" : "Mute"} onClick={toggleSound}>
              <span>{muted ? "Enable sound" : "Mute"}</span>
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                <path d="M2 9h4l6-5v16l-6-5H2z" />
                <path d={muted ? "M16 9l6 6m0-6-6 6" : "M16 8q4 4 0 8m3-11q7 7 0 14"} />
              </svg>
            </button>
          </>
        ) : shot === "terminal" ? (
          <button onClick={goBack}>Back</button>
        ) : (
          <button onClick={showTerminal}>Skip</button>
        )}
      </div>
    </main>
  );
}
