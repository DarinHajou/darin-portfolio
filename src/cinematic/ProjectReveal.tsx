import { useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { ProjectTransition } from "./projectTransition";
import styles from "./ProjectReveal.module.css";

// Keep the phosphor layer mounted across the route change, outside the
// viewport's clipping and the portfolio's root zoom.
export default function ProjectReveal({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [transition, setTransition] = useState<{
    url: string;
    sourceKey: string;
    start: string;
    glass: string | null;
  } | null>(null);

  function open(url: string, screen: DOMRect, glass: string | null) {
    const { clientWidth, clientHeight } = document.documentElement;
    const start = `translate(${screen.left}px, ${screen.top}px) scale(${screen.width / clientWidth}, ${screen.height / clientHeight})`;
    setTransition({ url, sourceKey: location.key, start, glass });
  }

  const revealing = transition && location.key !== transition.sourceKey;
  return (
    <ProjectTransition.Provider value={open}>
      {children}
      {transition && createPortal(
        <div className={styles.overlay} aria-hidden="true"
          data-zoom={transition.glass === null}
          data-revealing={!!revealing}
          onAnimationEnd={event => {
            if (event.target !== event.currentTarget || event.nativeEvent.pseudoElement) return;
            if (revealing) setTransition(null);
            else {
              navigate(transition.url);
              window.scrollTo({ top: 0, behavior: "instant" });
            }
          }}>
          {transition.glass && <svg viewBox="0 0 1000 800" preserveAspectRatio="none"
            style={{ "--start": transition.start } as CSSProperties}>
            <defs>
              <radialGradient id="crt-bloom">
                <stop stopColor="#d7ffdc" />
                <stop offset=".58" stopColor="#91f9b3" />
                <stop offset="1" stopColor="#326649" />
              </radialGradient>
              <pattern id="bloom-lines" width="6" height="5.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-1.5)">
                <rect width="6" height="2" fill="#092c18" opacity=".1" />
              </pattern>
            </defs>
            <path d={transition.glass} fill="url(#crt-bloom)" />
            <path d={transition.glass} fill="url(#bloom-lines)" />
          </svg>}
        </div>, document.body
      )}
    </ProjectTransition.Provider>
  );
}
