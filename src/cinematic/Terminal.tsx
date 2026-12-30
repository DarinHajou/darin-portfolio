import { glassPath, ProjectTransition } from "./projectTransition";
import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { media as desktopMedia, portraitMedia } from "./media";
import PixelText from "./PixelText";
import styles from "./Terminal.module.css";

// Portrait glass measured inside (400, 520)–(880, 1040) in the 1080 x 1916 frame.
const portraitGlass = "M48 290 Q48 135 117 113 C265 78 697 30 845 31 Q950 26 960 132 C976 276 982 558 961 684 Q955 731 888 742 C705 775 275 782 120 765 Q54 758 51 671 Q38 500 48 290Z";

const projects = [
  { name: "Map of Pi", url: "/projects/map-Of-Pi" },
  { name: "Robinn", url: "/projects/robinn" },
  { name: "Whispr", url: "/projects/Whispr" },
  { name: "Bosant", url: "/projects/Bosant" },
];

type Props = {
  mobile: boolean;
  muted: boolean;
  boot: boolean;
  motion: boolean;
  onBack: () => void;
};

export default function Terminal({ mobile, muted, boot, motion, onBack }: Props) {
  const media = mobile ? portraitMedia : desktopMedia;
  const glass = mobile ? portraitGlass : glassPath;
  const rowStart = mobile ? 285 : 294;
  const rowStep = mobile ? 118 : 78.5;
  const navigate = useNavigate();
  const video = useRef<HTMLVideoElement>(null);
  const menu = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const watchdog = useRef<number | undefined>(undefined);
  const pending = useRef<number | null>(null);
  const [ready, setReady] = useState(!boot || !motion);
  const [selected, setSelected] = useState(2);
  const [zooming, setZooming] = useState(false);
  const [pressing, setPressing] = useState(false);
  const openProject = useContext(ProjectTransition);

  useEffect(() => {
    if (ready) {
      menu.current?.focus({ preventScroll: true });
      return;
    }
    const timer = window.setTimeout(() => setReady(true), 1500);
    return () => window.clearTimeout(timer);
  }, [ready]);

  useEffect(() => () => {
    window.clearTimeout(watchdog.current);
    pending.current = null;
  }, []);

  function finish() {
    const index = pending.current;
    if (index === null) return;
    window.clearTimeout(watchdog.current);
    pending.current = null;
    navigate(projects[index].url);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function pressEnded() {
    const index = pending.current;
    if (index === null || !menu.current) return finish();
    window.clearTimeout(watchdog.current);
    if (mobile) setZooming(true);
    openProject(projects[index].url, menu.current.getBoundingClientRect(), mobile ? null : glass);
  }

  function choose(index: number) {
    if (!ready || pending.current !== null) return;
    pending.current = index;
    setSelected(index);
    const clip = video.current;
    if (!motion || !clip || clip.error) return finish();
    // A stalled media request should never block access to the project.
    watchdog.current = window.setTimeout(finish, 7000);
    setPressing(true);
    clip.muted = muted;
    void clip.play().catch(() => {
      if (pending.current === null || !clip.isConnected) return;
      clip.muted = true;
      void clip.play().catch(() => { if (clip.isConnected) finish(); });
    });
  }

  return (
    <div className={styles.terminal} data-mobile={mobile} data-zooming={zooming}>
      <img src={media.terminal} className={styles.frame} alt="" />
      <video ref={video} className={styles.frame} src={media.press}
        poster={mobile ? media.terminal : undefined} style={{ opacity: pressing ? 1 : 0 }} playsInline muted={muted}
        preload={motion ? "auto" : "none"} aria-hidden="true"
        onEnded={pressEnded} onError={finish} />
      {/* Coordinates measured in a 1000 x 800 region at (850, 0) of the 1916 x 1080 frame. */}
      <nav ref={menu} tabIndex={-1} className={styles.screen} aria-label="Selected work" data-boot={!ready}
        onKeyDown={event => {
          if (pressing) return;
          if (event.target === menu.current && ["Enter", " "].includes(event.key)) {
            event.preventDefault();
            choose(selected);
            return;
          }
          if (event.key === "Escape") return onBack();
          if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const count = projects.length;
          const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1
            : (selected + (event.key === "ArrowDown" ? 1 : -1) + count) % count;
          rows.current[next]?.focus({ preventScroll: true });
        }}>
        <svg preserveAspectRatio={mobile ? "none" : undefined} viewBox="0 0 1000 800" aria-hidden="true">
          <defs>
            <path id="crt-glass" d={glass} />
            <radialGradient id="phosphor">
              <stop stopColor="#061f0b" />
              <stop offset="1" stopColor="#010804" />
            </radialGradient>
            <pattern id="scan" width="6" height="5.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-1.5)">
              <rect width="6" height="2.5" fill="#000" opacity=".12" />
              <rect y="3" width="6" height="1" fill="#8cff92" opacity=".045" />
            </pattern>
          </defs>
          <use href="#crt-glass" fill="url(#phosphor)" />
          <g transform={mobile ? "translate(-43 -30) scale(1.25 1.1)" : undefined}>
            <clipPath id="crt-heading">
              <rect className={styles.type} x="130" y="160" width="514" height="82" />
            </clipPath>
            {!ready && <rect className={styles.cursor} x="136" y="199" width="30" height="36" />}
            <g className={styles.title}>
              <g clipPath="url(#crt-heading)">
                <g transform="translate(136 198) skewY(-2.65) scale(.97 .96)">
                  <PixelText text="SELECTED WORK" />
                </g>
              </g>
            </g>
          </g>
          <g className={styles.title}>
            <path className={styles.rule} d="M120 259L851 228v4L120 263Z" />
          </g>
          {projects.map(({ name }, i) => (
            <g key={name} className={styles.row} data-selected={selected === i}
              style={{ animationDelay: (1000 + i * 140) + "ms" }}
              transform={`translate(${mobile ? 118 : 126} ${rowStart + rowStep*i}) skewY(${mobile ? -3 + i * .65 : -2 + i * .54}) scale(${mobile ? 1.08 : 1} 1)`}>
              {selected === i && <rect x="-23" y={mobile ? -16 : -14} width="765" height={mobile ? 84 : 69} />}
              <g transform={mobile ? "scale(1.38 1.32)" : undefined} fill={selected === i ? "#06220d" : "currentColor"}>
                <PixelText text={`0${i + 1}`} />
                <g transform={`translate(121 0) scale(.93 1)`}>
                  <PixelText text={name} />
                </g>
              </g>
            </g>
          ))}
          <use href="#crt-glass" fill="url(#scan)" />
        </svg>
        {projects.map(({ name }, i) => (
          <button key={name} ref={el => { rows.current[i] = el; }}
            aria-label={name} disabled={!ready || pressing}
            style={{ top: (mobile ? 242 + rowStep*i : 274 + 79*i) / 8 + "%" }}
            onPointerMove={event => {
              if (event.pointerType === "mouse" && !pressing && ready) {
                if (menu.current?.contains(document.activeElement)) menu.current.focus({ preventScroll: true });
                setSelected(i);
              }
            }}
            onFocus={() => setSelected(i)} onClick={() => choose(i)} />
        ))}
      </nav>
    </div>
  );
}
