// Free, offline checks: npm run check
import assert from "node:assert";
import { existsSync } from "node:fs";
import { roman, pieces } from "../worker/roman.ts";
import { reads } from "../worker/match.ts";
import { signLines } from "../worker/sign.ts";
import { pricesOf, totalOf, says } from "../worker/prices.ts";
import { PLACES, STREET } from "../content/places.ts";
import { CITIES, CITY_IDS } from "../content/cities.ts";
import { allBeats, beatClip, beatsOf, deva, family, kindOf, nearMisses, partsOf, plan, soFar, soFarClip, unitsOf } from "../src/letters.ts";
assert.deepEqual(signLines("കണ്ണടകൾക്ക്\nദേവി\nഒപ്റ്റിക്കൽസ്\nവർക്കല Ph:600622", "mlym"), ["കണ്ണടകൾക്ക്", "ദേവി", "ഒപ്റ്റിക്കൽസ്", "വർക്കല"]);
assert.deepEqual(signLines("Taxi / Bus\nटैक्सी\nಹೊರಗೆ", "knda"), ["ಹೊರಗೆ"]);
assert.deepEqual(signLines("INDIA MILK BAR 24", "knda"), []);
const bakery = pricesOf("bakery", PLACES.ml.bakery), row = (l, name) => l.findIndex((x) => x[0].startsWith(name)) + 1;
assert.equal(totalOf(`${row(bakery, "Egg puff")}x2`, bakery).total, 40);
assert.equal(totalOf(`${row(bakery, "Egg puff")}x3, ${row(bakery, "Halwa")}x0.5`, bakery).total, 100);
assert(!totalOf("", bakery) && !totalOf("99x1", bakery));
const known = {
  "പന്ത്രണ്ട് രൂപ": "Panthrandu roopa", "എന്താ വേണ്ടത്?": "Enthaa vendathu?", "ചായ": "Chaaya", "മരുന്ന്": "Marunnu", "പഴം": "Pazham",
  "പഞ്ചസാര കുറച്ച്": "Panchasaara kuracchu", "ഞാൻ": "Njaan", "എടുക്കാം": "Edukkaam", "ഓട്ടോ": "Otto", "ടോക്കൺ": "Tokkan", "ഇപ്പോൾ": "Ippol",
  "ഓട്ടോ സ്റ്റാൻഡ്": "Otto staandu", "കാക്കനാട്": "Kaakkanaadu", "മീറ്റർ": "Meettar", "ഫോർട്ട് കൊച്ചി": "Forttu kocchi",
  "ಒಂದು ಕಾಫಿ": "Ondu kaafi", "ಇಪ್ಪತ್ತು ರೂಪಾಯಿ": "Ippatthu roopaayi", "ಏನು ಬೇಕು?": "Enu beku?", "ಸಕ್ಕರೆ ಕಡಿಮೆ": "Sakkare kadime", "ಹಣ್ಣು": "Hannu",
};
for (const [t, r] of Object.entries(known)) assert.equal(roman(t), r);
for (const lang of CITY_IDS) {
  const c = CITIES[lang], street = STREET[lang];
  assert.deepEqual([...street].sort(), Object.keys(PLACES[lang]).sort(), `${lang}: every place stands on the street once`);
  assert.equal(c.sign.text, PLACES[lang][street[0]].sign[0], "the opening demo is the first shop");
  const yard = ["bus", "auto", "petrol"].filter((id) => street.includes(id)); assert.equal(street.join().includes(yard.join()), true, "bus, auto and petrol stand together");
  assert.equal(c.letters.map((l) => l.glyph).join(""), c.sign.text, "letters must build the sign");
  for (const id of [...[...c.letters, c.extra].map((l) => "l-" + l.id), ...c.phrases.map((p) => "p-" + p.id), "sign", "greeting", "reply"]) assert(existsSync(`public/audio/${lang}/${id}.mp3`), `${lang} ${id} audio missing`);
  assert(reads(c.sign.text + ".", c.sign.text) && !reads("", c.sign.text) && !reads(c.greeting.text, c.sign.text));
  for (const [chunk, b] of allBeats(lang)) {
    assert(existsSync(`public/audio/${lang}/${beatClip(chunk)}.mp3`), `${lang} ${chunk} audio missing`);
    // Only whole syllables are ever asked, against two others that look and sound different.
    assert(kindOf(chunk[0]) !== "mark", `${lang} ${chunk} starts with a bare sign`);
    for (let n = 0; n < 5; n++) {
      const all = [b, ...nearMisses(b.text, b.i, lang)];
      assert(all.length === 3 && new Set(all.map((x) => x.sound)).size === 3 && new Set(all.map((x) => x.chunk)).size === 3, `${lang} ${chunk} needs three different answers: ${all.map((x) => x.chunk + " " + x.sound)}`);
    }
  }
  for (const id of street) {
    const p = PLACES[lang][id];
    const list = pricesOf(id, p), names = list.map((x) => x[0].toLowerCase());
    assert(new Set(names).size === names.length && list.every((x) => x[1] > 0), `${lang} ${id} lists a price twice`);
    const redo = plan(lang, id, () => false, [5, 2, 4]).asks;
    assert.deepEqual([...redo].sort(), [2, 4, 5], `${lang} ${id} must ask missed labels again`);
    const l = plan(lang, id, () => false), taught = [...l.sign, ...l.words.flatMap((w) => w.units)];
    for (const w of [p.sign, ...p.words]) assert.equal(beatsOf(w[0]).map((b) => b.piece).join(""), pieces(w[0]).map((x) => x.text).join(""), "a lesson walks through every syllable");
    assert(new Set(taught).size === taught.length, "a syllable is new once per visit");
    for (const t of [p.sign, ...l.asks.map((i) => p.words[i]), ...l.aloud.map((i) => p.words[i])]) assert(pieces(t[0]).every((x) => taught.includes(x.text)), `${lang} ${id} asks for ${t[0]} before teaching it`);
    assert(!plan(lang, id, () => true).words.length && new Set(l.asks).size === 3 && new Set(l.aloud).size === 2);
    assert.deepEqual([p.words.length, p.board.length, p.goals.length, p.asks.length], [6, 5, 3, 2], `${lang} ${id} shape`);
    assert(p.asks.every(([row]) => p.board[row]) && (!p.prices || p.prices.length === 5), `${lang} ${id} board`);
    for (const f of ["sign", "greet", "back", ...p.words.map((_, i) => "w" + i), ...p.board.map((_, i) => "b" + i), ...p.goals.map((_, i) => "g" + i)]) assert(existsSync(`public/audio/${lang}/${id}/${f}.mp3`), `${lang} ${id} ${f} audio missing`);
    for (const [k, w] of [["sign", p.sign], ...p.words.map((w, i) => ["w" + i, w]), ...p.board.map((w, i) => ["b" + i, w])]) pieces(w[0]).forEach((_, i) => {
      const f = soFarClip(w[0], `${id}/${k}`, i);
      assert(existsSync(`public/audio/${lang}/${f}.mp3`), `${lang} ${f} audio missing (${soFar(w[0], i)})`);
    });
    for (const line of [p.sign, ...p.words, ...p.board]) {
      assert(line.length === 3 && line.every((t) => t.trim()), `${lang} ${id} has an empty line`);
      assert.equal(pieces(line[0]).map((x) => x.text).join(""), line[0].normalize("NFC").replace(/[\s\u200b-\u200d]/g, ""), "pieces must rebuild the word");
    }
    for (const w of p.words) for (const o of p.words) assert.equal(reads(o[0], w[0]), o === w, `${lang} ${id}: hearing ${o[0]} for ${w[0]}`);
  }
  for (const l of [c.greeting, c.demoReply, ...c.phrases, c.sign]) console.log(lang, l.text, "|", roman(l.text), "| content says", l.roman);
}
assert.deepEqual([0, 1, 2].map((i) => soFar("പ്ലേറ്റ് ഷവർമ", i)), ["പ്ലേ", "പ്ലേറ്റ്", "ഷ"], "a letter is heard in its own word, never as a made-up atta");
assert.deepEqual(beatsOf("മെഡിക്കൽ സ്റ്റോർ").map((b) => b.chunk), ["മെ", "ഡി", "ഡിക്കൽ", "സ്റ്റോർ"]);
assert(family("െ", "ml", "മ", () => false).length > 1);
assert.deepEqual(partsOf("സ്റ്റ"), ["സ", "റ്റ"]);

