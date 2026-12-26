import ml from "./ml.json" with { type: "json" };
import kn from "./kn.json" with { type: "json" };
import type { City } from "./places.ts";

type Line = { id: string; text: string; roman: string; en: string; hi: string };
type Letter = { id: string; glyph: string; say: string; roman: string; en: string; hi: string };
/** Everything the opening demo and the voices need. One file per city. */
export type CityInfo = {
  code: string; city: string; language: string; voice: string; teacher: string;
  shop: { id: string; name: string; item: string; price: number };
  sign: Omit<Line, "id">; letters: Letter[]; extra: Letter; greeting: Line; phrases: Line[]; demoReply: Line;
};
// Checked on 26 December for the cities still to come: code, then a voice for the shopkeeper and one for the teacher.
//   hi-IN  aayan_hi_conversational, roopa_hi_companion       mr-IN  nilesh_mr_conversation, ishita_mr_conversational
//   gu-IN  bhavik_gu_conversation, pooja_gu_conversational   bn-IN  arnab_bn_conversation, roopa_bn_conversational
//   pa-IN  anand_pa_conversation, (any second voice)         te-IN  tarun_te_narration, kavitha_te_conversation
//   ta-IN  vijay_ta_narration, (any second voice)            od-IN  "or" voices, which need sarvamai 1.1.26
// Odia is od everywhere here: the speech and photo calls we make refuse or-IN.
/** To open a new city: add its file here, its places and street in places.ts, its look in src/world.tsx (LOCAL and LOOKS), then run npm run audio and npm run check. */
export const CITIES: Record<City, CityInfo> = { ml, kn };
export const CITY_IDS = Object.keys(CITIES) as City[];
