const SCRIPT = { ml: /[\u0d00-\u0d7f]/, kn: /[\u0c80-\u0cff]/ };
// The hidden mark u200c stays: it keeps letters apart that would otherwise be drawn joined.
/** The lines of a photographed sign that are in the city's script. English, phone numbers and stray marks are dropped. */
export function signLines(text: string, city: keyof typeof SCRIPT) {
  const lines = text.normalize("NFC").replace(/<[^>]*>/g, " ").replace(/[\u200b\u200d]/g, "").split("\n").map((line) =>
    line.split(/[\s/|,.()\-]+/).map((w) => [...w].filter((ch) => (SCRIPT[city].test(ch) && !/\p{N}/u.test(ch)) || ch === "\u200c").join("")).filter((w) => /\p{L}/u.test(w)).join(" ").slice(0, 60).trim());
  return [...new Set(lines.filter(Boolean))].slice(0, 6);
}
