// Creates saved audio for fixed lines. Skips files that exist, so reruns cost nothing.
// After changing a line, name its clip to record it again: npm run audio -- ml/bakery/g2
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { SarvamAIClient } from "sarvamai";
import { PLACES } from "../content/places.ts";
import { allUnits, clipOf, sayOf } from "../src/letters.ts";
const redo = process.argv.slice(2);
const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY, maxRetries: 2, timeoutInSeconds: 30 });
let chars = 0;
await Promise.all(["ml", "kn"].map(async (lang) => {
  const c = JSON.parse(readFileSync(`content/${lang}.json`, "utf8"));
  const lines = [
    ...c.letters.map((l) => ({ id: "l-" + l.id, text: l.say, speaker: c.teacher, pace: 0.85 })),
    ...allUnits(lang).map((u) => ({ id: clipOf(u), text: sayOf(u), speaker: c.teacher, pace: 0.85 })),
    { id: "sign", text: c.sign.text, speaker: c.teacher, pace: 0.85 },
    ...c.phrases.map((p) => ({ id: "p-" + p.id, text: p.text, speaker: c.teacher, pace: 0.9 })),
    { id: "greeting", text: c.greeting.text, speaker: c.voice, pace: 1 },
    { id: "reply", text: c.demoReply.text, speaker: c.voice, pace: 1 },
    ...Object.entries(PLACES[lang]).flatMap(([id, p]) => [
      { id: `${id}/sign`, text: p.sign[0], speaker: c.teacher, pace: 0.85 },
      ...p.words.map((w, i) => ({ id: `${id}/w${i}`, text: w[0], speaker: c.teacher, pace: 0.85 })),
      ...p.board.map((w, i) => ({ id: `${id}/b${i}`, text: w[0], speaker: c.teacher, pace: 0.9 })),
      { id: `${id}/greet`, text: p.greet[0], speaker: c.voice, pace: 1 },
      { id: `${id}/back`, text: p.back[0], speaker: c.voice, pace: 1 },
      ...p.goals.map((w, i) => ({ id: `${id}/g${i}`, text: w[0], speaker: c.teacher, pace: 0.9 })),
    ]),
  ].filter((l) => redo.includes(`${lang}/${l.id}`) || !existsSync(`public/audio/${lang}/${l.id}.mp3`));
  for (const id of ["u", ...Object.keys(PLACES[lang])]) mkdirSync(`public/audio/${lang}/${id}`, { recursive: true });
  // Three at a time per city keeps well inside the rate limit.
  await Promise.all([0, 1, 2].map(async () => { for (let l; (l = lines.shift());) {
    const out = `public/audio/${lang}/${l.id}.mp3`;
    const r = await client.textToSpeech.convert({ model: "bulbul:v4-flash", language_code: c.code, text: l.text, speaker: l.speaker, pace: l.pace, output_audio_codec: "mp3" });
    writeFileSync(out, Buffer.from(r.audios[0], "base64"));
    chars += l.text.length;
  } }));
}));
console.log(`voiced ${chars} characters, about Rs ${((chars / 1000) * 2).toFixed(2)}`);
