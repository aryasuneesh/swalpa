// Spells Indian scripts in Latin letters, sound by sound.
// Sarvam's chat and transliteration answers sometimes swapped in Hindi words, which would teach the wrong thing.
// Unicode lays all these scripts out in the same order, 128 places apart, so one table by offset covers them all.
const C: Record<number, string> = {
  0x15: "k", 0x16: "kh", 0x17: "g", 0x18: "gh", 0x19: "ng", 0x1a: "ch", 0x1b: "chh", 0x1c: "j", 0x1d: "jh", 0x1e: "nj",
  0x1f: "t", 0x20: "th", 0x21: "d", 0x22: "dh", 0x23: "n", 0x24: "th", 0x25: "th", 0x26: "d", 0x27: "dh", 0x28: "n",
  0x29: "n", 0x2a: "p", 0x2b: "f", 0x2c: "b", 0x2d: "bh", 0x2e: "m", 0x2f: "y", 0x30: "r", 0x31: "r", 0x32: "l", 0x33: "l", 0x34: "zh", 0x35: "v",
  0x36: "sh", 0x37: "sh", 0x38: "s", 0x39: "h",
};
const V: Record<number, string> = { 0x05: "a", 0x06: "aa", 0x07: "i", 0x08: "ee", 0x09: "u", 0x0a: "oo", 0x0b: "ru", 0x0d: "e", 0x0e: "e", 0x0f: "e", 0x10: "ai", 0x11: "o", 0x12: "o", 0x13: "o", 0x14: "au" };
const SIGN: Record<number, string> = { 0x3e: "aa", 0x3f: "i", 0x40: "ee", 0x41: "u", 0x42: "oo", 0x43: "ru", 0x45: "e", 0x46: "e", 0x47: "e", 0x48: "ai", 0x49: "o", 0x4a: "o", 0x4b: "o", 0x4c: "au", 0x57: "au" };
const FINAL: Record<number, string> = { 0x7a: "n", 0x7b: "n", 0x7c: "r", 0x7d: "l", 0x7e: "l", 0x7f: "k" };
// The northern scripts, where they differ. A dot below (nukta) makes a different sound.
const NORTH: Record<number, string> = { 0x1e: "n", 0x24: "t", 0x2b: "ph", 0x5f: "y", 0x71: "w" };
const DOTTED: Record<number, string> = { 0x15: "k", 0x16: "kh", 0x17: "g", 0x1c: "z", 0x21: "r", 0x22: "rh", 0x2b: "f", 0x2f: "y", 0x32: "l", 0x38: "sh" };

export type Script = "deva" | "beng" | "guru" | "gujr" | "orya" | "taml" | "telu" | "knda" | "mlym";
const BLOCKS: Script[] = ["deva", "beng", "guru", "gujr", "orya", "taml", "telu", "knda", "mlym"];
export const blockOf = (s: Script) => 0x900 + BLOCKS.indexOf(s) * 0x80;
export const scriptOf = (ch: string): Script | undefined => { const cp = ch.codePointAt(0) ?? 0; return cp >= 0x900 && cp <= 0xd7f ? BLOCKS[(cp - 0x900) >> 7] : undefined; };
export const isNorth = (s?: Script) => !!s && BLOCKS.indexOf(s) < 5;
const at = (ch: string | undefined) => (ch && scriptOf(ch) ? ch.codePointAt(0)! & 0x7f : -1);
const plain = (t: string) => t.normalize("NFC").replace(/[\u200b-\u200d]/g, "");

/** Malayalam and Kannada, which write every sound. */
function south(text: string) {
  // Malayalam writes the t in "station", "meter" and "ente" with റ.
  const s = [...text.replace(/സ്റ്റ/g, "സ്ട").replace(/റ്റ/g, "ട്ട").replace(/ന്റ/g, "ന്ട")];
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const cp = s[i]!.codePointAt(0)!;
    const ml = cp >= 0xd00 && cp <= 0xd7f;
    if (!ml && !(cp >= 0xc00 && cp <= 0xcff)) { out += s[i]; continue; }
    const o = cp & 0x7f;
    const next = s[i + 1]?.codePointAt(0) ?? 0;
    const inWord = next >= 0xc00 && next <= 0xd7f;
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
  return out;
}

