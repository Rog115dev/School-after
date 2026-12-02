type TipLike = {
  title: string;
  description?: string | null;
  highlightWord?: string | null;
};

/** Prefer CMS blurb; fall back for older tips without description. */
export function tipBlurb(tip: TipLike | string) {
  if (typeof tip !== "string") {
    const fromCms = tip.description?.trim();
    if (fromCms) return fromCms;
    return tipBlurbFromTitle(tip.title);
  }
  return tipBlurbFromTitle(tip);
}

/** Prefer CMS highlight; fall back to title heuristics. */
export function tipHighlight(tip: TipLike | string) {
  if (typeof tip !== "string") {
    const fromCms = tip.highlightWord?.trim();
    if (fromCms) return fromCms;
    return tipHighlightFromTitle(tip.title);
  }
  return tipHighlightFromTitle(tip);
}

function tipBlurbFromTitle(title: string) {
  const key = title.trim().toLowerCase();
  if (key.includes("face to face") || key.includes("face-to-face")) {
    return "Drop to their level so talking feels shared.";
  }
  if (key.includes("follow their lead")) {
    return "Join their play — then gently stretch the moment.";
  }
  if (key.includes("add one word")) {
    return "Add one tiny new idea to what they already said.";
  }
  return "A short tip you can use in everyday moments.";
}

function tipHighlightFromTitle(title: string) {
  const key = title.trim().toLowerCase();
  if (key.includes("face to face") || key.includes("face-to-face")) return "face";
  if (key.includes("follow their lead")) return "lead";
  if (key.includes("add one word")) return "word";
  const parts = title.trim().split(/\s+/);
  return parts[parts.length - 1] || title;
}
