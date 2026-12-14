"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getCachedProfile, fetchProfile } from "@/lib/profile";
import useReveal from "@/lib/useReveal";
import styles from "./About.module.css";

const isCloudinaryUrl = (url) => typeof url === "string" && url.includes("res.cloudinary.com");

const FALLBACK_PARAGRAPHS = [
  "I build software across the frontend, backend and database, with experience spanning web and desktop applications. I focus on practical features, clear data flows and interfaces that make complex tasks easier to complete.",
  "I use AI tools to accelerate research and implementation, then review and validate the code, data and behaviour. The goal is useful, dependable software—not code that merely looks finished.",
];

export default function About() {
  const [paragraphs, setParagraphs] = useState(FALLBACK_PARAGRAPHS);
  const [image, setImage] = useState("");

  useEffect(() => {
    const cached = getCachedProfile();
    if (cached?.aboutImage) setImage(cached.aboutImage);

    fetchProfile()
      .then((p) => {
        if (!p) return;
        if (p.aboutImage) setImage(p.aboutImage);
      })
      .catch((err) => console.error("About fetch failed", err));
  }, []);

  useReveal([paragraphs]);

  return (
    <section id="about" className="section">
      <div className="container">
        <span className="eyebrow reveal">Get to know me</span>
        <h2 className="section-title reveal">
          <span className="t-light">About</span>
          <span className="t-accent">Me</span>
        </h2>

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

          </div>
        </div>
      </div>
    </section>
  );
}
