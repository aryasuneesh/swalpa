import { PLACES, type City, type PlaceId, type Text } from "./places.ts";

// People who stop you on the pavement after a shop. They only ever use words from places you have already visited.
export type PasserId = "student" | "grandpa" | "cricket" | "auntie";
/** The order you meet them in. */
export const PASSERS: PasserId[] = ["student", "grandpa", "cricket", "auntie"];
export const WHO: Record<PasserId, { en: string; back: string; go: string; again: "her" | "him" }> = {
  student: { en: "A student with a backpack", back: "The student with the backpack", go: "Read it for her", again: "her" },
  grandpa: { en: "An old man out for a walk", back: "The old man", go: "Go on, tell me", again: "him" },
  cricket: { en: "A cricketer on his way home", back: "The cricketer", go: "Play", again: "him" },
  auntie: { en: "A woman doing her shopping", back: "The woman with the shopping list", go: "Look at her list", again: "her" },
};
type Row = [en: string, hi: string, ml: string, kn: string, ta: string, te: string];
const COLUMN: Partial<Record<City, number>> = { hi: 1, ml: 2, kn: 3, ta: 4, te: 5 };

const LINES: Record<PasserId, { hello: Row; again: Row; bye: Row }> = {
  student: {
    hello: ["One minute, I'm new here. What does this board say?", "एक मिनट, मैं यहाँ नई हूँ। इस बोर्ड पर क्या लिखा है?", "ഒരു മിനിറ്റ്, ഞാൻ ഇവിടെ പുതിയതാ. ഈ ബോർഡിൽ എന്താ എഴുതിയിരിക്കുന്നത്?", "ಒಂದು ನಿಮಿಷ, ನಾನು ಇಲ್ಲಿಗೆ ಹೊಸಬಳು. ಈ ಬೋರ್ಡ್ ಮೇಲೆ ಏನು ಬರೆದಿದೆ?", "ஒரு நிமிஷம், நான் ஊருக்குப் புதுசு. இந்த போர்டுல என்ன எழுதியிருக்கு?", "ఒక్క నిమిషం, నేను ఇక్కడికి కొత్త. ఈ బోర్డు మీద ఏం రాసి ఉంది?"],
    again: ["Hey, it's you again! This one is a bit harder. Can you help?", "अरे, आप फिर मिल गए! यह थोड़ा मुश्किल है। मदद करेंगे?", "ആഹാ, വീണ്ടും കണ്ടല്ലോ! ഇത് കുറച്ച് പാടാ. ഒന്നു സഹായിക്കാമോ?", "ಅರೆ, ಮತ್ತೆ ಸಿಕ್ಕಿದ್ರಲ್ಲ! ಇದು ಸ್ವಲ್ಪ ಕಷ್ಟ. ಹೆಲ್ಪ್ ಮಾಡ್ತೀರಾ?", "அட, மறுபடியும் பாத்துட்டோமே! இது கொஞ்சம் கஷ்டம். உதவி பண்றீங்களா?", "అరే, మళ్ళీ కలిశామే! ఇది కొంచెం కష్టం. సహాయం చేస్తారా?"],
    bye: ["Thank you so much! I'll learn to read too.", "बहुत शुक्रिया! मैं भी पढ़ना सीखूँगी।", "വളരെ നന്ദി! ഞാനും വായിക്കാൻ പഠിക്കും.", "ತುಂಬಾ ಥ್ಯಾಂಕ್ಸ್! ನಾನೂ ಓದೋದು ಕಲೀತೀನಿ.", "ரொம்ப நன்றி! நானும் படிக்கக் கத்துக்கறேன்.", "చాలా థాంక్స్! నేను కూడా చదవడం నేర్చుకుంటాను."],
  },
  grandpa: {
    hello: ["Shall I tell you something fun?", "एक मज़ेदार बात बताऊँ?", "ഒരു രസമുള്ള കാര്യം പറയട്ടെ?", "ಒಂದು ಮಜವಾದ ವಿಷಯ ಹೇಳ್ಲಾ?", "ஒரு சுவாரசியமான விஷயம் சொல்லட்டுமா?", "ఒక సరదా విషయం చెప్పనా?"],
    again: ["Good to see you again! Here is another one.", "फिर मिलकर अच्छा लगा! एक और बात सुनिए।", "വീണ്ടും കണ്ടതിൽ സന്തോഷം! ഒരു കാര്യം കൂടി പറയാം.", "ಮತ್ತೆ ಸಿಕ್ಕಿದ್ದು ಖುಷಿ ಆಯ್ತು! ಇನ್ನೊಂದು ವಿಷಯ ಹೇಳ್ತೀನಿ.", "மறுபடியும் பாத்ததுல சந்தோஷம்! இன்னொரு விஷயம் சொல்றேன்.", "మళ్ళీ కలవడం సంతోషం! ఇంకో విషయం చెప్తాను."],
    bye: ["Come again, I have more stories.", "फिर आइएगा, और भी किस्से हैं।", "ഇനിയും വരൂ, കഥകൾ വേറെയുമുണ്ട്.", "ಮತ್ತೆ ಬನ್ನಿ, ಇನ್ನೂ ಕಥೆಗಳಿವೆ.", "மறுபடியும் வாங்க, இன்னும் கதை இருக்கு.", "మళ్ళీ రండి, ఇంకా కథలు ఉన్నాయి."],
  },
  cricket: {
    hello: ["Shall we play a game? Read three words before the time runs out!", "एक खेल खेलें? समय ख़त्म होने से पहले तीन शब्द पढ़ने हैं!", "ഒരു കളി കളിച്ചാലോ? സമയം തീരുന്നതിനു മുമ്പ് മൂന്നു വാക്ക് വായിക്കണം!", "ಒಂದು ಆಟ ಆಡೋಣ್ವಾ? ಟೈಮ್ ಮುಗಿಯೋ ಮುಂಚೆ ಮೂರು ಪದ ಓದಬೇಕು!", "ஒரு விளையாட்டு விளையாடலாமா? டைம் முடியறதுக்குள்ள மூணு வார்த்தை படிக்கணும்!", "ఒక ఆట ఆడదామా? టైమ్ అయ్యేలోపు మూడు పదాలు చదవాలి!"],
    again: ["Another game? Four lines this time!", "फिर से खेलें? इस बार चार लाइनें!", "ഒന്നുകൂടി കളിച്ചാലോ? ഇത്തവണ നാലു വരി!", "ಇನ್ನೊಂದು ಆಟ ಆಡೋಣ್ವಾ? ಈ ಸಲ ನಾಲ್ಕು ಸಾಲು!", "இன்னொரு ஆட்டம் ஆடலாமா? இந்த தடவை நாலு வரி!", "ఇంకో ఆట ఆడదామా? ఈసారి నాలుగు లైన్లు!"],
    bye: ["Super! You read well!", "वाह! आप तो अच्छा पढ़ते हैं!", "അടിപൊളി! നന്നായി വായിക്കുന്നുണ്ടല്ലോ!", "ಸೂಪರ್! ಚೆನ್ನಾಗಿ ಓದ್ತೀರಾ!", "சூப்பர்! நல்லா படிக்கிறீங்க!", "సూపర్! బాగా చదువుతున్నారు!"],
  },
  auntie: {
    hello: ["I left my glasses at home. Will you read this list for me?", "चश्मा घर पर भूल आई। ज़रा यह लिस्ट पढ़ देंगे?", "കണ്ണട വീട്ടിൽ മറന്നുപോയി. ഈ ലിസ്റ്റ് ഒന്നു വായിച്ചു തരുമോ?", "ಕನ್ನಡಕ ಮನೇಲಿ ಮರೆತು ಬಂದೆ. ಈ ಲಿಸ್ಟ್ ಸ್ವಲ್ಪ ಓದ್ತೀರಾ?", "கண்ணாடிய வீட்லயே மறந்துட்டேன். இந்த லிஸ்ட்ட கொஞ்சம் படிக்கிறீங்களா?", "కళ్ళజోడు ఇంట్లో మర్చిపోయాను. ఈ లిస్ట్ కొంచెం చదువుతారా?"],
    again: ["Oh, you again! Today's list is a bit longer.", "अरे, आप! आज की लिस्ट थोड़ी लंबी है।", "ആഹാ, വീണ്ടും കണ്ടല്ലോ! ഇന്നത്തെ ലിസ്റ്റ് കുറച്ചു നീളമുള്ളതാ.", "ಅರೆ, ಮತ್ತೆ ನೀವೇ! ಇವತ್ತಿನ ಲಿಸ್ಟ್ ಸ್ವಲ್ಪ ಉದ್ದ ಇದೆ.", "அட, நீங்களா! இன்னைக்கு லிஸ்ட் கொஞ்சம் நீளம்.", "అరే, మళ్ళీ మీరేనా! ఈరోజు లిస్ట్ కొంచెం పెద్దది."],
    bye: ["Very good! Now I won't forget anything.", "बहुत अच्छा! अब कुछ नहीं भूलूँगी।", "നന്നായി! ഇനി ഒന്നും മറക്കില്ല.", "ತುಂಬಾ ಒಳ್ಳೇದು! ಇನ್ನು ಏನೂ ಮರೆಯಲ್ಲ.", "ரொம்ப நல்லது! இனி எதையும் மறக்க மாட்டேன்.", "చాలా బాగుంది! ఇక ఏదీ మర్చిపోను."],
  },
};

