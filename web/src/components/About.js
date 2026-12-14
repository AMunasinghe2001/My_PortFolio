"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getCachedProfile, fetchProfile } from "@/lib/profile";
import useReveal from "@/lib/useReveal";
import styles from "./About.module.css";

const isCloudinaryUrl = (url) => typeof url === "string" && url.includes("res.cloudinary.com");

const FALLBACK_PARAGRAPHS = [
  "I build web and desktop software from interface to database, with a focus on making complex tasks clearer and easier to complete.",
  "I use AI to speed up research and implementation, then review the code and validate the real user flow before calling a feature done.",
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
            <div className={styles.heading}>
              <span className="eyebrow reveal">A little about me</span>
              <h2 className={`${styles.title} reveal`}>
                Building software that makes <span className="t-accent">work simpler.</span>
              </h2>
            </div>
            <div className={`${styles.copy} reveal`}>
              {paragraphs.map((para, i) => (
                <p key={i} className={styles.para}>
                  {para}
                </p>
              ))}
            </div>
            <ul className={`${styles.focus} reveal`} aria-label="Areas of focus">
              <li>Full-stack development</li>
              <li>Web &amp; desktop apps</li>
              <li>AI-assisted delivery</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
