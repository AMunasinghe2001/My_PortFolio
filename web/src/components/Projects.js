"use client";

import { useEffect, useState } from "react";
import { FaArrowRight, FaTimes, FaFolder, FaGithub, FaExternalLinkAlt } from "react-icons/fa";
import useReveal from "@/lib/useReveal";
import styles from "./Projects.module.css";

// Keep the strongest work featured, then list the remaining public GitHub repos below.
const FEATURED = [
  {
    title: "Customs Yard Management System",
    rawName: "customs_yard_management_system",
    technology: "Dart | Python | PLpgSQL",
    description: "An enterprise desktop platform for seizure report operations, multi-yard warehouse inventory, accrued storage charges and security workflows.",
    image: null,
  },
  {
    title: "Sri Lanka Customs LMS",
    rawName: "desktop-learn_control_panel",
    technology: "Java Swing | MySQL | Apache PDFBox",
    description: "A desktop learning management system for officer training programs, academic curricula, resource persons, training costs and reporting.",
    image: null,
  },
  {
    title: "Customs Library Management System",
    rawName: "librarymanagementsystem_sl_customs",
    technology: "Python | MySQL | PyQt",
    description: "A library management system designed to support book indexing, patron registrations and borrowing workflows.",
    image: null,
  },
];

const isDisplayable = (src) => typeof src === "string" && /^(https?:|\/|data:)/.test(src);

export default function Projects() {
  const [selected, setSelected] = useState(null);
  const [closing, setClosing] = useState(false);
  const [publicProjects, setPublicProjects] = useState([]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/github-projects", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!mounted || !Array.isArray(data?.projects)) return;
        const featuredNames = new Set(FEATURED.map((project) => project.rawName.toLowerCase()));
        setPublicProjects(
          data.projects.filter((project) =>
            !project.isPrivate &&
            project.url &&
            !featuredNames.has((project.rawName || "").toLowerCase())
          )
        );
      })
      .catch(() => {});

    return () => { mounted = false; };
  }, []);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setSelected(null);
      setClosing(false);
    }, 240);
  };

  useEffect(() => {
    if (!selected) return undefined;
    const onKey = (event) => event.key === "Escape" && handleClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [selected]);

  useReveal([selected, publicProjects]);

  return (
    <section id="project" className="section">
      <div className="container">
        <span className="eyebrow reveal">Selected work</span>
        <h2 className="section-title reveal">
          <span className="t-light">Featured</span>
          <span className="t-accent">Projects</span>
        </h2>
        <p className="section-sub reveal">
          A small selection of web and desktop systems, with the problem and technology behind each one.
        </p>

        <div className={styles.grid}>
          {FEATURED.map((project, index) => (
            <article
              key={project.title}
              className={`glass glass-hover ${styles.card} reveal`}
              style={{ transitionDelay: `${index * 0.08}s` }}
              role="button"
              tabIndex={0}
              onClick={() => setSelected(project)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelected(project);
                }
              }}
              aria-label={`View details for ${project.title}`}
            >
              <div className={styles.badges}><span className={styles.badge}>Case study</span></div>
              <div className={styles.thumb}>
                {isDisplayable(project.image) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={project.image} alt="" className={styles.thumbImg} loading="lazy" />
                ) : (
                  <div className={styles.thumbFallback}>
                    <span className={styles.thumbLetter}>{project.title.charAt(0)}</span>
                    <FaFolder className={styles.thumbIcon} />
                  </div>
                )}
              </div>
              <div className={styles.body}>
                <h3 className={styles.title}>{project.title}</h3>
                <p className={styles.tech}>{project.technology}</p>
                <p className={styles.desc}>{project.description}</p>
                <span className={styles.hint}>View project overview <FaArrowRight /></span>
              </div>
            </article>
          ))}
        </div>

        {publicProjects.length > 0 && (
          <div className={styles.moreProjects}>
            <div className={styles.moreHeader}>
              <h3 className={styles.moreTitle}>More public projects</h3>
              <p className={styles.moreIntro}>Other repositories from my GitHub profile.</p>
            </div>
            <div className={styles.moreGrid}>
              {publicProjects.map((project) => (
                <a
                  className={`glass glass-hover ${styles.moreCard} reveal`}
                  href={project.url}
                  key={project.id || project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className={styles.moreIcon}><FaGithub aria-hidden="true" /></span>
                  <span className={styles.moreBody}>
                    <span className={styles.moreName}>{project.title}</span>
                    {project.technology && <span className={styles.moreTech}>{project.technology}</span>}
                    {project.description && <span className={styles.moreDescription}>{project.description}</span>}
                    <span className={styles.moreLink}>View repository <FaExternalLinkAlt aria-hidden="true" /></span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className={styles.allProjects}>
          <a className="btn btn-glass" href="https://github.com/AMunasinghe2001" target="_blank" rel="noopener noreferrer">
            <FaGithub /> View public GitHub projects <FaExternalLinkAlt />
          </a>
        </div>
      </div>

      {selected && (
        <div className={`${styles.overlay} ${closing ? styles.overlayClosing : ""}`} onClick={handleClose}>
          <div
            className={`glass-strong ${styles.modal} ${closing ? styles.modalClosing : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className={styles.close} onClick={handleClose} aria-label="Close"><FaTimes /></button>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>{selected.title}</h3>
              <div className={styles.modalMeta}><span className={styles.modalTech}>{selected.technology}</span></div>
            </div>
            <div className={styles.modalScrollArea}>
              {isDisplayable(selected.image) && (
                <figure className={styles.modalProjectVisual}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selected.image} alt={`${selected.title} preview`} className={styles.modalProjectImage} />
                </figure>
              )}
              <div className={styles.readmeHeaderBadge}><FaFolder /> Project overview</div>
              <div className={styles.readmeContainer}>
                <p className={styles.modalDescription}>{selected.description}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
