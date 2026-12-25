// Accepts the sign's word with punctuation, a doubled vowel sign, or a word around it.
const clean = (s: string) => s.toLowerCase().normalize("NFC").replace(/[\p{P}\p{S}\s\u200b-\u200d]/gu, "");
export const readsSign = (heard: string, sign: { text: string; en: string }) => {
  const h = clean(heard);
  const w = clean(sign.text);
  return h.length > 0 && h.includes(w) && h.length <= w.length + 8;
};
