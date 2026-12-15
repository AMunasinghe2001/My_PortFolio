"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import api from "@/lib/api";
import { PageHeader, Message, Panel, Grid2, Hint } from "@/components/admin/ui";
import { DEFAULT_CAPABILITY_TAGS, getCapabilityTags, parseCapabilityTags } from "@/lib/capabilityTags";
import styles from "./profile.module.css";

const DEFAULT_ABOUT_DESCRIPTION = "I turn day-to-day business challenges into reliable software, with a focus on POS, inventory, and AI-assisted workflows.";

const splitLines = (str) =>
  (str || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

const EMPTY = {
  greeting: "",
  name: "",
  jobTitles: "",
  capabilityTags: DEFAULT_CAPABILITY_TAGS.join("\n"),
  intro: "",
  aboutHeading: "",
  aboutDescription: DEFAULT_ABOUT_DESCRIPTION,
  aboutParagraphs: "",
  resumeUrl: "",
  footerTagline: "Full-Stack Developer building custom POS, inventory, web, desktop, and mobile systems with AI-assisted speed and reliability.",
  copyrightName: "",
  social: {
    facebook: "",
    whatsapp: "",
    github: "",
    linkedin: "",
    email: "",
    locationUrl: "",
    locationLabel: "",
  },
  heroImage: "",
  aboutImage: "",
};

export default function ProfileEditorPage() {
  const [form, setForm] = useState(EMPTY);
  const [heroFile, setHeroFile] = useState(null);
  const [aboutFile, setAboutFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const resumeInputRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const load = useCallback(() => {
    api
      .get("/profile")
      .then((res) => {
        const p = res.data?.profile || {};
        setForm({
          greeting: p.greeting || "",
          name: p.name || "",
          jobTitles: (p.jobTitles || []).join("\n"),
          capabilityTags: getCapabilityTags(p.capabilityTags).join("\n"),
          intro: p.intro || "",
          aboutHeading: p.aboutHeading || "",
          aboutDescription: p.aboutDescription || DEFAULT_ABOUT_DESCRIPTION,
          aboutParagraphs: (p.aboutParagraphs || []).join("\n"),
          resumeUrl: p.resumeUrl || "",
          footerTagline: p.footerTagline || "Full-Stack Developer building custom POS, inventory, web, desktop, and mobile systems with AI-assisted speed and reliability.",
          copyrightName: p.copyrightName || "",
          social: {
            facebook: p.social?.facebook || "",
            whatsapp: p.social?.whatsapp || "",
            github: p.social?.github || "",
            linkedin: p.social?.linkedin || "",
            email: p.social?.email || "",
            locationUrl: p.social?.locationUrl || "",
            locationLabel: p.social?.locationLabel || "",
          },
          heroImage: p.heroImage || "",
          aboutImage: p.aboutImage || "",
        });
      })
      .catch(() => setMsg({ type: "error", text: "Failed to load profile." }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const change = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const changeSocial = (e) =>
    setForm((f) => ({ ...f, social: { ...f.social, [e.target.name]: e.target.value } }));

  const submit = async (e) => {
    e.preventDefault();
    const isUploadingResume = Boolean(resumeFile);
    setSaving(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("greeting", form.greeting);
      fd.append("name", form.name);
      fd.append("intro", form.intro);
      fd.append("aboutHeading", form.aboutHeading);
      fd.append("aboutDescription", form.aboutDescription);
      fd.append("resumeUrl", form.resumeUrl);
      fd.append("footerTagline", form.footerTagline);
      fd.append("copyrightName", form.copyrightName);
      fd.append("jobTitles", JSON.stringify(splitLines(form.jobTitles)));
      fd.append("capabilityTags", JSON.stringify(parseCapabilityTags(form.capabilityTags)));
      fd.append("aboutParagraphs", JSON.stringify(splitLines(form.aboutParagraphs)));
      fd.append("social", JSON.stringify(form.social));
      if (heroFile) fd.append("heroImage", heroFile);
      if (aboutFile) fd.append("aboutImage", aboutFile);
      if (resumeFile) fd.append("resume", resumeFile);

      await api.put("/profile", fd);

      // The public site reads this cache first on load; drop it so the new
      // images/text appear immediately instead of after the next fetch.
      localStorage.removeItem("profileCache");

      setHeroFile(null);
      setAboutFile(null);
      setResumeFile(null);
      if (resumeInputRef.current) resumeInputRef.current.value = "";
      setMsg({
        type: "success",
        text: isUploadingResume
          ? "Profile saved and new CV uploaded. Reload the public page to see it on the Download Resume button."
          : "Profile saved successfully.",
      });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Save failed." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Profile & Hero"
        subtitle="The headline content shown across the home, about and footer sections."
      />
      <Message msg={msg} />

      {loading ? (
        <p className={styles.loading}>Loading…</p>
      ) : (
        <form onSubmit={submit}>
          <Panel title="Home / Hero">
            <Grid2>
              <div className="field">
                <label htmlFor="greeting">Greeting</label>
                <input id="greeting" type="text" name="greeting" value={form.greeting} onChange={change} />
              </div>
              <div className="field">
                <label htmlFor="name">Name</label>
                <input id="name" type="text" name="name" value={form.name} onChange={change} />
              </div>
            </Grid2>

            <div className="field">
              <label htmlFor="jobTitles">Job titles</label>
              <textarea id="jobTitles" name="jobTitles" value={form.jobTitles} onChange={change} />
              <span className="hint">One per line — these animate in the hero.</span>
            </div>

            <div className="field">
              <label htmlFor="intro">Intro paragraph</label>
              <textarea id="intro" name="intro" value={form.intro} onChange={change} />
            </div>

            <div className="field">
              <label htmlFor="capabilityTags">Capability / Scope tags</label>
              <textarea
                id="capabilityTags"
                name="capabilityTags"
                value={form.capabilityTags}
                onChange={change}
                rows={3}
              />
              <span className="hint">Separate tags with commas or new lines. Leave empty to show the default capabilities.</span>
            </div>

            <Grid2>
              <div className="field">
                <label>Hero image</label>
                {form.heroImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.heroImage} alt="Current hero" className={styles.preview} />
                ) : (
                  <div className={styles.previewEmpty}>No image yet</div>
                )}
                <input type="file" accept="image/*" onChange={(e) => setHeroFile(e.target.files[0])} />
              </div>

              <div className="field">
                <label htmlFor="resumeUpload">Upload a new CV (PDF)</label>
                <input
                  ref={resumeInputRef}
                  id="resumeUpload"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  aria-describedby="resumeUploadHelp"
                />
                <span id="resumeUploadHelp" className="hint">
                  Choose a PDF, then save the profile to update the public Download Resume button.
                </span>
                {resumeFile && <span className="hint">Selected: {resumeFile.name}</span>}
                <label htmlFor="resumeUrl">Or use a CV URL</label>
                <input
                  id="resumeUrl"
                  type="text"
                  name="resumeUrl"
                  value={form.resumeUrl}
                  onChange={change}
                  placeholder="…or paste a resume URL"
                />
                {form.resumeUrl && (
                  <a className={styles.link} href={form.resumeUrl} target="_blank" rel="noreferrer">
                    Open current resume ↗
                  </a>
                )}
              </div>
            </Grid2>
          </Panel>

          <Panel title="About">
            <div className="field">
              <label htmlFor="aboutHeading">About heading</label>
              <input id="aboutHeading" type="text" name="aboutHeading" value={form.aboutHeading} onChange={change} />
            </div>

            <div className="field">
              <label htmlFor="aboutDescription">About description</label>
              <textarea
                id="aboutDescription"
                name="aboutDescription"
                value={form.aboutDescription}
                onChange={change}
                rows={2}
              />
              <span className="hint">A short introduction shown under the About Me heading. Suggested copy: I turn day-to-day business challenges into reliable software, with a focus on POS, inventory, and AI-assisted workflows.</span>
            </div>

            <div className="field">
              <label htmlFor="aboutParagraphs">About paragraphs</label>
              <textarea
                id="aboutParagraphs"
                name="aboutParagraphs"
                value={form.aboutParagraphs}
                onChange={change}
                style={{ minHeight: 170 }}
              />
              <span className="hint">One paragraph per line.</span>
            </div>

            <div className="field" style={{ maxWidth: 380 }}>
              <label>About image</label>
              {form.aboutImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.aboutImage} alt="Current about" className={styles.preview} />
              ) : (
                <div className={styles.previewEmpty}>No image yet</div>
              )}
              <input type="file" accept="image/*" onChange={(e) => setAboutFile(e.target.files[0])} />
            </div>
          </Panel>

          <Panel title="Contact & social links">
            <Hint>
              Each filled-in item below becomes an icon button in the footer.
              Leave one blank to hide it.
            </Hint>

            <Grid2>
              <div className="field">
                <label htmlFor="facebook">Facebook URL</label>
                <input id="facebook" type="text" name="facebook" value={form.social.facebook} onChange={changeSocial} />
              </div>
              <div className="field">
                <label htmlFor="whatsapp">WhatsApp URL</label>
                <input id="whatsapp" type="text" name="whatsapp" value={form.social.whatsapp} onChange={changeSocial} />
              </div>
              <div className="field">
                <label htmlFor="github">GitHub URL</label>
                <input id="github" type="text" name="github" value={form.social.github} onChange={changeSocial} />
              </div>
              <div className="field">
                <label htmlFor="linkedin">LinkedIn URL</label>
                <input id="linkedin" type="text" name="linkedin" value={form.social.linkedin} onChange={changeSocial} />
              </div>
            </Grid2>

            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={form.social.email}
                onChange={changeSocial}
                placeholder="you@example.com"
              />
              <span className="hint">
                Clicking the footer icon opens a new email to this address.
              </span>
            </div>

            <Grid2>
              <div className="field">
                <label htmlFor="locationLabel">Location name</label>
                <input
                  id="locationLabel"
                  type="text"
                  name="locationLabel"
                  value={form.social.locationLabel}
                  onChange={changeSocial}
                  placeholder="Tangalle, Sri Lanka"
                />
                <span className="hint">Shown when hovering the map icon.</span>
              </div>
              <div className="field">
                <label htmlFor="locationUrl">Location map URL</label>
                <input
                  id="locationUrl"
                  type="text"
                  name="locationUrl"
                  value={form.social.locationUrl}
                  onChange={changeSocial}
                  placeholder="https://www.google.com/maps/..."
                />
                <span className="hint">
                  Open your place in Google Maps, use Share → Copy link, and paste it here.
                </span>
              </div>
            </Grid2>

            <div className="field">
              <label htmlFor="footerTagline">Footer tagline</label>
              <textarea id="footerTagline" name="footerTagline" value={form.footerTagline} onChange={change} placeholder="Full-Stack Developer building custom POS, inventory, web, desktop, and mobile systems with AI-assisted speed and reliability." />
            </div>

            <div className="field">
              <label htmlFor="copyrightName">Copyright name</label>
              <input id="copyrightName" type="text" name="copyrightName" value={form.copyrightName} onChange={change} />
            </div>
          </Panel>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save Profile"}
          </button>
          <Hint>Your GitHub-generated skills are not affected by this form.</Hint>
        </form>
      )}
    </>
  );
}
