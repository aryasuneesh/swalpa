import type { Place, PlaceId } from "../content/places.ts";

export type Price = readonly [name: string, rupees: number, local?: string]; // local is how it is said here
/** One list per place: what the learner sees on the board, then things the board leaves out. */
export function pricesOf(id: PlaceId, p: Place): Price[] {
  const board = p.board.flatMap((b, i): Price[] => {
    const price = p.prices?.[i];
    if (!price?.startsWith("₹")) return []; // at the bank these are counters and hours
    if (/without sugar|spicy|mayonnaise/i.test(b[1])) return []; // a way to have an item, not another item: it got counted twice
    return [[id === "fruit" && !/one (kilo|dozen)/.test(b[1]) ? `${b[1]}, one kilo` : b[1], Number(price.slice(1)), b[0]]];
  });
  return [...board, ...(p.sells ?? []).map(([name, r]): Price => [name, r, p.words.find((w) => w[1].toLowerCase() === first(name))?.[0]])];
}

const unit = (name: string) => (name.endsWith("one kilo") ? "a kilo" : "each");
const first = (s: string) => s.split(",")[0]!.trim().toLowerCase();
const short = (name: string) => name.replace(", one kilo", "");
export const priceText = (list: Price[]) => list.map(([name, r, local]) => `- ${short(name)}${local ? ` (${local})` : ""}: ${r} ${unit(name)}`).join("\n");
/** How an order has to be written, shown with two real items. */
export const orderLike = (list: Price[]) => list.slice(-2).map(([name], i) => `${short(name)} x${i ? 1 : 2}`).join("; ");

/** The model names what was ordered ("Hot samosa x2; Jalebi, one plate x1"); the sum is done here, because its own sums changed between conversations. Names, because with row numbers it counted 1, 2, 3 instead of looking them up. */
export function totalOf(order: unknown, list: Price[]) {
  let total = 0;
  const lines: string[] = [], plain = (s: string) => s.replace(/ *\([^)]*\)/g, "").toLowerCase().trim();
  for (const [, name, count] of String(order ?? "").matchAll(/\s*(.+?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(?:[;,]|$)/g)) {
    const n = plain(name!), found = [(l: Price) => plain(short(l[0])) === n, (l: Price) => first(l[0]) === first(n), (l: Price) => plain(l[0]).includes(n)].map((f) => list.filter(f)).find((l) => l.length) ?? [];
    if (new Set(found.map((l) => l[1])).size !== 1) return null; // unknown, or two kinds with different prices
    total += found[0]![1] * Number(count);
    lines.push(`${count} x ${name}`);
  }
  return total > 0 ? { total, lines: lines.join(", ") } : null;
}

const amounts = (text: unknown): string[] => String(text).replace(/(\d),(?=\d)/g, "$1").match(/\d+/g) ?? [];
/** Is this amount written in the reply? */
export const says = (text: unknown, rupees: number) => amounts(text).includes(String(rupees));
/** Is it the amount the reply ends on? "3500 each, so 7000 for two" does not charge 3500. */
export const charges = (text: unknown, rupees: number) => amounts(text).at(-1) === String(rupees);
