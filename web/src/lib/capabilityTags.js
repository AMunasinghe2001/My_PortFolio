export const DEFAULT_CAPABILITY_TAGS = [
  "POS Systems",
  "Inventory Systems",
  "Web Apps",
  "Desktop Apps",
  "Mobile Apps",
  "Custom Builds",
  "AI-Assisted Dev",
];

export const parseCapabilityTags = (value) => {
  const tags = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[\r\n,]+/)
      : [];

  return [...new Set(tags
    .filter((tag) => typeof tag === "string")
    .map((tag) => tag.trim())
    .filter(Boolean))].slice(0, 20);
};

export const getCapabilityTags = (value) => {
  const tags = parseCapabilityTags(value);
  return tags.length ? tags : DEFAULT_CAPABILITY_TAGS;
};
