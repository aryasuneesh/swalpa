// What a learner has to recognise: letters, vowel marks, joined letters and endings. No screen code, so scripts can test it.
import { META, PLACES, type PlaceId } from "../content/places.ts";
import { pieces, roman } from "../worker/roman.ts";

export type City = keyof typeof PLACES;
export type Kind = "letter" | "mark" | "join" | "ending";
const JOINER = /[\u0d4d\u0ccd]/;
const offset = (u: string) => u.codePointAt(0)! & 0x7f;
const isMl = (u: string) => u.codePointAt(0)! >= 0xd00;

/** "ബേക്കറി" becomes ബ േ ക്ക റ ി */
export function unitsOf(text: string) {
  return pieces(text).flatMap(({ text: p }) => {
    const base = p.match(/^[\u0d15-\u0d3a\u0c95-\u0cb9](?:[\u0d4d\u0ccd][\u0d15-\u0d3a\u0c95-\u0cb9])*/)?.[0] ?? "";
    return [...(base ? [base] : []), ...p.slice(base.length)];
  });
}
export function kindOf(u: string): Kind {
  if (u.length > 1) return "join";
  const o = offset(u);
  return o >= 0x3e && o <= 0x4c || o === 0x57 ? "mark" : o < 0x05 || o === 0x4d || o >= 0x7a ? "ending" : "letter";
}
/** സ്റ്റ is സ and റ്റ: a doubled റ inside a longer join is one sound, so it stays together. */
export const partsOf = (u: string) => { const p = u.split(JOINER); return p.length > 2 && p.at(-1) === "റ" && p.at(-2) === "റ" ? [...p.slice(0, -2), "റ്റ"] : p; };
/** Marks are shown on a dotted circle that stands for "any letter". */
export const shown = (u: string) => (kindOf(u) === "mark" || (kindOf(u) === "ending" && offset(u) < 0x7a) ? "◌" + u : u);

const LONG = new Set([0x0f, 0x13, 0x47, 0x4b]), SHORT = new Set([0x0e, 0x12, 0x46, 0x4a]);
/** Hindi readers get the matching Devanagari letter: both scripts follow the same order in Unicode. */
export function deva(text: string) {
  const s = text.normalize("NFC").replace(/സ്റ്റ/g, "സ്ട").replace(/റ്റ/g, "ട്ട").replace(/ന്റ/g, "ന്ട");
  return [...s].map((ch) => {
    const cp = ch.codePointAt(0)!;
    if (cp < 0xc80 || cp > 0xd7f) return ch;
    const o = cp & 0x7f;
    const end: Record<number, string> = { 0x7a: "ण्", 0x7b: "न्", 0x7c: "र्", 0x7d: "ल्", 0x7e: "ळ्", 0x7f: "क्" };
    const same: Record<number, number> = { 0x0e: 0x0f, 0x12: 0x13, 0x46: 0x47, 0x4a: 0x4b, 0x57: 0x4c, 0x31: 0x30 };
    return end[o] ?? (o === 0x2b ? "फ़" : String.fromCodePoint(0x900 + (same[o] ?? o)));
  }).join("");
}
export function soundOf(u: string, hint: "en" | "hi"): string {
  const o = offset(u), hi = hint === "hi", one = u.length === 1;
  if (one && o === 0x4d) return isMl(u) ? (hi ? "हल्का उ" : "short u") : (hi ? "बिना स्वर" : "no vowel");
  if (one && o === 0x02) return isMl(u) ? (hi ? "म्" : "m") : (hi ? "ं" : "n or m");
  const independent = one && kindOf(u) === "mark" ? VOWEL_OF[o] : undefined;
  const base = hi ? deva(independent ? String.fromCodePoint((isMl(u) ? 0xd00 : 0xc80) + independent) : u) : roman(u).toLowerCase();
  if (one && LONG.has(o)) return base + (hi ? " (लंबा)" : " (long)");
  if (one && SHORT.has(o)) return base + (hi ? " (छोटा)" : " (short)");
  return base;
}
const VOWEL_OF: Record<number, number> = { 0x3e: 0x06, 0x3f: 0x07, 0x40: 0x08, 0x41: 0x09, 0x42: 0x0a, 0x43: 0x0b, 0x46: 0x0e, 0x47: 0x0f, 0x48: 0x10, 0x4a: 0x12, 0x4b: 0x13, 0x4c: 0x14, 0x57: 0x14 };

