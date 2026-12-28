import type { City, Text } from "./places.ts";

// Notices you meet everywhere: on gates, in hospitals, outside temples. One a day, so a week brings all seven.
export type DayId = "parking" | "smoking" | "dog" | "quiet" | "shoes" | "exit" | "closed";
export const DAYS: { id: DayId; en: string; hi: string; where: string }[] = [
  { id: "parking", en: "No parking", hi: "गाड़ी खड़ी करना मना है", where: "Painted on gates and compound walls." },
  { id: "shoes", en: "Leave your footwear outside", hi: "जूते-चप्पल बाहर उतारें", where: "At temples, clinics and many homes." },
  { id: "exit", en: "Way out", hi: "बाहर जाने का रास्ता", where: "In stations, hospitals and big shops." },
  { id: "dog", en: "Beware of the dog", hi: "कुत्ते से सावधान", where: "On house gates." },
  { id: "quiet", en: "Please keep quiet", hi: "शांति बनाए रखें", where: "In hospitals and libraries." },
  { id: "smoking", en: "No smoking", hi: "धूम्रपान मना है", where: "In offices, buses and waiting rooms." },
  { id: "closed", en: "Closed today", hi: "आज बंद है", where: "On shutters and office doors." },
];
const SAYS: Partial<Record<City, Record<DayId, string>>> = {
  ml: { parking: "പാർക്കിംഗ് പാടില്ല", shoes: "ചെരുപ്പ് പുറത്തിടുക", exit: "പുറത്തേക്ക്", dog: "നായ ഉണ്ട് സൂക്ഷിക്കുക", quiet: "നിശ്ശബ്ദത പാലിക്കുക", smoking: "പുകവലി പാടില്ല", closed: "ഇന്ന് അവധി" },
  kn: { parking: "ವಾಹನ ನಿಲ್ಲಿಸಬೇಡಿ", shoes: "ಚಪ್ಪಲಿ ಹೊರಗೆ ಬಿಡಿ", exit: "ಹೊರಗೆ", dog: "ನಾಯಿ ಇದೆ ಎಚ್ಚರಿಕೆ", quiet: "ನಿಶ್ಶಬ್ದವಾಗಿರಿ", smoking: "ಧೂಮಪಾನ ನಿಷೇಧ", closed: "ಇಂದು ರಜೆ" },
  hi: { parking: "गाड़ी खड़ी करना मना है", shoes: "जूते बाहर उतारें", exit: "निकास", dog: "कुत्ते से सावधान", quiet: "शांति बनाए रखें", smoking: "धूम्रपान मना है", closed: "आज दुकान बंद है" },
  ta: { parking: "வாகனம் நிறுத்தாதீர்", shoes: "காலணிகளை வெளியே விடவும்", exit: "வெளியே", dog: "நாய் ஜாக்கிரதை", quiet: "அமைதி காக்கவும்", smoking: "புகை பிடிக்காதீர்", closed: "இன்று விடுமுறை" },
  te: { parking: "వాహనాలు నిలపరాదు", shoes: "చెప్పులు బయట విడవండి", exit: "బయటకు", dog: "కుక్క ఉంది జాగ్రత్త", quiet: "నిశ్శబ్దం పాటించండి", smoking: "పొగ త్రాగరాదు", closed: "ఈరోజు సెలవు" },
};
export const daySign = (city: City, id: DayId): Text => { const d = DAYS.find((x) => x.id === id)!; return [SAYS[city]![id], d.en, d.hi]; };
/** Days since 1970 where you are, so the sign changes at your own midnight. */
export const dayOf = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 864e5);
export const signFor = (day: number) => DAYS[((day % 7) + 7) % 7]!;
