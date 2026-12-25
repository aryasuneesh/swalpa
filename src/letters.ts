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
  if (ml && [0x46, 0x47, 0x48].includes(o)) return "Written before its letter, but said after it.";
  if (ml && [0x4a, 0x4b].includes(o)) return "Wraps both sides of its letter. Say the letter first.";
  if (o === 0x4d) return ml ? "At the end of a word it cuts the letter short." : "It takes the vowel off the letter.";
  if (o >= 0x7a) return "A letter that ends the sound, with no vowel after it.";
  if (o === 0x02) return ml ? "Closes the sound with your lips." : "Adds a nasal sound to the letter before it.";
  if (ml && o === 0x1f) return "Curl your tongue back. In the middle of a word it softens to da.";
  if (ml && o === 0x34) return "The sound in the middle of pazham.";
  if ([0x1f, 0x21, 0x23, 0x33, 0x37].includes(o)) return "Curl your tongue back to say it.";
  if (kindOf(u) === "mark") return "A mark that changes the vowel of its letter.";
  return "";
}

export const clipOf = (u: string) => "u/" + [...u].map((c) => c.codePointAt(0)!.toString(16)).join("-");
/** Doubled sounds and endings cannot be said alone: with nothing in front, "tta" turns into "atta". */
export function standsAlone(u: string) {
  const parts = partsOf(u);
  return kindOf(u) !== "ending" && !(parts.length > 1 && (parts[0] === parts[1] || /[ങഞണനമಙಞಣನಮ]/.test(parts[0]!)));
}
export const sayOf = (u: string) => (kindOf(u) === "mark" ? String.fromCodePoint((isMl(u) ? 0xd00 : 0xc80) + VOWEL_OF[offset(u)]!) : u);

const plain = (t: string) => t.normalize("NFC").replace(/[\u200b-\u200d]/g, "");
/** The word being read, up to and including piece i: പ്ലേ, then പ്ലേറ്റ്. This is how a letter is heard in its word. */
export function soFar(text: string, i: number) {
  for (const word of plain(text).split(/\s+/)) { const p = pieces(word); if (i < p.length) return p.slice(0, i + 1).map((x) => x.text).join(""); i -= p.length; }
  return plain(text);
}
export const soFarClip = (text: string, audio: string, i: number) => (soFar(text, i) === plain(text) ? audio : `${audio}-${i}`);
export const pieceWith = (text: string, u: string) => pieces(text).findIndex((p) => unitsOf(p.text).includes(u));
const wordsOf = (city: City) => META.flatMap(({ id }) => [{ text: PLACES[city][id].sign[0], audio: `${id}/sign` }, ...PLACES[city][id].words.map((w, i) => ({ text: w[0], audio: `${id}/w${i}` }))]);
/** What to play for a letter: inside the word it is taught with, alone if it can be said alone, or in the shortest beginning that has it. */
export function voiceOf(u: string, city: City, word?: { text: string; audio: string }) {
  if (!word && standsAlone(u)) return clipOf(u);
  const w = word ?? wordsOf(city).filter((x) => pieceWith(x.text, u) >= 0).sort((a, b) => soFar(a.text, pieceWith(a.text, u)).length - soFar(b.text, pieceWith(b.text, u)).length)[0]!;
  return soFarClip(w.text, w.audio, pieceWith(w.text, u));
}
/** ട is ta at the start of a word but da inside one, so its sound comes from the piece it is in. */
export const soundIn = (u: string, piece: { sound: string }, hint: "en" | "hi") => (/^ട(?!്)/.test(u) && piece.sound.startsWith("d") ? soundOf(u, hint).replace(/^t/, "d").replace(/^ट/, "ड") : soundOf(u, hint));

export const allUnits = (city: City) => [...new Set(META.flatMap(({ id }) => [PLACES[city][id].sign, ...PLACES[city][id].words].flatMap((w) => unitsOf(w[0]))))];

/** Which letters to teach for a visit, word by word, and which labels to read once they are known. */
export function plan(city: City, place: PlaceId, known: (u: string) => boolean, missed: number[] = []) {
  const p = PLACES[city][place];
  const have = new Set<string>();
  const fresh = (text: string) => [...new Set(unitsOf(text))].filter((u) => !known(u) && !have.has(u));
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

const ALIKE = ["പവചഷ", "തനണ", "രറ", "ലളഴ", "കഫ", "സഡബ", "ടട", "ാീ", "ിീ", "ുൂ", "െേൈ", "ൊോ", "ൻൽൾർ", "ಪಷವಮ", "ಡದಟ", "ಸನಣ", "ರಠಥ", "ಬಚಜ", "ಅಆ", "ಲಯ", "ಗಶ", "ಾೀ", "ಿೀ", "ುೂ", "ೆೇೈ", "ೊೋ"];
/** Two wrong answers: similar shapes first, never one that sounds the same as the right answer. */
export function wrongFor(u: string, city: City, near: string[], said = soundOf(u, "en")) {
  const same = kindOf(u), sounds = new Set([soundOf(u, "en"), said].map((x) => x.replace(/ \(.*/, "")));
  const pool = allUnits(city).filter((x) => x !== u && (kindOf(x) === same)).sort(() => Math.random() - 0.5);
  const score = (x: string) => (ALIKE.some((g) => g.includes(u) && g.includes(x)) ? 0 : near.includes(x) ? 1 : 2);
  const out: string[] = [];
  for (const x of [...pool.sort((a, b) => score(a) - score(b)), ...allUnits(city)]) {
    const s = soundOf(x, "en").replace(/ \(.*/, "");
    if (x === u || out.includes(x) || sounds.has(s)) continue;
    sounds.add(s); out.push(x);
    if (out.length === 2) break;
  }
  return out;
}
