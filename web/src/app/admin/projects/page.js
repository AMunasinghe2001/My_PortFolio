"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FaPlus, FaExternalLinkAlt } from "react-icons/fa";
import api from "@/lib/api";
import { PageHeader, Message, Empty } from "@/components/admin/ui";
import styles from "./projects.module.css";

export default function ProjectsManagerPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setMsg(null);
    try {
      // The backend list can contain saved admin edits, while GitHub supplies
      // repositories that have not been customized yet. Show both in the CMS.
      const [savedResult, githubResult] = await Promise.allSettled([
        api.get(`/projects?t=${Date.now()}`),
        fetch(`/api/github-projects?t=${Date.now()}`, { cache: "no-store" }).then((res) => {
          if (!res.ok) throw new Error("GitHub projects could not be loaded");
          return res.json();
        }),
      ]);

      const saved = savedResult.status === "fulfilled"
        ? savedResult.value.data?.projects || []
        : [];
      const github = githubResult.status === "fulfilled"
        ? githubResult.value?.projects || []
        : [];
      const byUrl = new Map();
      const byTitle = new Map();
      const merged = [];

      // GitHub objects already contain any matching saved admin overrides.
      for (const project of github) {
        merged.push(project);
        if (project.url) byUrl.set(project.url.toLowerCase(), project);
        if (project.title) byTitle.set(project.title.toLowerCase(), project);
      }
      // Keep manually-created projects that do not have a GitHub repository.
      for (const project of saved) {
        const match = (project.url && byUrl.get(project.url.toLowerCase())) ||
          (project.title && byTitle.get(project.title.toLowerCase()));
        if (!match) merged.push(project);
      }

      merged.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
      setProjects(merged);
      if (savedResult.status === "rejected" && githubResult.status === "rejected") {
        setMsg({ type: "error", text: "Failed to load projects." });
      } else if (githubResult.status === "rejected") {
        setMsg({ type: "error", text: "GitHub projects could not be loaded. Showing saved projects only." });
      } else if (savedResult.status === "rejected") {
        setMsg({ type: "error", text: "Saved project edits could not be loaded. Showing GitHub projects." });
      }
    } catch {
      setMsg({ type: "error", text: "Failed to load projects." });
    } finally {
      setLoading(false);
    }
  }, []);

  // Do not pass the async loader directly to useEffect: React would treat its
  // returned Promise as an effect cleanup and call it when navigating to Edit.
  useEffect(() => {
    load();
  }, [load]);

  const remove = async (p) => {
    if (!window.confirm(`Delete project "${p.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/projects/${p._id}`);
      setMsg({ type: "success", text: `Removed "${p.title}".` });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Delete failed." });
    }
  };

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="These cards appear in the Latest Projects section."
        action={
          <Link href="/admin/projects/new" className="btn btn-primary">
            <FaPlus /> Add Project
          </Link>
        }
      />
      <Message msg={msg} />

      {loading ? (
        <Empty>Loading projects…</Empty>
      ) : projects.length === 0 ? (
        <div className="glass">
          <Empty>No projects yet — add your first one.</Empty>
        </div>
      ) : (
        <div className={styles.grid}>
          {projects.map((p) => (
            <article key={p._id} className={`glass ${styles.card}`}>
              {p.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className={styles.thumb} />
              )}
              <div className={styles.body}>
                <h3 className={styles.title}>{p.title}</h3>
                <p className={styles.tech}>{p.technology}</p>

                {p.url && (
                  <a
                    className={styles.link}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <FaExternalLinkAlt />
                  </a>
                )}

                <div className={styles.actions}>
                  <Link href={`/admin/projects/${p._id}/edit`} className="btn btn-glass btn-sm">
                    Edit
                  </Link>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(p)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