// The other scripts the app can already read: each piece has a sound, the pieces rebuild the word, and nothing is asked that cannot be said.
const scripts = {
  "नमकीन": ["na", "m", "kee", "n"], "मिठाई की दुकान": ["mi", "thaa", "ee", "kee", "du", "kaa", "n"], "दोस्त": ["do", "st"], "मित्र": ["mi", "tra"], "फ़ोन": ["fo", "n"], "वडा पाव": ["va", "daa", "paa", "v"],
  "মিষ্টি": ["mi", "shti"], "রসগোল্লা": ["ro", "so", "go", "llaa"], "ਲੱਸੀ": ["la", "ssee"], "ਕੁਲਚਾ": ["ku", "l", "chaa"], "ફાફડા": ["phaa", "ph", "daa"], "ଦହିବରା": ["da", "hi", "ba", "raa"],
  "சாப்பாடு": ["saap", "paa", "du"], "பூக்கடை": ["pook", "ka", "dai"], "தங்கம்": ["thang", "gam"], "இட்லி": ["it", "li"], "ఇడ్లీ": ["i", "dlee"], "టిఫిన్": ["ti", "fi", "n"],
};
for (const [t, sounds] of Object.entries(scripts)) {
  assert.deepEqual(pieces(t).map((p) => p.sound), sounds, t);
  assert.equal(pieces(t).map((p) => p.text).join(""), t.normalize("NFC").replace(/ /g, ""), t);
  for (const p of pieces(t)) assert.equal(unitsOf(p.text).join(""), p.text, t);
  for (const b of beatsOf(t)) assert(/[aeiou]/.test(b.sound) && kindOf(b.chunk[0]) !== "mark", `${t}: ${b.chunk} cannot be said`);
}
assert.deepEqual(unitsOf("சட்"), ["ச", "ட்"]); assert.deepEqual(unitsOf("फ़ो"), ["फ़".normalize("NFC"), "ो"]);
assert.equal(deva(pieces("பூக்கடை").map((p) => p.said).join("")), "पूक्कडै"); assert.equal(deva("ਕੁਲਚਾ"), "कुलचा");
assert.deepEqual(signLines("मिठाई की दुकान।\nSWEETS", "deva"), ["मिठाई की दुकान"]);
assert(says("ಒಟ್ಟು 3,500 ರೂಪಾಯಿ", 3500) && !says("ಒಟ್ಟು 1200 ರೂಪಾಯಿ", 200) && !says("ಒಟ್ಟು ಮುನ್ನೂರು", 200));
console.log("all rules pass");