/** Tamil writes one letter for k and g, t and d, p and b, ch and s; its place in the word decides. Same length as the word, in letters
    that only exist here: the gaps of the Tamil block stand for the sounds Tamil has no letter for. */
function voiced(word: string) {
  const s = [...word], soft: Record<number, number> = { 0x15: 0x17, 0x1f: 0x21, 0x24: 0x26, 0x2a: 0x2c };
  return s.map((ch, i) => {
    const o = at(ch), doubled = s[i + 1] === "்" && s[i + 2] === ch || s[i - 1] === "்" && s[i - 2] === ch;
    const dead = s[i + 1] === "்", after = s[i - 1] === "்" ? at(s[i - 2]) : -1, nasal = [0x19, 0x1e, 0x23, 0x28, 0x29, 0x2e].includes(after);
    const put = (n: number) => String.fromCodePoint(0xb80 + n);
    if (o === 0x31 && s[i + 1] === "்" && s[i + 2] === "ற") return put(0x1f); // ற்ற is tra
    if (o === 0x2a && s[i - 1] === "ஃ") return put(0x2b); // ஃப is fa
    if (doubled || i === 0) return o === 0x1a && !doubled ? put(0x38) : ch;
    if (o === 0x1a) return nasal ? put(0x1c) : after >= 0 || dead ? ch : put(0x38);
    if (o === 0x24 && after === 0x32) return ch;
    return soft[o] && !dead && (nasal || after < 0 || after >= 0x2f) ? put(soft[o]) : ch;
  }).join("");
}

type Piece = { text: string; sound: string; said: string };
/** One word of a northern script or Tamil. In most northern languages the a that is built into every letter is often silent: नमक is namak. */
function word(text: string, script: Script): Piece[] {
  const heard = script === "taml" ? voiced(text) : text, north = isNorth(script);
  const list = [...text.matchAll(split(script))].map((m) => ({ text: m[0], said: heard.slice(m.index, m.index + m[0].length), start: m.index }));
  const bare = (p?: string) => !!p && at(p) >= 0x15 && at(p) <= 0x39 && [...p].every((ch) => { const o = at(ch); return !SIGN[o] && o !== 0x01 && o !== 0x02 && o !== 0x03 && o !== 0x70 && !(o === 0x4d && p.endsWith(ch)); });
  const joined = (p?: string) => /[\u094d\u09cd\u0a4d\u0acd\u0b4d]/.test(p ?? "");
  const silent = new Set<number>();
  if (north && script !== "orya" && list.length > 1) {
    const last = list.length - 1;
    // मित्र keeps it, दोस्त does not
    const end = list[last]!.text; if (bare(end) && (!joined(end) || (script !== "beng" && ![0x1e, 0x28, 0x2e, 0x2f, 0x30, 0x32, 0x35].includes(at(end.replace(/\u093c$/, "").at(-1)))))) silent.add(last);
    if (script !== "beng") for (let i = last - 1; i > 0; i--) if (bare(list[i]!.text) && !joined(list[i]!.text) && !joined(list[i + 1]!.text) && !silent.has(i + 1) && at(list[i + 1]!.text) >= 0x15) silent.add(i);
  }
  let twice = false; // a Punjabi addak doubles the next letter
  return list.map(({ text, said, start }, k) => {
    const s = [...said], next = at(text ? [...heard.slice(start + said.length)][0] : undefined);
    let out = "", vowel = false;
    const base = (n: number) => (north ? NORTH[n] : undefined) ?? C[n];
    s.forEach((ch, i) => {
      const o = at(ch);
      if (o === 0x3c) return;
      if (base(o) && !(o === 0x71 && script === "guru")) {
        let c = (at(s[i + 1]) === 0x3c && DOTTED[o]) || base(o)!;
        if (script === "beng") { if (o === 0x2f && at(s[i + 1]) !== 0x3c) c = i ? "y" : "j"; if (o === 0x35) c = "b"; }
        if (script === "orya" && o === 0x2f) c = "j";
        if (o === 0x1c && at(s[i + 1]) === 0x4d && at(s[i + 2]) === 0x1e) c = "g"; // ज्ञ
        if (o === 0x1e && at(s[i - 2]) === 0x1c) c = "y";
        if (o === 0x1e && script === "taml" && at(s[i + 1]) === 0x4d) c = "n"; // பஞ்சு is panju
        if (out && !vowel) close();
        if (twice) { out += c[0]; twice = false; }
        out += c; vowel = false;
      } else if (o === 0x4d) vowel = true;
      else if (o === 0x01) { close(); out += "n"; }
      else if (o === 0x02 || (o === 0x70 && script === "guru")) { close(); out += script === "beng" ? "ng" : /^[pfbm]/.test(base(next) ?? "") || (next < 0 && !north) ? "m" : "n"; }
      else if (o === 0x03) { if (script !== "taml") { close(); out += "h"; } }
      else if (o === 0x71) { close(); twice = true; }
      else if (V[o] || SIGN[o]) { out += V[o] ?? SIGN[o]; vowel = true; }
    });
    function close() { if (!vowel) out += script === "beng" ? "o" : "a"; vowel = true; }
    if (!silent.has(k)) close();
    return { text, sound: out, said };
  });
}

