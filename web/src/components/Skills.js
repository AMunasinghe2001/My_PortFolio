"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import useReveal from "@/lib/useReveal";
import styles from "./Skills.module.css";

const FALLBACK = {
  technical: ["JavaScript", "TypeScript", "Dart", "Python", "Java", "PHP", "React", "Next.js"],
  databases: ["PostgreSQL", "MongoDB", "MySQL", "Firebase", "Supabase"],
  tools: ["Git / GitHub", "VS Code", "Figma", "Postman"],
  professional: ["Communication", "Teamwork", "Project Management"],
};

const names = (items, fallback) => {
  const values = Array.isArray(items)
    ? items.map((item) => typeof item === "string" ? item : item?.title).filter(Boolean)
    : [];
  return values.length ? [...new Set(values)] : fallback;
};

export default function Skills() {
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState([
    { label: "Languages & Frameworks", items: FALLBACK.technical },
    { label: "Databases", items: FALLBACK.databases },
    { label: "Tools", items: FALLBACK.tools },
    { label: "Ways of Working", items: FALLBACK.professional },
  ]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const [githubResult, adminResult] = await Promise.allSettled([
        fetch("/api/github-skills", { cache: "no-store" }).then((response) => response.ok ? response.json() : null),
        api.get("/skills").then((response) => response.data?.skills || []),
      ]);

      if (!mounted) return;
      const github = githubResult.status === "fulfilled" ? githubResult.value || {} : {};
      const adminSkills = adminResult.status === "fulfilled" && Array.isArray(adminResult.value) ? adminResult.value : [];
      const tools = adminSkills.filter((skill) => skill.category === "tool");
      const professional = adminSkills.filter((skill) => skill.category === "professional");
      setGroups([
        { label: "Languages & Frameworks", items: names(github.skills, FALLBACK.technical) },
        { label: "Databases", items: names(github.databases, FALLBACK.databases) },
        { label: "Tools", items: names(tools, FALLBACK.tools) },
        { label: "Ways of Working", items: names(professional, FALLBACK.professional) },
      ]);
      setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, []);

  useReveal([groups, loading]);

  return (
    <section id="skills" className="section">
      <div className="container">
        <span className="eyebrow reveal">What I work with</span>
        <h2 className="section-title reveal">
          <span className="t-light">Tools of</span>
          <span className="t-accent">the trade</span>
        </h2>
        <p className="section-sub reveal">
          Technologies I use across the featured web, desktop and data projects.
        </p>
        <div className={styles.grid}>
          {groups.map((group, i) => (
            <div
              key={group.label}
              className={`glass glass-hover ${styles.card} reveal`}
              style={{ transitionDelay: `${i * 0.08}s` }}
            >
              <h3 className={styles.cardTitle}>{group.label}</h3>
              {loading ? (
                <div className={styles.tags} aria-label="Loading skills">
                  {Array.from({ length: 4 }).map((_, index) => <span className={styles.skeletonTag} key={index} />)}
                </div>
              ) : (
                <ul className={styles.tags}>
                  {group.items.map((item) => <li className={styles.tag} key={item}>{item}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
