// Real calls through the local server (about Rs 5): orders, chats, then asks the price, several times over.
import assert from "node:assert";
const url = process.env.API ?? "http://localhost:8787";
const runs = Number(process.argv[2] ?? 3);
const only = process.argv[3]; // e.g. kn/tea
const cases = [
  ["ml", "bakery", ["രണ്ട് മുട്ട പഫ്സ് തരൂ", "ഇത് ഇന്നത്തെയാണോ?", "എത്രയായി?"], 40],
  ["ml", "tea", ["മൂന്ന് ചായ", "എത്രയായി?"], 36],
  ["ml", "fruit", ["അര കിലോ മുന്തിരി", "എത്രയായി?"], 60],
  ["ml", "vegetable", ["ഒരു കിലോ തക്കാളി", "കറിവേപ്പില തരൂ", "ആകെ എത്രയായി?"], 50],
  ["ml", "bus", ["ഒരു ആലുവ ടിക്കറ്റ്", "ടിക്കറ്റ് എത്രയാ?"], 28],
  ["kn", "bakery", ["ಎರಡು ಮೊಟ್ಟೆ ಪಫ್ ಕೊಡಿ", "ಇದು ಇವತ್ತಿನದಾ?", "ಎಷ್ಟಾಯ್ತು?"], 50],
  ["kn", "tea", ["ಒಂದು ಕಾಫಿ ಕೊಡಿ", "ಸಕ್ಕರೆ ಕಡಿಮೆ", "ಎಷ್ಟಾಯ್ತು?"], 20],
  ["ml", "shawarma", ["ഒരു ചിക്കൻ ഷവർമ", "എരിവ് കുറച്ചു മതി", "എത്രയായി?"], 100],
  ["kn", "thindi", ["ಎರಡು ಮಸಾಲೆ ದೋಸೆ ಕೊಡಿ", "ಎಷ್ಟಾಯ್ತು?"], 140],
  ["kn", "milk", ["ಎರಡು ಲೀಟರ್ ಹಾಲು ಕೊಡಿ", "ಎಷ್ಟಾಯ್ತು?"], 92],
  ["kn", "chips", ["ಅರ್ಧ ಕೆಜಿ ಆಲೂಗಡ್ಡೆ ಚಿಪ್ಸ್ ಕೊಡಿ", "ಎಷ್ಟಾಯ್ತು?"], 200],
  ["kn", "jewellery", ["ಒಂದು ಜೊತೆ ಬೆಳ್ಳಿ ಕಾಲ್ಗೆಜ್ಜೆ ಕೊಡಿ", "ಎಷ್ಟಾಯ್ತು?"], 3500],
  ["hi", "sweets", ["आधा किलो काजू कतली दीजिए", "दो समोसे भी दे दीजिए", "कितना हुआ?"], 530],
  ["hi", "chaat", ["दो प्लेट गोलगप्पे दीजिए", "सूजी के दीजिए", "कितना हुआ?"], 60],
  ["hi", "chaat", ["एक प्लेट गोलगप्पे दीजिए", "पानी थोड़ा कम तीखा रखिए", "एक जलजीरा भी दीजिए", "कितना हुआ?"], 50],
  ["hi", "paratha", ["दो आलू पराठे दीजिए", "मक्खन थोड़ा ज़्यादा लगाइए", "एक मीठी लस्सी", "कितना हुआ?"], 150],
  ["kn", "juice", ["ಎರಡು ಕಲ್ಲಂಗಡಿ ಜ್ಯೂಸ್", "ಎಷ್ಟಾಯ್ತು?"], 80],
].filter(([city, place]) => !only || only === `${city}/${place}`);
const WORDS = { 20: "twenty", 28: "twenty-eight", 36: "thirty-six", 40: "forty", 50: "fifty", 60: "sixty", 80: "eighty", 92: "ninety-two", 100: "(one |a )?hundred", 140: "(one |a )?hundred (and )?forty", 200: "two hundred", 3500: "(3,500|three thousand,? five hundred)" };
let bad = 0;
const jobs = cases.flatMap((c) => Array.from({ length: runs }, () => c));
// Three at a time, and a pause when Sarvam says slow down: more than that hits its rate limit.
await Promise.all([0, 1, 2].map(async () => { for (let job; (job = jobs.shift());) {
  const [city, place, says, want] = job;
  const history = [];
  let r;
  for (const text of says) {
    const f = new FormData();
    for (const [k, v] of Object.entries({ city, place, text, history: JSON.stringify(history) })) f.set(k, v);
    for (let tries = 0; tries < 3; tries++) {
      r = await (await fetch(url + "/turn", { method: "POST", body: f, headers: { Origin: "http://localhost:5173" } })).json();
      if (r.error !== "busy") break;
      await new Promise((done) => setTimeout(done, 8000));
    }
    if (r.error) break;
    history.push({ role: "user", content: text }, { role: "assistant", content: r.line.text });
  }
  const said = (r.line?.meaning ?? "").toLowerCase().replace(/(ty) (\w)/g, "$1-$2");
  const last = said.replace(/(\d),(?=\d)/g, "$1").match(/\d+/g)?.at(-1);
  const ok = last ? last === String(want) : new RegExp(`\\b(${want}|${WORDS[want]})\\b`).test(said);
  if (!ok) bad++;
  console.log(ok ? "ok  " : "FAIL", city, place, want, "|", r.error ?? `${r.line.text} = ${r.line.meaning}`);
} }));
assert.equal(bad, 0, `${bad} wrong prices`);