// The vowel each sign adds, in a word an English reader can hear.
const LIKE: Record<number, string> = { 0x3e: "aa in father", 0x3f: "i in sit", 0x40: "ee in seen", 0x41: "u in put", 0x42: "oo in moon", 0x43: "ru in crucial", 0x46: "e in met", 0x47: "ay in say", 0x48: "y in my", 0x4a: "o in obey", 0x4b: "o in go", 0x4c: "ow in cow", 0x57: "ow in cow" };
/** One short tip, only where the shape or sound would trip a reader up. */
export function tipOf(u: string): string {
  const o = offset(u), ml = isMl(u), parts = partsOf(u);
  if (kindOf(u) === "join") {
    if (u === "റ്റ") return "One of these alone says ra. Doubled, it says tta.";
    if (u.endsWith("റ്റ")) return "The doubled ra at the end sounds like ta.";
    if (u === "ന്റ") return "The ra underneath sounds like ta here.";
    if (parts.length === 2 && parts[0] === parts[1]) return ml ? "The same letter twice, so hold it longer." : "A small copy sits underneath. Hold the sound longer.";
    if (!ml && parts[0] === "ರ") return "The hook at the end is r, but you say it first.";
    if (parts.at(-1) === (ml ? "ര" : "ರ")) return ml ? "The curve in front is r. Say it second." : "The small curl underneath is r. Say it second.";
    return ml ? "Letters joined with no vowel between them." : "The second letter tucks in underneath.";
  }
  const adds = kindOf(u) === "mark" ? `The sign adds the ${LIKE[o]}.` : "";
  if (ml && [0x46, 0x47, 0x48].includes(o)) return adds + " Written first, said after.";
  if (ml && [0x4a, 0x4b].includes(o)) return adds + " It wraps around the letter.";
  if (o === 0x4d) return ml ? "At the end of a word it cuts the letter short." : "It takes the vowel off the letter.";
  if (o >= 0x7a) return "A letter that ends the sound, with no vowel after it.";
  if (o === 0x02) return ml ? "Closes the sound with your lips." : "Adds a nasal sound to the letter before it.";
  if (ml && o === 0x1f) return "Curl your tongue back. In the middle of a word it softens to da.";
  if (ml && o === 0x34) return "The sound in the middle of pazham.";
  if ([0x1f, 0x21, 0x23, 0x33, 0x37].includes(o)) return "Curl your tongue back to say it.";
  if (adds) return adds;
  return "";
}

export const clipOf = (u: string) => "u/" + [...u].map((c) => c.codePointAt(0)!.toString(16)).join("-");
/** Doubled sounds and endings cannot be said alone: with nothing in front, "tta" turns into "atta". */
export function standsAlone(u: string) {
  const [a, b] = partsOf(u) as [string, string?];
  if (kindOf(u) === "ending" || a === "ഴ") return false; // the voice only gets ഴ right after a vowel, as in പഴ
  return !b || !(a === b || /[ങഞണനമಙಞಣನಮ]/.test(a) || (/[രലളയರಲಳಯ]/.test(a) && !/[യവಯವ]/.test(b)) || /[സಸ]/.test(b));
}

