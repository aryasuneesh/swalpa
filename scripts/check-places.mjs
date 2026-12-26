// Real calls through the local server for every place: npm run worker, then npm run check:places.
// "read" plays each saved label back (about Rs 2). "talk" types every goal (about Rs 10). "answer" says both replies to every
// question the shopkeeper asks, asks every question back, and checks that the next question is asked (about Rs 25).
import { readFileSync } from "node:fs";
import { META, PLACES } from "../content/places.ts";
import { LIVE, talksIn } from "../content/talks.ts";
const url = process.env.API ?? "http://localhost:8787";
const mode = process.argv[2] ?? "read";
const only = process.argv[3]?.split(","); // e.g. talk tea,kn/bus
const jobs = Object.entries(PLACES).flatMap(([city, ps]) => META.filter((m) => ps[m.id] && (!only || only.includes(m.id) || only.includes(`${city}/${m.id}`))).flatMap(({ id }) => mode === "read"
  ? ["sign", "w0", "w1", "w2", "w3", "w4", "w5"].map((word) => ({ city, place: id, word, want: word === "sign" ? ps[id].sign[0] : ps[id].words[word[1]][0] }))
  : mode === "answer" ? talksIn(city, id).slice(0, LIVE).flatMap((t, i) => (t.who === "them" ? t.lines.slice(1) : [t.lines[0]]).map((l) => ({ city, place: id, text: l[0], want: "g" + (i + 3), history: [{ role: "user", content: ps[id].goals[0][0] }, { role: "assistant", content: t.who === "them" ? t.lines[0][0] : ps[id].greet[0] }], done: "0", asked: t.who === "them" ? String(i + 3) : undefined })))
  : ps[id].goals.map((g, i) => ({ city, place: id, text: g[0], want: "g" + i, clip: mode === "say" && "g" + i }))));
const total = jobs.length;
let bad = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let j; (j = jobs.shift());) {
    const f = new FormData();
    f.set("city", j.city); f.set("place", j.place);
    if (j.word) { f.set("word", j.word); f.set("audio", new File([readFileSync(`public/audio/${j.city}/${j.place}/${j.word}.mp3`)], "a.mp3", { type: "audio/mpeg" })); }
    else if (j.clip) f.set("audio", new File([readFileSync(`public/audio/${j.city}/${j.place}/${j.clip}.mp3`)], "a.mp3", { type: "audio/mpeg" }));
    else f.set("text", j.text);
    if (j.history) { f.set("history", JSON.stringify(j.history)); f.set("done", j.done); if (j.asked) f.set("asked", j.asked); }
    let r;
    for (let tries = 0; tries < 3; tries++) {
      r = await (await fetch(url + (j.word ? "/read" : "/turn"), { method: "POST", body: f, headers: { Origin: "http://localhost:5173" } })).json();
      if (r.error !== "busy") break;
      await new Promise((done) => setTimeout(done, 6000));
    }
    const ok = j.word ? r.ok : r.line?.done.includes(j.want) && !r.lost; // a correct line must never puzzle the shopkeeper
    if (!ok) bad++;
    if (!ok || !j.word) console.log(ok ? "ok  " : "FAIL", j.city, j.place, j.want, "|", j.text ?? "", "|", r.error ?? (j.word ? r.heard : `${r.line.text} = ${r.line.meaning} [${r.line.done}]`));
  }
}));
console.log(mode, `${total - bad}/${total} passed`);
