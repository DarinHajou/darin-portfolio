import { useRef, useState } from "react";
import About from "../sections/About/About";
import Contact from "../sections/Contact/Contact";
import styles from "./SceneMenu.module.css";

export default function SceneMenu({ onWork }: { onWork: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [section, setSection] = useState<"Menu" | "About" | "Contact">("Menu");

  function changeSection(next: typeof section) {
    setSection(next);
    dialog.current?.scrollTo(0, 0);
    dialog.current?.focus();
  }

  return (
    <>
      <button className={styles.toggle} type="button" aria-label="Open menu"
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <svg width="24" height="20" viewBox="0 0 24 20" aria-hidden="true">
          <path d="M1 3h22M1 10h22M1 17h22" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      <dialog ref={dialog} className={styles.overlay} aria-label={section}
        onClose={() => setSection("Menu")}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}>
        <button type="button" className={styles.toggle} aria-label="Close menu"
          onClick={() => dialog.current?.close()}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 3l18 18M3 21L21 3" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        {section === "Menu" ? (
          <nav aria-label="Portfolio">
            <button onClick={() => { dialog.current?.close(); onWork(); }}>Work</button>
            <button onClick={() => changeSection("About")}>About</button>
            <a href="/cv_darin-v0.3.pdf" target="_blank" rel="noreferrer">Résumé <small aria-hidden="true">↗</small></a>
            <button onClick={() => changeSection("Contact")}>Contact</button>
          </nav>
        ) : (
          <div className={styles.detail}>
            <button className={styles.back} onClick={() => changeSection("Menu")}>← Menu</button>
            {section === "About" ? <About /> : <Contact />}
          </div>
        )}
      </dialog>
    </>
  );
}
