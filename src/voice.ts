const player = new Audio();
export function play(src: string) {
  player.src = src;
  return player.play().catch(() => {}); // blocked or muted: captions carry the meaning
}
export const clip = (city: string, id: string) => play(`${import.meta.env.BASE_URL}audio/${city}/${id}.mp3`);

const MAX_MS = 15_000;
export async function record(onLimit: () => void) {
  player.pause();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const type = ["audio/webm;codecs=opus", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 32_000 });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => parts.push(e.data);
  const ended = new Promise<Blob>((done) => (rec.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    clearTimeout(timer);
    done(new Blob(parts, { type: rec.mimeType }));
  }));
  rec.start();
  const timer = setTimeout(onLimit, MAX_MS);
  return () => {
    if (rec.state !== "inactive") rec.stop();
    return ended;
  };
}

export type Reply = { heard?: string; ok?: boolean; silent?: boolean; error?: string; audio?: string; line?: { text: string; roman: string; meaning: string; done: string[] } };
export async function ask(path: "/read" | "/turn", fields: Record<string, string>, audio?: Blob): Promise<Reply> {
  const api = import.meta.env.VITE_API;
  if (!api) return { error: "offline" };
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  if (audio) form.set("audio", new File([audio], audio.type.includes("mp4") ? "a.mp4" : "a.webm", { type: audio.type.split(";")[0] }));
  try {
    return await (await fetch(api + path, { method: "POST", body: form, signal: AbortSignal.timeout(25_000) })).json();
  } catch {
    return { error: "offline" };
  }
}
