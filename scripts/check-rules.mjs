// Free, offline checks: npm run check
import assert from "node:assert";
import { existsSync } from "node:fs";
import { roman, pieces } from "../worker/roman.ts";
import { echoes, reads } from "../worker/match.ts";
import { kannada, spoken } from "../worker/speak.ts";
import { signLines } from "../worker/sign.ts";
import { charges, pricesOf, totalOf, says } from "../worker/prices.ts";
import { VOICES, passerClips, someoneStops, storiesIn, wordsFrom } from "../content/passers.ts";
import { DAYS, daySign, dayOf, signFor } from "../content/daily.ts";
import { ERRANDS, nextErrand } from "../content/errands.ts";
import { PLACES, STREET } from "../content/places.ts";
import { CITIES, CITY_IDS } from "../content/cities.ts";
import { LIVE, talksIn } from "../content/talks.ts";
import { allBeats, beatClip, beatsOf, deva, family, kindOf, nearMisses, partsOf, plan, soFar, soFarClip, unitsOf, unread } from "../src/letters.ts";
assert.deepEqual(signLines("കണ്ണടകൾക്ക്\nദേവി\nഒപ്റ്റിക്കൽസ്\nവർക്കല Ph:600622", "mlym"), ["കണ്ണടകൾക്ക്", "ദേവി", "ഒപ്റ്റിക്കൽസ്", "വർക്കല"]);
assert.deepEqual(signLines("Taxi / Bus\nटैक्सी\nಹೊರಗೆ", "knda"), ["ಹೊರಗೆ"]);
assert.deepEqual(signLines("INDIA MILK BAR 24", "knda"), []);
const bakery = pricesOf("bakery", PLACES.ml.bakery), full = (l, name) => l.find((x) => x[0].startsWith(name))[0], sweets = pricesOf("sweets", PLACES.hi.sweets);
assert.equal(totalOf("Egg puff x2", bakery).total, 40);
assert.equal(totalOf(`${full(bakery, "Egg puff")} x3; ${full(bakery, "Halwa")} x0.5`, bakery).total, 100);
assert.equal(totalOf("Kaju katli, quarter kilo x2; hot samosa x2", sweets).total, 530); assert.equal(totalOf("Kaju katli x2, Hot samosa x2", sweets).total, 530);
assert.equal(totalOf("Grapes x0.5", [["Grapes, one kilo", 120], ["Lemon, one kilo", 80]]).total, 60);
assert.equal(totalOf("Golgappe x2; Cold jaljeera drink (ठंडा जलजीरा) x1", pricesOf("chaat", PLACES.hi.chaat)).total, 80);
for (const [h, t] of [["ത്രിപുണിതൊറ", "തൃപ്പൂണിത്തുറ"], ["വയറ്റില്", "വൈറ്റില"], ["വൈപ്പ്", "വായ്പ"]]) assert(reads(h, t), `${h} should pass for ${t}`);
for (const [h, t] of [["കായ", "ചായ"], ["വൈക്കം", "വൈറ്റില"], ["വായന", "വായ്പ"], ["മാമ്പൂ", "മാമ്പഴം"], ["ಬಾಳೆ", "ಬಾಳೆಹಣ್ಣು"], ["आम", "आलू"]]) assert(!reads(h, t), `${h} should not pass for ${t}`);
for (const ps of Object.values(PLACES)) for (const p of Object.values(ps)) { const all = [p.sign, ...p.words].map((x) => x[0]); for (const x of all) for (const y of all) assert(x.includes(y) || !reads(x, y), `${x} passes for ${y}`); }
assert(echoes("एक प्लेट गोलगप्पे चाहिए।", "एक प्लेट गोलगप्पे दीजिए") && !echoes("एक आलू टिक्की", "एक प्लेट गोलगप्पे दीजिए"));
globalThis.Audio ??= class {};
const { voiced } = await import("../src/voice.ts"), hum = (secs, level) => Array.from({ length: secs * 16000 }, (_, i) => Math.sin(i / 3) * level);
for (const quiet of [hum(3, 0), hum(3, 0.002), hum(0.5, 0), [...hum(1, 0), ...hum(0.03, 0.3), ...hum(1, 0)]]) assert(!voiced(Float32Array.from(quiet), 16000), "silence would be sent");
for (const speech of [hum(0.3, 0.1), [...hum(1, 0.001), ...hum(0.25, 0.02), ...hum(1, 0.001)], [...hum(1, 0.01), ...hum(0.4, 0.05), ...hum(1, 0.01)]]) assert(voiced(Float32Array.from(speech), 16000), "speech would be dropped");
// The microphone stops by itself: after a slow word with gaps, never inside it, and never on a click, a hum or silence.
const { listener } = await import("../src/voice.ts"), hears = (...parts) => { const ear = listener(); let t = 0; const out = []; for (const [secs, level] of parts) for (let i = 0; i < secs * 20; i++) { t += 0.05; const why = ear(level, 0.05); if (why) out.push(why + Math.round(t)); } return out.join(); };
assert.equal(hears([2, 0.001], [0.4, 0.1], [1.2, 0.001], [0.5, 0.08], [1.2, 0.001], [0.4, 0.1], [3, 0.001]), "voice2,done7");
assert.equal(hears([0.6, 0.1], [2, 0.002]), "voice0,done2", "speaking at once is heard");
assert.equal(hears([1, 0.012], [0.5, 0.1], [0.05, 0.012], [0.4, 0.1], [2, 0.012]), "voice1,done3", "a fan in the room");
assert.equal(hears([12, 0.001]), "nobody10"); assert.equal(hears([1, 0.012], [0.05, 0.3], [11, 0.012]), "nobody10", "a click is not a voice");
assert(charges("120 a kilo, so 60 rupees", 60) && !charges("3,500 each, so 7,000 for two", 3500));
assert(!totalOf("", bakery) && !totalOf("Cement x1", bakery));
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
    // Eight exchanges, each heard, understood and answered; no two lines from the same person may mean the same thing here.
    const talks = talksIn(lang, id), theirs = talks.flatMap((t) => (t.who === "them" ? [t.lines[0]] : t.lines.slice(1)));
    assert.equal(talks.length, 8, `${lang} ${id} exchanges`);
    assert(new Set(talks.map((t) => t.audio)).size === 8 && new Set(theirs.map((l) => l[1])).size === theirs.length && new Set(theirs.map((l) => l[2])).size === theirs.length, `${lang} ${id} has two lines with one meaning`);
    assert(talks.slice(0, LIVE).some((t) => t.who === "them") && talks.slice(0, LIVE).some((t) => t.who === "you"), `${lang} ${id} needs questions both ways`);
    for (const t of talks) t.lines.forEach((l, i) => { assert(l.length === 3 && l.every((x) => x.trim()) && roman(l[0]), `${lang} ${id} ${t.audio} is empty`); assert(existsSync(`public/audio/${lang}/${t.audio}-${i}.mp3`), `${lang} ${t.audio}-${i} audio missing`); });
    assert.equal(unread(lang, id, () => false).length, 11); assert.equal(unread(lang, id, () => true).length, 0);
    for (const b of p.board) for (const x of beatsOf(b[0])) assert(allBeats(lang).has(x.chunk), `${lang} ${id}: ${x.chunk} on the board has no sound`);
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
for (let n = 0; n < 9; n++) for (const [chunk, b] of allBeats("hi")) assert(nearMisses(b.text, b.i, "hi").every((x) => /^[^aeiou]{0,4}[aeiou]/.test(x.sound) && !/^(rm|sn|kn)/.test(x.sound)), `${chunk}: a wrong answer nobody could say`);
assert(family("െ", "ml", "മ", () => false).length > 1);
assert.deepEqual(partsOf("സ്റ്റ"), ["സ", "റ്റ"]);

