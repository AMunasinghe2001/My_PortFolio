"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import useReveal from "@/lib/useReveal";
import styles from "./Skills.module.css";

const FALLBACK_TECHNICAL = [
  { title: "Dart" },
  { title: "TypeScript" },
  { title: "JavaScript" },
  { title: "Python" },
  { title: "Java" },
  { title: "PHP" },
  { title: "CSS" },
  { title: "C++" },
];

const FALLBACK_DATABASE = [
  { title: "PostgreSQL" },
  { title: "MongoDB" },
  { title: "Firebase" },
  { title: "Supabase" },
];

const FALLBACK_TOOLS = [
  { title: "Git / GitHub" },
  { title: "VS Code" },
  { title: "Figma" },
  { title: "Postman" },
  { title: "XAMPP" },
];

const FALLBACK_PROFESSIONAL = [
  { title: "Communication" },
  { title: "Team Work" },
  { title: "Project Management" },
  { title: "Creativity" },
];

export default function Skills() {
  const [loading, setLoading] = useState(true);
  const [technical, setTechnical] = useState([]);
  const [databases, setDatabases] = useState([]);
  const [tools, setTools] = useState([]);
  const [professional, setProfessional] = useState([]);

  useEffect(() => {
    let isMounted = true;

    // Fetch GitHub skills only through server-side routes so tokens never reach the browser.
    const fetchGithubData = async () => {
      // Try internal Next.js API route (/api/github-skills)
      try {
        const nextRes = await fetch("/api/github-skills");
        if (nextRes.ok) {
          const nextData = await nextRes.json();
          if (Array.isArray(nextData.skills) && nextData.skills.length > 0) {
            return {
              skills: nextData.skills,
              databases: Array.isArray(nextData.databases) && nextData.databases.length > 0
                ? nextData.databases
                : FALLBACK_DATABASE,
            };
          }
        }
      } catch {
        /* try backend next */
      }

      // Try external Express backend (/github-skills)
      try {
        const res = await api.get("/github-skills");
        const data = res.data || {};
        if (Array.isArray(data.skills) && data.skills.length > 0) {
          const hasDart = data.skills.some((s) => s.title.toLowerCase() === "dart");
          let finalSkills = data.skills;
          let finalDatabases = Array.isArray(data.databases) && data.databases.length > 0
            ? data.databases
            : FALLBACK_DATABASE;

          if (!data.authenticated && !hasDart) {
            finalSkills = [
              ...data.skills,
              ...FALLBACK_TECHNICAL.filter(
                (f) => !data.skills.some((s) => s.title.toLowerCase() === f.title.toLowerCase())
              ),
            ];
            finalDatabases = [
              ...finalDatabases,
              ...FALLBACK_DATABASE.filter(
                (f) => !finalDatabases.some((d) => d.title.toLowerCase() === f.title.toLowerCase())
              ),
            ];
          }

          return {
            skills: finalSkills,
            databases: finalDatabases,
          };
        }
      } catch {
        /* use static fallback below */
      }

      // Fallback only if all sources failed
      return {
        skills: FALLBACK_TECHNICAL,
        databases: FALLBACK_DATABASE,
      };
    };

    // 2. Fetch admin-managed skills (Tools & Professional)
    const fetchAdminSkills = async () => {
      try {
        const res = await api.get("/skills");
        const skills = res.data?.skills;
        if (Array.isArray(skills) && skills.length > 0) {
          const t = skills.filter((s) => s.category === "tool");
          const p = skills.filter((s) => s.category === "professional");
          return {
            tools: mergePinnedSkills(t.length ? t : FALLBACK_TOOLS, ["AI Coding Agents", "QA & Testing"]),
            professional: mergePinnedSkills(p.length ? p : FALLBACK_PROFESSIONAL, ["AI-Assisted Dev"]),
          };
        }
      } catch {
        /* fallback */
      }
      return {
        tools: mergePinnedSkills(FALLBACK_TOOLS, ["AI Coding Agents", "QA & Testing"]),
        professional: mergePinnedSkills(FALLBACK_PROFESSIONAL, ["AI-Assisted Dev"]),
      };
    };

    // Execute concurrently and populate state cleanly with no premature/wrong numbers
    const loadAll = async () => {
      try {
        const [gh, admin] = await Promise.all([fetchGithubData(), fetchAdminSkills()]);
        if (!isMounted) return;

        setTechnical(gh.skills);
        setDatabases(gh.databases);
        setTools(admin.tools);
        setProfessional(admin.professional);
      } catch (err) {
        if (!isMounted) return;
        setTechnical(FALLBACK_TECHNICAL);
        setDatabases(FALLBACK_DATABASE);
        setTools(mergePinnedSkills(FALLBACK_TOOLS, ["AI Coding Agents", "QA & Testing"]));
        setProfessional(mergePinnedSkills(FALLBACK_PROFESSIONAL, ["AI-Assisted Dev"]));
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadAll();

    return () => {
      isMounted = false;
    };
  }, []);

  useReveal([technical, databases, tools, professional, loading]);

  const groups = [
    { label: "Languages", type: "language", items: technical },
    { label: "Databases", type: "database", items: databases },
    { label: "Developer Tools", type: "tags", items: tools },
    { label: "Professional Skills", type: "tags", items: professional },
  ];

  return (
    <section id="skills" className={`section ${styles.section}`}>
      <div className="container">
        <span className="eyebrow reveal">What I work with</span>
        <h2 className="section-title reveal">
          <span className="t-light">Tools of </span>
          <span className="t-accent">the Trade</span>
        </h2>
        <p className="section-sub reveal">
          Live GitHub language data: percentages show each language share of analyzed source code, plus the repositories where it appears.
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
                <SkillSkeleton count={4} metrics={group.type !== "tags"} />
              ) : (
                <div className={styles.fadeIn}>
                  {group.type === "tags" ? (
                    <div className={styles.tagList}>
                      {group.items.map((skill, j) => (
                        <span className={styles.tag} key={skill._id || `${skill.title}-${j}`}>
                          {skill.title}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className={`${styles.metrics} ${group.type === "language" ? styles.languageMetrics : styles.databaseMetrics}`}>
                      {group.items.map((skill, j) => {
                        const hasLanguageMetric = group.type === "language" && Number.isFinite(Number(skill.percentage));
                        const hasRepoCount = Number.isFinite(Number(skill.repositoryCount)) && Number(skill.repositoryCount) > 0;
                        return (
                          <article className={styles.metric} key={skill._id || `${skill.title}-${j}`}>
                            <div className={styles.metricHead}>
                              <span className={styles.metricName}>{skill.title}</span>
                              <strong className={styles.metricValue}>
                                {group.type === "language"
                                  ? hasLanguageMetric ? `${skill.percentage}%` : "—"
                                  : hasRepoCount ? `${skill.repositoryCount} ${skill.repositoryCount === 1 ? "repo" : "repos"}` : "—"}
                              </strong>
                            </div>
                            <p className={styles.metricMeta}>
                              {group.type === "language"
                                ? hasLanguageMetric
                                  ? `${formatBytes(skill.bytes)} source · ${hasRepoCount ? `in ${skill.repositoryCount} repos` : "GitHub repos"}`
                                  : "GitHub metrics unavailable"
                                : hasRepoCount ? "Detected in repositories" : "GitHub metrics unavailable"}
                            </p>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Lightweight placeholders keep the card layout stable while GitHub data loads. */
function SkillSkeleton({ count = 4, metrics = false }) {
  return (
    <div className={metrics ? styles.metrics : styles.tagList}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={metrics ? styles.metricSkeleton : styles.tagSkeleton} />
      ))}
    </div>
  );
}

function mergePinnedSkills(items, titles) {
  const existing = Array.isArray(items) ? items : [];
  const seen = new Set(existing.map((item) => String(item.title || "").trim().toLowerCase()));
  const additions = titles
    .filter((title) => !seen.has(title.toLowerCase()))
    .map((title) => ({ title }));
  return [...existing, ...additions];
}

function formatBytes(value) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "Code";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let size = bytes / 1024;
  let unit = units[0];
  for (let i = 1; size >= 1024 && i < units.length; i += 1) {
    size /= 1024;
    unit = units[i];
  }
  return `${size >= 10 ? Math.round(size) : size.toFixed(1)} ${unit}`;
}