/** What the old man tells you, one each time you meet him, and two things he did not say. */
export type Story = { line: Text; not: [Text, Text] };
const t = (local: string, en: string, hi: string): Text => [local, en, hi];
const STORIES: Partial<Record<City, Story[]>> = {
  ml: [
    { line: t("ഇംഗ്ലീഷിൽ മലയാളം എന്നെഴുതി തിരിച്ചു വായിച്ചാലും മലയാളം തന്നെ!", "Write Malayalam in English, read it backwards, and it is still Malayalam!", "अंग्रेज़ी में Malayalam लिखकर उल्टा पढ़ें, तब भी Malayalam ही रहता है!"), not: [t("", "Malayalam has only ten letters.", "मलयालम में सिर्फ़ दस अक्षर हैं।"), t("", "Children here learn English before Malayalam.", "यहाँ बच्चे मलयालम से पहले अंग्रेज़ी सीखते हैं।")] },
    { line: t("ഫോർട്ട് കൊച്ചിയിലെ വലിയ മീൻവലയുടെ പേര് ചീനവല എന്നാണ്.", "The big fishing nets in Fort Kochi are called Chinese nets.", "फ़ोर्ट कोच्चि के बड़े मछली के जालों को चीनी जाल कहते हैं।"), not: [t("", "Fishing is not allowed in Fort Kochi.", "फ़ोर्ट कोच्चि में मछली पकड़ना मना है।"), t("", "The best fish curry comes from China.", "सबसे अच्छी मछली करी चीन से आती है।")] },
  ],
  kn: [
    { line: t("ಬೆಂಗಳೂರು ಅನ್ನೋ ಹೆಸರು ಬೆಂದ ಕಾಳಿನಿಂದ ಬಂತು ಅಂತ ಹೇಳ್ತಾರೆ.", "People say the name Bengaluru comes from boiled beans.", "कहते हैं कि बेंगलुरु नाम उबली फलियों से आया है।"), not: [t("", "Bengaluru is named after a king's horse.", "बेंगलुरु का नाम एक राजा के घोड़े पर है।"), t("", "Beans are too expensive in Bengaluru.", "बेंगलुरु में फलियाँ बहुत महँगी हैं।")] },
    { line: t("ಲಾಲ್ ಬಾಗ್ ನಲ್ಲಿ ವರ್ಷಕ್ಕೆ ಎರಡು ಸಲ ಫ್ಲವರ್ ಶೋ ಇರುತ್ತೆ.", "Lalbagh has a flower show twice a year.", "लालबाग़ में साल में दो बार फूलों की प्रदर्शनी लगती है।"), not: [t("", "Lalbagh is closed on Sundays.", "लालबाग़ रविवार को बंद रहता है।"), t("", "You can buy vegetables in Lalbagh.", "लालबाग़ में सब्ज़ियाँ मिलती हैं।")] },
  ],
  hi: [
    { line: t("हिंदी अक्षरों के ऊपर की लाइन को शिरोरेखा कहते हैं।", "The line on top of Hindi letters is called the shirorekha.", "हिंदी अक्षरों के ऊपर की लाइन को शिरोरेखा कहते हैं।"), not: [t("", "Hindi is written from right to left.", "हिंदी दाएँ से बाएँ लिखी जाती है।"), t("", "Hindi letters have no names.", "हिंदी अक्षरों के नाम नहीं होते।")] },
    { line: t("दिल्ली में पहली मेट्रो सन दो हज़ार दो में चली थी।", "The first metro in Delhi ran in the year 2002.", "दिल्ली में पहली मेट्रो सन दो हज़ार दो में चली थी।"), not: [t("", "The Delhi metro does not run at noon.", "दिल्ली मेट्रो दोपहर में नहीं चलती।"), t("", "A new metro line opens every day.", "हर दिन एक नई मेट्रो लाइन खुलती है।")] },
  ],
  ta: [
    { line: t("தமிழ்ங்கற பேர்ல வர்ற கடைசி எழுத்து ரொம்ப ஸ்பெஷல்.", "The last letter in the word Tamil is a very special one.", "तमिल शब्द का आख़िरी अक्षर बहुत ख़ास है।"), not: [t("", "Tamil has no special letters.", "तमिल में कोई ख़ास अक्षर नहीं है।"), t("", "Nobody writes letters by hand any more.", "अब कोई हाथ से चिट्ठी नहीं लिखता।")] },
    { line: t("சென்னைக்கு முன்னாடி மெட்ராஸ்னு பேர்.", "Chennai used to be called Madras.", "चेन्नई का नाम पहले मद्रास था।"), not: [t("", "Madras is a town next to Chennai.", "मद्रास चेन्नई के पास का एक शहर है।"), t("", "Chennai will get a new name next year.", "अगले साल चेन्नई का नाम बदलेगा।")] },
  ],
  te: [
    { line: t("తెలుగు పదాలు దాదాపు అన్నీ అచ్చుతోనే ముగుస్తాయి.", "Almost all Telugu words end in a vowel.", "तेलुगु के लगभग सभी शब्द स्वर पर ख़त्म होते हैं।"), not: [t("", "Telugu has no vowels.", "तेलुगु में स्वर नहीं होते।"), t("", "Telugu words are all very short.", "तेलुगु के सभी शब्द बहुत छोटे होते हैं।")] },
    { line: t("చార్మినార్ అంటే నాలుగు మినార్లు అని అర్థం.", "Charminar means four minarets.", "चारमीनार का मतलब है चार मीनारें।"), not: [t("", "Charminar has four hundred steps.", "चारमीनार में चार सौ सीढ़ियाँ हैं।"), t("", "Charminar opens at four o'clock.", "चारमीनार चार बजे खुलता है।")] },
  ],
};

