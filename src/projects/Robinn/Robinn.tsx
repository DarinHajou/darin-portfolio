import styles from "./Robinn.module.css";
import { Link } from "react-router-dom";

const currentBuild = [
  {
    index: "01",
    title: "Local live session capturing",
    status: "Built",
  },
  {
    index: "02",
    title: "Primitive signal extraction",
    status: "Working",
  },
  {
    index: "03",
    title: "Candidate context extraction",
    status: "In development",
  },
  {
    index: "04",
    title: "Reviewable handoff interface",
    status: "Prototype",
  },
];

function Robinn() {
  return (
    <section
      id="Robinn"
      className={styles.section}
      aria-labelledby="Robinn-title"
    >
      <div className={styles.backgroundGrid} aria-hidden="true" />

      <div className={`page-container ${styles.inner}`}>
        <header className={styles.header}>
          <div className={styles.meta}>
            <Link to={"/"}>
            <p className="label"> ← Back to work</p>
            </Link>
            <p className={styles.status}>Selected Work: 02 / 04</p>
          </div>

          <div className={styles.intro}>
            <div className={styles.introCopy}>
              <p className={styles.projectType}>
                Local AI continuity and provenance
              </p>

              <h2 id="Robinn-title" className={styles.title}>
                Robinn
              </h2>

              <div className={styles.summaryGroup}>
                <p className={styles.summary}>
                  Robinn captures what happened in AI work sessions, turns important parts into structured working state, preserves the evidence, and lets that state be used in different ways: handoff, search, verification, onboarding, review, and eventually team memory.
                </p>

                <p className={styles.summary}>  
                  Turn fragile AI work sessions into source-linked, recoverable project memory.
                </p>
              </div>
            </div>

            <aside className={styles.promise}>
              <p className={styles.promiseLabel}>Product promise</p>

              <p> Never re-explain the feature again. <br></br> <br />Never lose why the feature was built this way.</p>
            </aside>
          </div>
        </header>

        <figure className={styles.primaryVisual}>
          <div className={styles.primaryFrame}>
            <img
              className={styles.primaryImage}
              src="/rwc-button.png"
              alt="Robinn integrated into ChatGPT with a Create handoff button beside the message composer"
            />
          </div>


          <figcaption className={styles.visualCaption}>
            <span>In-context integration</span>
            <span>01 / Local extension</span>
          </figcaption>
        </figure>

        <p className={styles.supportText}>
          Robinn starts as a local-first continuity and provenance layer for one developer, 
          but the long-term direction is shared project memory for AI-assisted teams.</p>

        <div className={styles.buildGrid}>
          <div className={styles.buildCopy}>
            <p className={styles.sectionLabel}>Current build</p>

            <h3 className={styles.subheading}>
              Capture, extraction, handoff.
            </h3>

            <p className={styles.bodyCopy}>
              The current prototype captures local AI work sessions, extracts early continuity signals, 
              and generates a reviewable handoff for continuing work in a new session. 
              Capture and local storage are working; signal extraction, candidate context, 
              and resolution are being actively tested.
            </p>
          </div>

          <figure className={styles.secondaryVisual}>
            <div className={styles.secondaryFrame}>
              <img
                className={styles.secondaryImage}
                src="/rwc-handoff.png"
                alt="Robinn prototype showing active context, corrections, open questions, and a generated handoff"
              />
            </div>

            <figcaption className={styles.visualCaption}>
              <span>Generated handoff</span>
              <span>02 / Prototype</span>
            </figcaption>
          </figure>

          <ol className={styles.buildList}>
            {currentBuild.map((item) => (
              <li key={item.index}>
                <span className={styles.buildNumber}>{item.index}</span>

                <p className={styles.buildTitle}>{item.title}</p>

                <span className={styles.buildStatus}>{item.status}</span>
              </li>
            ))}
          </ol>
        </div>
          <div className={styles.descriptionBlock}>
            <p className={styles.positioning}>
              Git tracks code history. Robinn tracks AI-work
              reasoning history.
            </p>
            <p className={styles.supportLine}>A continuity layer for decisions, corrections, handoffs, and source-linked project context.</p>
          </div>

        <footer className={styles.footer}>
         
          <div className={styles.projectLinks}>
             <p className={styles.technology}>
             <p className={styles.label}>Selected technology</p>
            JavaScript / Browser extension / IndexedDB / Local-first
          </p>
            <a href="#contact">
              Request a private walkthrough
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </footer>
        <div className={styles.browseSection}>
          <Link to="/Projects/map-of-pi" className={styles.browseProjects}>
            <p className={styles.previousLabel}>← Previous project</p>
          </Link>
          <Link to="/Projects/whispr" className={styles.browseProjects}>
            <p className={styles.nextLabel}>Next project →</p>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Robinn;