const plain = (t: string) => t.normalize("NFC").replace(/[\u200b-\u200d]/g, "");
/** The word being read, up to and including piece i: പ്ലേ, then പ്ലേറ്റ്. This is how a letter is heard in its word. */
export function soFar(text: string, i: number) {
  for (const word of plain(text).split(/\s+/)) { const p = pieces(word); if (i < p.length) return p.slice(0, i + 1).map((x) => x.text).join(""); i -= p.length; }
  return plain(text);
}
export const soFarClip = (text: string, audio: string, i: number) => (soFar(text, i) === plain(text) ? audio : `${audio}-${i}`);
const wordsOf = (city: City) => META.flatMap(({ id }) => [{ text: PLACES[city][id].sign[0], audio: `${id}/sign` }, ...PLACES[city][id].words.map((w, i) => ({ text: w[0], audio: `${id}/w${i}` }))]);
/** ട is ta at the start of a word but da inside one, so its sound comes from the piece it is in. */
export const soundIn = (u: string, piece: { sound: string }, hint: "en" | "hi") => (/^ട(?!്)/.test(u) && piece.sound.startsWith("d") ? soundOf(u, hint).replace(/^t/, "d").replace(/^ट/, "ड") : soundOf(u, hint));

/** One syllable of a word, the smallest thing a reader can say. chunk is what is heard and asked: the syllable,
    with the one before it when it cannot be said alone. ക്കൽ is asked as ഡിക്കൽ. */
export type Beat = { i: number; piece: string; chunk: string; sound: string; own: string };
const leans = (p: string) => !standsAlone(unitsOf(p)[0]!) || JOINER.test(p.at(-1)!);
function beatsIn(word: string, from = 0, start?: number): Beat[] {
  const ps = pieces(word);
  return ps.map((p, k) => {
    let j = Math.min(start ?? k, k);
    while (start === undefined && j > 0 && leans(ps[j]!.text)) j--;
    const part = ps.slice(j, k + 1);
    return { i: from + k, piece: p.text, chunk: part.map((x) => x.text).join(""), sound: part.map((x) => x.sound).join(""), own: p.sound };
  });
}
export const beatsOf = (text: string) => plain(text).split(/\s+/).reduce<Beat[]>((all, w) => [...all, ...beatsIn(w, all.length)], []);
/** Every syllable on the signs and labels of a city, once each. */
const cache = new Map<City, Map<string, Beat & { text: string }>>();
export function allBeats(city: City) {
  if (!cache.has(city)) cache.set(city, new Map(wordsOf(city).flatMap(({ text }) => beatsOf(text).map((b) => [b.chunk, { ...b, text }] as const)).reverse()));
  return cache.get(city)!;
}
export const beatClip = (chunk: string) => "s/" + [...chunk].map((c) => c.codePointAt(0)!.toString(16)).join("-");

