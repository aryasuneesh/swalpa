// Creates saved audio for fixed lines. Skips files that exist, so reruns cost nothing.
// After changing a line, name its clip to record it again: npm run audio -- ml/bakery/g2
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { SarvamAIClient } from "sarvamai";
import { CITIES, CITY_IDS } from "../content/cities.ts";
import { PLACES } from "../content/places.ts";
import { talksIn } from "../content/talks.ts";
import { DAYS, daySign } from "../content/daily.ts";
import { VOICES, passerClips } from "../content/passers.ts";
import { allBeats, allUnits, beatClip, clipOf, kindOf, soFar, soFarClip, standsAlone } from "../src/letters.ts";
import { pieces } from "../worker/roman.ts";
import { spoken } from "../worker/speak.ts";
const redo = process.argv.slice(2);
const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY, maxRetries: 0, timeoutInSeconds: 30 });
const dry = redo.includes("--count"); // shows what would be recorded, and what it costs
let chars = 0;
await Promise.all(CITY_IDS.map(async (lang) => {
  const c = CITIES[lang];
  const lines = [
    ...[...c.letters, c.extra].map((l) => ({ id: "l-" + l.id, text: l.say, speaker: c.teacher, pace: 0.85 })),
    ...allUnits(lang).filter((u) => kindOf(u) === "letter" && standsAlone(u)).map((u) => ({ id: clipOf(u), text: u, speaker: c.teacher, pace: 0.85 })),
    ...[...allBeats(lang).keys()].map((t) => ({ id: beatClip(t), text: t, speaker: c.teacher, pace: 0.85 })),
    { id: "sign", text: c.sign.text, speaker: c.teacher, pace: 0.85 },
    ...c.phrases.map((p) => ({ id: "p-" + p.id, text: p.text, speaker: c.teacher, pace: 0.9 })),
    { id: "greeting", text: c.greeting.text, speaker: c.voice, pace: 1 },
    { id: "reply", text: c.demoReply.text, speaker: c.voice, pace: 1 },
    ...Object.entries(PLACES[lang]).flatMap(([id, p]) => [
      { id: `${id}/sign`, text: p.sign[0], speaker: c.teacher, pace: 0.85 },
      ...p.words.map((w, i) => ({ id: `${id}/w${i}`, text: w[0], speaker: c.teacher, pace: 0.85 })),
      // each word again, one piece longer at a time
      ...[["sign", p.sign[0]], ...p.words.map((w, i) => ["w" + i, w[0]]), ...p.board.map((w, i) => ["b" + i, w[0]])].flatMap(([k, t]) => pieces(t).map((_, i) => ({ id: soFarClip(t, `${id}/${k}`, i), text: soFar(t, i), speaker: c.teacher, pace: 0.85 }))).filter((l) => /-\d+$/.test(l.id)),
      ...p.board.map((w, i) => ({ id: `${id}/b${i}`, text: w[0], speaker: c.teacher, pace: 0.9 })),
      { id: `${id}/greet`, text: p.greet[0], speaker: c.voice, pace: 1 },
      { id: `${id}/back`, text: p.back[0], speaker: c.voice, pace: 1 },
      ...p.goals.map((w, i) => ({ id: `${id}/g${i}`, text: w[0], speaker: c.teacher, pace: 0.9 })),
    ]),
    ...DAYS.flatMap(({ id }) => { const t = daySign(lang, id)[0]; return [{ id: `day/${id}`, text: t }, ...pieces(t).map((_, i) => ({ id: soFarClip(t, `day/${id}`, i), text: soFar(t, i) })).filter((l) => l.id !== `day/${id}`)].map((l) => ({ ...l, speaker: c.teacher, pace: 0.85 })); }),
    // Shared exchanges turn up in many places but are recorded once.
    ...new Map(Object.keys(PLACES[lang]).flatMap((id) => talksIn(lang, id)).flatMap((t) => t.lines.map((l, i) => [`${t.audio}-${i}`, { id: `${t.audio}-${i}`, text: l[0], speaker: (t.who === "them") === (i === 0) ? c.voice : c.teacher, pace: 0.95 }]))).values(),
    ...passerClips(lang).map((l) => ({ ...l, speaker: VOICES[lang][l.who][0], pace: VOICES[lang][l.who][1] })),
  ].filter((l) => redo.includes(`${lang}/${l.id}`) || !existsSync(`public/audio/${lang}/${l.id}.mp3`));
  if (dry) { chars += lines.reduce((n, l) => n + l.text.length, 0); return console.log(lang, lines.length, "clips"); }
  for (const id of ["u", "s", "talk", "pass", "day", ...Object.keys(PLACES[lang])]) mkdirSync(`public/audio/${lang}/${id}`, { recursive: true });
  await Promise.all([0].map(async () => { for (let l; (l = lines.shift());) {
    const out = `public/audio/${lang}/${l.id}.mp3`;
    let r;
    while (!r) {
      try { r = await client.textToSpeech.convert({ model: "bulbul:v4-flash", language_code: c.code, text: spoken(c.code, l.text).replace(/([क-ह]़?)ं$/, "$1न"), speaker: l.speaker, pace: l.pace, output_audio_codec: "mp3" }); }
      catch (e) { if (e.statusCode !== 429) throw e; await new Promise((ok) => setTimeout(ok, 20000)); } // over the rate limit: wait, then carry on
    }
    writeFileSync(out, Buffer.from(r.audios[0], "base64"));
    chars += l.text.length;
  } }));
}));
console.log(`${dry ? "would voice" : "voiced"} ${chars} characters, about Rs ${((chars / 1000) * 2).toFixed(2)}`);
