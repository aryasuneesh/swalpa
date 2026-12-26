import { roman } from "./roman.ts";
// Accepts the written words with punctuation, small spelling differences from speech recognition, or a word around them.
const clean = (s: string) => s.toLowerCase().normalize("NFC").replace(/[\p{P}\p{S}\s\u200b-\u200d]/gu, "");
// Sounds that speech recognition often spells either way are folded together.
const sound = (s: string) => clean(roman(s)).replace(/h/g, "").replace(/f/g, "p").replace(/(.)\1+/g, "$1");
const bones = (s: string) => s.replace(/[aeiouy]/g, "");
const distance = (a: string, b: string) => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]!;
};
/** Did they use most of the words of this line, in any order? "One plate golgappe" is close to "One plate of golgappe, please". */
export const echoes = (heard: string, target: string) => {
  const said = heard.split(/\s+/).map(sound), words = target.split(/\s+/).map(sound).filter(Boolean);
  return words.filter((w) => said.some((s) => s && distance(s, w) <= Math.floor(w.length * 0.25))).length >= Math.max(2, words.length * 0.6);
};
export const reads = (heard: string, target: string) => {
  const h = clean(heard);
  const w = clean(target);
  if (!h) return false;
  if (h.includes(w) && h.length <= w.length + 8) return true;
  const s = sound(heard), t = sound(target), off = distance(s, t);
  if (off <= Math.floor(t.length * 0.22)) return true;
  // Place names and loan words come back spelled by ear: every consonant right, the vowels only close.
  return bones(t).length > 1 && bones(s) === bones(t) && off <= t.length * 0.45;
};