// Everyone who stops you has their lines and voices in every city, and only one of three answers is what they said.
for (const lang of CITY_IDS) {
  for (const { id, text, who } of passerClips(lang)) assert(text?.trim() && VOICES[lang][who] && existsSync(`public/audio/${lang}/${id}.mp3`), `${lang} ${id} is missing`);
  for (const { line, not } of storiesIn(lang)) assert(new Set([line, ...not].map((l) => l[1])).size === 3 && new Set([line, ...not].map((l) => l[2])).size === 3);
  for (const id of STREET[lang]) { const w = wordsFrom(lang, [id]); assert(w.length >= 5 && new Set(w.map((k) => k.word[2])).size === w.length, `${lang} ${id} needs five different words after one visit`); }
}
// A sign a day, each spoken syllable by syllable; errands only go to places on that street, and ask for a label that is there.
for (const lang of CITY_IDS) {
  for (const { id } of DAYS) { const t = daySign(lang, id)[0]; assert(existsSync(`public/audio/${lang}/day/${id}.mp3`), `${lang} day ${id} audio missing`); pieces(t).forEach((_, i) => assert(existsSync(`public/audio/${lang}/${soFarClip(t, `day/${id}`, i)}.mp3`), `${lang} day ${id} audio missing (${soFar(t, i)})`)); }
  for (const e of ERRANDS[lang]) for (const x of e.stops) assert(STREET[lang].includes(x.place) && PLACES[lang][x.place].words[x.item] && x.en && x.hi, `${lang} ${e.id} ${x.place}`);
  assert.equal(new Set(ERRANDS[lang].map((e) => e.id)).size, ERRANDS[lang].length);
  assert(!nextErrand(lang, STREET[lang].slice(0, 2), []).missing, `${lang}: the first errand is ready after two shops`);
  assert.equal(nextErrand(lang, STREET[lang], ERRANDS[lang].map((e) => `${lang}:${e.id}`)), null);
}
assert.equal(new Set(Array.from({ length: 7 }, (_, i) => signFor(20000 + i).id)).size, 7);
assert.equal(dayOf(new Date(2026, 11, 28, 23, 59)) + 1, dayOf(new Date(2026, 11, 29, 0, 1)));
assert.deepEqual([1, 2, 3, 4].map(someoneStops), [true, false, true, false]);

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
assert.deepEqual([12, 20, 35, 43, 90, 99, 100, 120, 200, 900, 1000, 3500].map(kannada), ["ಹನ್ನೆರಡು", "ಇಪ್ಪತ್ತು", "ಮೂವತ್ತೈದು", "ನಲವತ್ತಮೂರು", "ತೊಂಬತ್ತು", "ತೊಂಬತ್ತೊಂಬತ್ತು", "ನೂರು", "ನೂರ ಇಪ್ಪತ್ತು", "ಇನ್ನೂರು", "ಒಂಬೈನೂರು", "ಒಂದು ಸಾವಿರ", "ಮೂರು ಸಾವಿರದ ಐನೂರು"]);
assert.equal(spoken("kn-IN", "ಜಾಸ್ತಿ ಆಯ್ತು, 100ಕ್ಕೆ ಬರ್ತೀರಾ? 3,500 ರೂಪಾಯಿ."), "ಜಾಸ್ತಿ ಆಯ್ತು, ನೂರಕ್ಕೆ ಬರ್ತೀರಾ? ಮೂರು ಸಾವಿರದ ಐನೂರು ರೂಪಾಯಿ."); assert.equal(spoken("ml-IN", "120 രൂപ"), "120 രൂപ");
console.log("all rules pass");
