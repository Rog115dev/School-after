/** Client-facing blurbs for known Top tips (not stored in CMS yet). */
export function tipBlurb(title: string) {
  const key = title.trim().toLowerCase();
  if (key.includes("face to face")) {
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

export function tipHighlight(title: string) {
  const key = title.trim().toLowerCase();
  if (key.includes("face to face")) return "face";
  if (key.includes("follow their lead")) return "lead";
  if (key.includes("add one word")) return "word";
  const parts = title.trim().split(/\s+/);
  return parts[parts.length - 1] || title;
}