const VOWELS = { ml: { marks: ["", "ാ", "ി", "ു", "െ", "ോ"], first: ["അ", "ആ", "ഇ", "ഉ", "എ", "ഒ"] }, kn: { marks: ["", "ಾ", "ಿ", "ು", "ೆ", "ೋ"], first: ["ಅ", "ಆ", "ಇ", "ಉ", "ಎ", "ಒ"] } };
/** Two wrong answers for a syllable: the same letter with another vowel, and another letter with the same vowel. */
export function nearMisses(text: string, i: number, city: City): { chunk: string; sound: string }[] {
  let from = 0;
  const word = plain(text).split(/\s+/).find((w) => { const n = pieces(w).length; if (i < from + n) return true; from += n; return false; })!;
  const ps = pieces(word).map((p) => p.text), k = i - from, me = beatsIn(word)[k]!;
  const units = unitsOf(ps[k]!), base = units[0]!, tail = units.slice(1), first = k - pieces(me.chunk).length + 1; // wrong answers begin where the right one does
  const swap = (piece: string) => beatsIn([...ps.slice(0, k), piece, ...ps.slice(k + 1)].join(""), 0, first);
  const alike = (a: string, b: string) => ALIKE.some((g) => g.includes(a) && g.includes(b)), mix = (a: string[]) => a.sort(() => Math.random() - 0.5);
  const mark = tail.find((u) => kindOf(u) === "mark") ?? "", end = tail.filter((u) => u !== mark).join(""), v = VOWELS[city];
  const twice = (u: string) => { const [a, b] = partsOf(u); return a === b; }, near = (u: string) => Number(alike(u, base)) + Number(twice(u) === twice(base)); // doubled letters against doubled ones
  const vowels = offset(base) < 0x15 ? v.first.filter((x) => x !== base).map((x) => x + tail.join(""))
    : v.marks.filter((m) => m !== mark || JOINER.test(end)).sort((a, b) => Number(!!mark && alike(b, mark)) - Number(!!mark && alike(a, mark))).map((m) => base + m + (JOINER.test(end) ? "" : end));
  const letters = mix(allUnits(city).filter((u) => u !== base && kindOf(u) === kindOf(base) && offset(u) >= 0x15)).sort((a, b) => near(b) - near(a))
    .map((u) => u + tail.join(""));
  const out: { chunk: string; sound: string }[] = [], said = new Set([me.sound]);
  const add = (list: string[]) => { for (const piece of list) { const all = swap(piece), b = all[k]; if (all.length !== ps.length || !b || b.piece !== piece || said.has(b.sound)) continue; said.add(b.sound); out.push(b); return; } };
  add(vowels); add(offset(base) < 0x15 ? vowels : letters);
  while (out.length < 2) { const n = out.length; add([...vowels, ...letters]); if (out.length === n) break; }
  return out;
}
/** The same vowel sign on other letters, so it is learned as a pattern and not as one picture. */
export function family(mark: string, city: City, base: string, known: (u: string) => boolean) {
  const found = new Map<string, Beat>();
  for (const b of allBeats(city).values()) { const u = unitsOf(b.piece); if (b.chunk === b.piece && u.length === 2 && u[1] === mark && u[0] !== base && u[0]!.length === 1) found.set(u[0]!, b); }
  return [...found.entries()].sort((a, b) => Number(known(b[0])) - Number(known(a[0]))).slice(0, 3).map(([, b]) => b);
}

export const allUnits = (city: City) => [...new Set(META.flatMap(({ id }) => [PLACES[city][id].sign, ...PLACES[city][id].words].flatMap((w) => unitsOf(w[0]))))];

/** Which syllables are new on a visit, word by word, and which labels to read once they are known. */
export function plan(city: City, place: PlaceId, known: (u: string) => boolean, missed: number[] = []) {
  const p = PLACES[city][place];
  const have = new Set<string>();
  const fresh = (text: string) => [...new Set(pieces(text).map((p) => p.text))].filter((u) => !known(u) && !have.has(u));
  const take = (text: string) => { const f = fresh(text); f.forEach((u) => have.add(u)); return f; };
  const sign = take(p.sign[0]);
  const left = p.words.map((_, i) => i).sort(() => Math.random() - 0.5);
  const asks: number[] = [], words: { i: number; units: string[] }[] = [];
  while (asks.length < 3) {
    const last = (i: number) => (missed.includes(i) ? 0 : 1); // labels missed on the last visit are asked again
    left.sort((a, b) => last(a) - last(b) || fresh(p.words[a]![0]).length - fresh(p.words[b]![0]).length); // fewest new letters first
    const i = left.shift()!;
    asks.push(i);
    const units = take(p.words[i]![0]);
    if (units.length) words.push({ i, units });
  }
  // Read aloud something new if every letter in it is known; otherwise the labels just learned.
  const aloud = [...left.filter((i) => !fresh(p.words[i]![0]).length), asks[2]!, asks[1]!].slice(0, 2);
  return { sign, words, asks, aloud };
}

// Letters that are easily mistaken for each other.
const ALIKE = ["പവചഷ", "തനണ", "രറ", "ലളഴ", "കഫ", "സഡബ", "ടട", "ാീ", "ിീ", "ുൂ", "െേൈ", "ൊോ", "ൻൽൾർ", "ಪಷವಮ", "ಡದಟ", "ಸನಣ", "ರಠಥ", "ಬಚಜ", "ಅಆ", "ಲಯ", "ಗಶ", "ಾೀ", "ಿೀ", "ುೂ", "ೆೇೈ", "ೊೋ"];
