"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FaDownload, FaArrowRight } from "react-icons/fa";
import { getCachedProfile, fetchProfile } from "@/lib/profile";
import CursorField from "./CursorField";
import styles from "./Hero.module.css";

const FALLBACK = {
  greeting: "Hello, It's Me...",
  name: "Anushanga Munasinghe",
  intro:
    "I turn real problems into useful software, from web and desktop apps to AI-assisted workflows. I work across the frontend, backend and database, using AI tools to speed up development while validating the code, data and final behaviour.",
  resumeUrl: "/Anushanga Munasinghe CV.pdf",
  heroImage: "",
};

// Cloudinary needs fl_attachment to force a download with a real filename;
// the bundled PDF is handled by the `download` attribute instead.
const buildResumeHref = (url) => {
  const href = url || FALLBACK.resumeUrl;
  if (href.includes("res.cloudinary.com") && href.includes("/upload/")) {
    let u = href.replace("/upload/", "/upload/fl_attachment:Anushanga-Munasinghe-CV/");
    if (!/\.pdf(\?|$)/i.test(u)) u += ".pdf";
    return u;
  }
  if (href.startsWith("/Anushanga Munasinghe CV.pdf")) {
    return "/Anushanga Munasinghe CV.pdf?v=20261013";
  }
  return href;
};

const isCloudinaryUrl = (url) => typeof url === "string" && url.includes("res.cloudinary.com");

export default function Hero() {
  // Seed from cache so a reload shows the correct hero image immediately
  // rather than flashing the bundled fallback first.
  const [profile, setProfile] = useState(FALLBACK);

  useEffect(() => {
    const cached = getCachedProfile();
    if (cached) setProfile((p) => ({ ...p, ...cached }));

    fetchProfile()
      .then((p) => p && setProfile((prev) => ({ ...prev, ...p })))
      .catch((err) => console.error("Profile fetch failed", err));
  }, []);

  return (
    <section id="home" className={styles.hero}>
      <CursorField />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <span className={`${styles.greeting} reveal is-visible`}>
            <span className={styles.dot} />
            {profile.greeting}
          </span>

          <h1 className={styles.name}>{profile.name}</h1>

          <h2 className={styles.role}>Full-Stack Developer building practical web, desktop and AI-powered products.</h2>

          <p className={styles.intro}>{FALLBACK.intro}</p>

          <div className={styles.ctas}>
            <a
              className="btn btn-primary"
              href="#project"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("project")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              View Projects <FaArrowRight />
            </a>
            <a
              className="btn btn-glass"
              href={buildResumeHref(profile.resumeUrl)}
              download="Anushanga-Munasinghe-CV.pdf"
            >
              Download CV <FaDownload />
            </a>
          </div>
        </div>

        <div className={styles.portrait}>
          {/* Glow pad behind the cut-out so it reads as lit, not pasted on. */}
          <span className={styles.portraitGlow} aria-hidden="true" />
          <div className={styles.portraitFrame}>
            {profile.heroImage ? (
              // Admin-uploaded (Cloudinary) — dimensions unknown, so `fill`.
              <Image
                src={profile.heroImage}
                alt="Anushanga Munasinghe"
                fill
                priority
                sizes="(max-width: 900px) 78vw, 460px"
                className={styles.portraitImg}
                unoptimized={isCloudinaryUrl(profile.heroImage)}
              />
            ) : (
              <Image
                src="/img/hero.png"
                alt="Anushanga Munasinghe"
                fill
                priority
                sizes="(max-width: 900px) 78vw, 460px"
                className={styles.portraitImg}
              />
            )}
          </div>
        </div>
      </div>

      <a
        className={styles.scrollCue}
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
        }}
        aria-label="Scroll to about"
      >
        <span className={styles.mouse}>
          <span className={styles.wheel} />
        </span>
      </a>
    </section>
  );
}

