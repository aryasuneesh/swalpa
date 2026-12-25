// Creates saved audio for fixed lines. Skips files that exist, so reruns cost nothing.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { SarvamAIClient } from "sarvamai";
const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY, maxRetries: 2, timeoutInSeconds: 30 });
let chars = 0;
await Promise.all(["ml", "kn"].map(async (lang) => {
  const c = JSON.parse(readFileSync(`content/${lang}.json`, "utf8"));
  mkdirSync(`public/audio/${lang}`, { recursive: true });
  const lines = [
    ...c.letters.map((l) => ({ id: "l-" + l.id, text: l.say, speaker: c.teacher, pace: 0.85 })),
    { id: "sign", text: c.sign.text, speaker: c.teacher, pace: 0.85 },
    ...c.phrases.map((p) => ({ id: "p-" + p.id, text: p.text, speaker: c.teacher, pace: 0.9 })),
    { id: "greeting", text: c.greeting.text, speaker: c.voice, pace: 1 },
    { id: "reply", text: c.demoReply.text, speaker: c.voice, pace: 1 },
  ];
  for (const l of lines) {
    const out = `public/audio/${lang}/${l.id}.mp3`;
    if (existsSync(out)) continue;
    const r = await client.textToSpeech.convert({ model: "bulbul:v4-flash", language_code: c.code, text: l.text, speaker: l.speaker, pace: l.pace, output_audio_codec: "mp3" });
    writeFileSync(out, Buffer.from(r.audios[0], "base64"));
    chars += l.text.length;
  }
}));
console.log(`voiced ${chars} characters, about Rs ${((chars / 1000) * 2).toFixed(2)}`);