const tidy = (t: string) => t.replace(/(ch|th|sh)\1/g, (_, d: string) => d[0] + d).replace(/(nj|ng)\1/g, "$1").replace(/njch/g, "nch").replace(/njj/g, "nj").replace(/ngk/g, "nk").replace(/ngg/g, "ng");
const written = (s?: Script) => s === "mlym" || s === "knda" || s === "telu";

export function roman(text: string) {
  return tidy(plain(text).replace(/[\u0c00-\u0d7f]+|[\u0900-\u0963\u0970-\u0bff]+/g, (w) => { const s = scriptOf(w)!; return written(s) ? south(w) : word(w, s).map((p) => p.sound).join(""); }))
    .replace(/(^|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
}

/** A letter with everything attached to it. Tamil closes a syllable with a dotted letter: சட்டை is சட் and டை. */
function split(script: Script) {
  const b = blockOf(script), u = (n: number) => String.fromCodePoint(b + n), r = (a: number, z: number) => `${u(a)}-${u(z)}`;
  const letter = `[${r(0x15, 0x3a)}${u(0x5f)}${u(0x71)}]${u(0x3c)}?`, dead = u(0x4d), ends = `${r(0x01, 0x03)}${u(0x70)}${script === "guru" ? u(0x71) : ""}`, one = script === "guru" ? letter.replace(u(0x71), "") : letter;
  if (script === "taml") return new RegExp(`${one}${dead}|(?:ஃ?${one}[${r(0x3e, 0x4c)}]?|[${r(0x05, 0x14)}])(?:${one}${dead})*|ஃ`, "g");
  return new RegExp(`${one}(?:${dead}${one})*[${r(0x3e, 0x4d)}${r(0x55, 0x57)}${ends}]*${script === "mlym" ? `[${r(0x7a, 0x7f)}]?` : ""}|[${r(0x05, 0x14)}${r(0x72, 0x74)}][${ends}${script === "mlym" ? r(0x7a, 0x7f) : ""}]*`, "g");
}

// Splits a word into the pieces a reader sounds out.
export function pieces(text: string) {
  return plain(text).split(/\s+/).flatMap((w) => {
    const s = scriptOf([...w].find((ch) => scriptOf(ch)) ?? "");
    if (!s) return [];
    if (!written(s)) return word(w, s).map((p) => ({ ...p, sound: tidy(p.sound) }));
    const found = w.match(split(s)) ?? [];
    return found.map((p, i) => {
      let sound = roman(p).toLowerCase();
      if (/^ട(?!്.)/.test(p) && i > 0) sound = sound.replace(/^t/, "d");
      if (/[ಂం]$/.test(p) && found[i + 1] && !/^[ಪ-ಮప-మ]/.test(found[i + 1]!)) sound = sound.replace(/m$/, "n");
      return { text: p, sound, said: p };
    });
  });
}
