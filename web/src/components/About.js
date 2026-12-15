"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getCachedProfile, fetchProfile } from "@/lib/profile";
import useReveal from "@/lib/useReveal";
import styles from "./About.module.css";

const isCloudinaryUrl = (url) => typeof url === "string" && url.includes("res.cloudinary.com");

const FALLBACK_DESCRIPTION = "I turn day-to-day business challenges into reliable software, with a focus on POS, inventory, and AI-assisted workflows.";

const FALLBACK_PARAGRAPHS = [
  "I am a skilled and versatile professional in full-stack development and UI/UX design. With a passion for creating innovative digital solutions, I excel at transforming complex concepts into visually appealing and user-friendly experiences. My expertise includes HTML, CSS, JavaScript, PHP, ReactJS, and frameworks. I take pride in delivering high-quality code that exceeds expectations and am adept at problem-solving.",
  "Beyond my technical skills, I am a talented artist, architect, photographer, etc. and a very active citizen in the arts. I share my artistic knowledge and insights extensively with my full-stack development and UI/UX design. My strong aim is to provide maximum satisfaction to my clients through web development and design along with my artistic knowledge and technical knowledge.",
  "I am enthusiastic about collaborating with like-minded individuals and contributing my expertise to craft exceptional web experiences that captivate and engage users. By attending conferences and workshops, I stay up-to-date with the latest industry trends and continuously enhance my skills.",
];

export default function About() {
  const [paragraphs, setParagraphs] = useState(FALLBACK_PARAGRAPHS);
  const [description, setDescription] = useState(FALLBACK_DESCRIPTION);
  const [githubStats, setGithubStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [image, setImage] = useState("");

  useEffect(() => {
    const cached = getCachedProfile();
    if (cached?.aboutParagraphs?.length) setParagraphs(cached.aboutParagraphs);
    if (cached?.aboutDescription) setDescription(cached.aboutDescription);
    if (cached?.aboutImage) setImage(cached.aboutImage);

    fetchProfile()
      .then((p) => {
        if (!p) return;
        if (p.aboutParagraphs?.length) setParagraphs(p.aboutParagraphs);
        if (p.aboutDescription) setDescription(p.aboutDescription);
        if (p.aboutImage) setImage(p.aboutImage);
      })
      .catch((err) => console.error("About fetch failed", err));
  }, []);

  useEffect(() => {
    let active = true;
    const loadStats = () => {
      fetch("/api/github-stats", { cache: "no-store" })
        .then((res) => {
          if (!res.ok) throw new Error("GitHub stats request failed");
          return res.json();
        })
        .then((data) => {
          if (!active) return;
          setGithubStats(data);
          setStatsLoading(false);
        })
        .catch((err) => {
          console.error("GitHub stats fetch failed", err);
          if (active) setStatsLoading(false);
        });
    };

    loadStats();
    const interval = window.setInterval(loadStats, 60 * 60 * 1000);
    window.addEventListener("focus", loadStats);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", loadStats);
    };
  }, []);

  const statCards = [
    { key: "repositories", label: "Repositories" },
    { key: "contributions", label: "Contributions (last 12 months)" },
    { key: "yearsOnGitHub", label: "Years on GitHub" },
  ];
  const displayStat = (key) => {
    const value = githubStats?.[key];
    if (value == null) return statsLoading ? "…" : "—";
    return key === "repositories" || key === "yearsOnGitHub"
      ? String(value) + "+"
      : Number(value).toLocaleString();
  };

  useReveal([paragraphs]);

  return (
    <section id="about" className={`section ${styles.aboutSection}`}>
      <div className="container">
        <span className={`eyebrow ${styles.eyebrow} reveal`}>Get to know me</span>
        <h2 className={`section-title ${styles.title} reveal`}>
          <span className="t-light">About</span>
          <span className="t-accent">Me</span>
        </h2>
        <p className={`${styles.description} reveal`}>{description}</p>

        <div className={styles.grid}>
          <div className={`${styles.imageCol} reveal`}>
            {/* Sized to the circle so the halo can be centred on the image. */}
            <div className={styles.imageWrap}>
              <span className={styles.glow} aria-hidden="true" />
              <div className={styles.frame}>
                <Image
                  src={image || "/img/about.png"}
                  alt="Anushanga Munasinghe"
                  fill
                  sizes="(max-width: 900px) 70vw, 420px"
                  className={styles.img}
                  unoptimized={isCloudinaryUrl(image)}
                />
              </div>
            </div>
          </div>

          <div className={styles.textCol}>
            <div className={`glass ${styles.card} reveal`}>
              {paragraphs.map((para, i) => (
                <p key={i} className={styles.para}>
                  {para}
                </p>
              ))}
            </div>

            <div className={styles.stats}>
              {statCards.map(({ key, label }, i) => (
                <div
                  key={key}
                  className={`glass glass-hover ${styles.stat} reveal`}
                  style={{ transitionDelay: `${i * 0.09}s` }}
                >
                  <span className={styles.statValue}>{displayStat(key)}</span>
                  <span className={styles.statLabel}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
