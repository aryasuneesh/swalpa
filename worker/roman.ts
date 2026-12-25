// Spells Malayalam or Kannada in Latin letters, sound by sound.
// Sarvam's chat and transliteration answers sometimes swapped in Hindi words, which would teach the wrong thing.
// Unicode lays both scripts out in the same order, so one table by offset covers both.
const C: Record<number, string> = {
  0x15: "k", 0x16: "kh", 0x17: "g", 0x18: "gh", 0x19: "ng", 0x1a: "ch", 0x1b: "chh", 0x1c: "j", 0x1d: "jh", 0x1e: "nj",
  0x1f: "t", 0x20: "th", 0x21: "d", 0x22: "dh", 0x23: "n", 0x24: "th", 0x25: "th", 0x26: "d", 0x27: "dh", 0x28: "n",
  0x2a: "p", 0x2b: "f", 0x2c: "b", 0x2d: "bh", 0x2e: "m", 0x2f: "y", 0x30: "r", 0x31: "r", 0x32: "l", 0x33: "l", 0x34: "zh", 0x35: "v",
  0x36: "sh", 0x37: "sh", 0x38: "s", 0x39: "h",
};
const V: Record<number, string> = { 0x05: "a", 0x06: "aa", 0x07: "i", 0x08: "ee", 0x09: "u", 0x0a: "oo", 0x0b: "ru", 0x0e: "e", 0x0f: "e", 0x10: "ai", 0x12: "o", 0x13: "o", 0x14: "au" };
const SIGN: Record<number, string> = { 0x3e: "aa", 0x3f: "i", 0x40: "ee", 0x41: "u", 0x42: "oo", 0x43: "ru", 0x46: "e", 0x47: "e", 0x48: "ai", 0x4a: "o", 0x4b: "o", 0x4c: "au", 0x57: "au" };
const FINAL: Record<number, string> = { 0x7a: "n", 0x7b: "n", 0x7c: "r", 0x7d: "l", 0x7e: "l", 0x7f: "k" };

export function roman(text: string) {
  // Malayalam writes the t in "station", "meter" and "ente" with റ.
  const s = [...text.normalize("NFC").replace(/[\u200b-\u200d]/g, "").replace(/സ്റ്റ/g, "സ്ട").replace(/റ്റ/g, "ട്ട").replace(/ന്റ/g, "ന്ട")];
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const cp = s[i]!.codePointAt(0)!;
    const ml = cp >= 0xd00 && cp <= 0xd7f;
    if (!ml && !(cp >= 0xc80 && cp <= 0xcff)) { out += s[i]; continue; }
    const o = cp & 0x7f;
    const next = s[i + 1]?.codePointAt(0) ?? 0;
    const inWord = (next >= 0xd00 && next <= 0xd7f) || (next >= 0xc80 && next <= 0xcff);
    // Malayalam writes t but says d after ണ്, and for a single ട inside a word.
    const prev = s[i - 1]?.codePointAt(0) ?? 0;
    const soft = ml && o === 0x1f && prev >= 0xd00 && prev <= 0xd7f && ((next & 0x7f) !== 0x4d || !/[\u0d15-\u0d3a]/.test(s[i + 2] ?? "")) && (s[i - 1] !== "്" || s[i - 2] === "ണ");
    const afterNN = ml && o === 0x1f && s[i - 1] === "്" && s[i - 2] === "ണ";
    const voiced = soft || afterNN;
    if (C[o]) out += (voiced ? "d" : C[o]) + (inWord && (SIGN[next & 0x7f] || (next & 0x7f) === 0x4d) ? "" : "a");
    else if (o === 0x4d) out += ml && !inWord ? "u" : ""; // a final chandrakkala is a short u in Malayalam
    else if (o === 0x02) out += !ml && inWord && !/^[pfbm]/.test(C[next & 0x7f] ?? "m") ? "n" : "m";
    else out += V[o] ?? SIGN[o] ?? FINAL[o] ?? "";
  }
  return out
    .replace(/(ch|th|sh)\1/g, (_, d: string) => d[0] + d)
    .replace(/(nj|ng)\1/g, "$1")
    .replace(/njch/g, "nch").replace(/ngk/g, "nk")
    .replace(/(^|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
}

// Splits a word into the pieces a reader sounds out: a letter with everything attached to it.
export function pieces(text: string) {
  const found = text.normalize("NFC").replace(/[\u200b-\u200d]/g, "").match(/[\u0d15-\u0d3a](?:\u0d4d[\u0d15-\u0d3a])*[\u0d3e-\u0d4d\u0d57\u0d02\u0d03]*[\u0d7a-\u0d7f]?|[\u0d05-\u0d14][\u0d02\u0d7a-\u0d7f]?|[\u0c95-\u0cb9](?:\u0ccd[\u0c95-\u0cb9])*[\u0cbe-\u0ccd\u0cd5\u0cd6\u0c82]*|[\u0c85-\u0c94]\u0c82?|\s+/g) ?? [];
  return found.map((p, i) => {
    let sound = roman(p).toLowerCase();
    if (/^ട(?!്.)/.test(p) && i > 0 && found[i - 1]!.trim()) sound = sound.replace(/^t/, "d");
    if (p.endsWith("ಂ") && /^[^ಪ-ಮ\s]/.test(found[i + 1] ?? "")) sound = sound.replace(/m$/, "n");
    return { text: p.trim(), sound };
  }).filter((p) => p.text);
}
