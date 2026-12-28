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
            <Link to="/#work">
            <p className="label"> ← Back to work</p>
            </Link>
            <p className={styles.status}>Selected Work: 02 / 04</p>
          </div>

         <div className={styles.intro}>
          <div className={styles.introCopy}>
            <p className={styles.projectType}>
              AI work continuity and provenance
            </p>

            <h2 id="Robinn-title" className={styles.title}>
              Robinn
            </h2>

            <div className={styles.summaryGroup}>
              <p className={styles.summary}>
                AI work moves fast. The reasoning trail disappears faster.
              </p>

              <p className={styles.summary}>
                Robinn captures decisions, corrections, rejected paths, assumptions,
                open questions, active context, and handoffs from AI work sessions,
                then turns them into source-linked working state you can review,
                search, and carry forward.
              </p>

              <p className={styles.summary}>
                Not another AI layer to trust. An audit and continuity layer for
                human-controlled AI work.
              </p>
            </div>
          </div>

          <aside className={styles.promise}>
            <p className={styles.promiseLabel}>Product promise</p>
            <p>
              Never lose the reasoning trail.
              <br />
              <br />
              Never continue from unverifiable AI context.
            </p>
          </aside>
        </div>
        </header>

        <figure className={styles.primaryVisual}>
          <div className={styles.primaryFrame}>
            <img
              className={styles.primaryImage}
              src="/RWC-button.png"
              alt="Robinn integrated into ChatGPT with a Create handoff button beside the message composer"
            />
          </div>


          <figcaption className={styles.visualCaption}>
            <span>In-context integration</span>
            <span>01 / Local extension</span>
          </figcaption>
        </figure>

        <p className={styles.supportText}>
          Robinn starts as a local-first continuity and provenance layer for one
          developer, with a long-term direction toward shared project memory for
          AI-assisted teams.
        </p>

        <div className={styles.buildGrid}>
          <div className={styles.buildCopy}>
            <p className={styles.sectionLabel}>Current build</p>

            <h3 className={styles.subheading}>
              <h3 className={styles.subheading}>
                Keep AI work traceable.
              </h3>
            </h3>

            <p className={styles.summary}>
              Robinn turns messy AI work sessions into source-linked working state:
              decisions, corrections, rejected paths, assumptions, open questions,
              active context, and handoffs that can be reviewed, searched, and carried
              forward.
            </p>

            <p className={styles.summary}>
              It is built to counteract AI slop by keeping project memory tied to the
              evidence that produced it, so future work does not continue from stale
              assumptions, repeated mistakes, or polished summaries with no trail.
            </p>
          </div>

          <figure className={styles.secondaryVisual}>
            <div className={styles.secondaryFrame}>
              <img
                className={styles.secondaryImage}
                src="/RWC-handoff.png"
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
              Git tracks code history. Robinn tracks AI-work reasoning history.
            </p>

            <p className={styles.supportLine}>
              A source-linked continuity layer for decisions, corrections, rejected
              paths, handoffs, and project context.
            </p>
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