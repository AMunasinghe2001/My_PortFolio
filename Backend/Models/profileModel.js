const mongoose = require("mongoose");

// Singleton document holding all the single-value content of the site
// (hero, about, social links, footer). There is only ever one of these.
const profileSchema = new mongoose.Schema(
    {
        // ---- Home / hero ----
        greeting: { type: String, default: "Hello, It's Me..." },
        name: { type: String, default: "" },
        jobTitles: { type: [String], default: [] },
        capabilityTags: { type: [String], default: [] },
        intro: { type: String, default: "" },
        resumeUrl: { type: String, default: "" },
        heroImage: { type: String, default: "" },

        // ---- About ----
        aboutHeading: { type: String, default: "About Me" },
        aboutDescription: { type: String, default: "I turn day-to-day business challenges into reliable software, with a focus on POS, inventory, and AI-assisted workflows." },
        aboutParagraphs: { type: [String], default: [] },
        aboutImage: { type: String, default: "" },

        // ---- Contact & social links ----
        // These all render as the same row of icon buttons in the footer.
        social: {
            facebook: { type: String, default: "" },
            whatsapp: { type: String, default: "" },
            github: { type: String, default: "" },
            linkedin: { type: String, default: "" },
            // Plain address (no "mailto:"); the footer builds the link.
            email: { type: String, default: "" },
            // A maps URL to open, plus the place name used as the tooltip.
            locationUrl: { type: String, default: "" },
            locationLabel: { type: String, default: "" },
        },

        // ---- Footer ----
        footerTagline: { type: String, default: "Full-Stack Developer building custom POS, inventory, web, desktop, and mobile systems with AI-assisted speed and reliability." },
        copyrightName: { type: String, default: "" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("ProfileModel", profileSchema);
