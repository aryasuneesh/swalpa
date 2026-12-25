// Free, offline checks: npm run check
import assert from "node:assert";
import { readFileSync, existsSync } from "node:fs";
import { roman } from "../worker/roman.ts";
import { readsSign } from "../worker/match.ts";
const known = {
  "പന്ത്രണ്ട് രൂപ": "Panthrandu roopa", "എന്താ വേണ്ടത്?": "Enthaa vendathu?", "ചായ": "Chaaya", "മരുന്ന്": "Marunnu", "പഴം": "Pazham",
  "പഞ്ചസാര കുറച്ച്": "Panchasaara kuracchu", "ഞാൻ": "Njaan", "എടുക്കാം": "Edukkaam", "ഓട്ടോ": "Otto", "ടോക്കൺ": "Tokkan", "ഇപ്പോൾ": "Ippol",
  "ಒಂದು ಕಾಫಿ": "Ondu kaafi", "ಇಪ್ಪತ್ತು ರೂಪಾಯಿ": "Ippatthu roopaayi", "ಏನು ಬೇಕು?": "Enu beku?", "ಸಕ್ಕರೆ ಕಡಿಮೆ": "Sakkare kadime", "ಹಣ್ಣು": "Hannu",
};
for (const [t, r] of Object.entries(known)) assert.equal(roman(t), r);
for (const lang of ["ml", "kn"]) {
  const c = JSON.parse(readFileSync(`content/${lang}.json`, "utf8"));
  assert.equal(c.letters.map((l) => l.glyph.replace("◌", "")).join(""), c.sign.text, "letters must build the sign");
  for (const id of [...c.letters.map((l) => "l-" + l.id), ...c.phrases.map((p) => "p-" + p.id), "sign", "greeting", "reply"]) assert(existsSync(`public/audio/${lang}/${id}.mp3`), `${lang} ${id} audio missing`);
  assert(readsSign(c.sign.text + ".", c.sign) && !readsSign("", c.sign) && !readsSign(c.greeting.text, c.sign));
  for (const l of [c.greeting, c.demoReply, ...c.phrases, c.sign]) console.log(lang, l.text, "|", roman(l.text), "| content says", l.roman);
}
console.log("all rules pass");