export const lineFrom = (city: City, who: PasserId, k: "hello" | "again" | "bye"): Text => { const r = LINES[who][k]; return [r[COLUMN[city]!]!, r[0], r[1]]; };
export const storiesIn = (city: City) => STORIES[city]!;

/** A word you have met, and its recording. */
export type Known = { word: Text; audio: string; place: PlaceId };
/** Labels, or with hard the longer lines on boards and notices too, those first. */
export function wordsFrom(city: City, places: PlaceId[], hard = false): Known[] {
  const seen = new Set<string>();
  const from = (k: "words" | "board") => places.flatMap((place) => (PLACES[city][place]?.[k] ?? []).map((word, i) => ({ word, audio: `${place}/${k[0]}${i}`, place })));
  return [...(hard ? from("board") : []), ...from("words")]
    .filter((k) => !seen.has(k.word[1]) && !seen.has(k.word[0]) && !!seen.add(k.word[1]) && !!seen.add(k.word[0]));
}

/** After the first visit in a city, then after every second one. */
export const someoneStops = (visits: number) => visits % 2 === 1;

// Voices nobody behind a counter uses.
export const VOICES: Partial<Record<City, Record<PasserId, [speaker: string, pace: number]>>> = {
  ml: { student: ["anagha_ml_companion", 1], auntie: ["anagha_ml_companion", 0.88], grandpa: ["midhun_ml_companion", 0.85], cricket: ["midhun_ml_companion", 1.05] },
  kn: { student: ["sahana_kn_customer", 1], auntie: ["spoorthi_kn_customer", 0.92], grandpa: ["manjunath_kn_ivr", 0.88], cricket: ["darshan_kn_customer", 1.05] },
  hi: { student: ["kavya_hi_conversational", 1], auntie: ["roopa_hi_market", 0.95], grandpa: ["ashok_hi_character", 0.9], cricket: ["amit_hi_conversational", 1.05] },
  ta: { student: ["nila_ta_customer", 1], auntie: ["thenmozhi_ta_customer", 0.92], grandpa: ["senthil_ta_documentary", 0.88], cricket: ["arun_ta_customer", 1.05] },
  te: { student: ["sravani_te_companion", 1], auntie: ["bindu_te_customer", 0.92], grandpa: ["srinath_te_customer", 0.88], cricket: ["charan_te_companion", 1.05] },
};
/** Every line that needs recording, by clip name. */
export const passerClips = (city: City) => [
  ...PASSERS.flatMap((who) => (["hello", "again", "bye"] as const).map((k) => ({ id: `pass/${who}-${k}`, who, text: lineFrom(city, who, k)[0] }))),
  ...storiesIn(city).map((s, i) => ({ id: `pass/story-${i}`, who: "grandpa" as const, text: s.line[0] })),
];
