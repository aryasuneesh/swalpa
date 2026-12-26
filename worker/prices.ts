import type { Place, PlaceId } from "../content/places.ts";

export type Price = readonly [name: string, rupees: number];
/** One list per place: what the learner sees on the board, then things the board leaves out. */
export function pricesOf(id: PlaceId, p: Place): Price[] {
  const board = p.board.flatMap((b, i): Price[] => {
    const price = p.prices?.[i];
    if (!price?.startsWith("₹")) return []; // at the bank these are counters and hours
    if (/without sugar|spicy|mayonnaise/i.test(b[1])) return []; // a way to have an item, not another item: it got counted twice
    return [[id === "fruit" && !b[1].includes("one kilo") ? `${b[1]}, one kilo` : b[1], Number(price.slice(1))]];
  });
  return [...board, ...(p.sells ?? [])];
}

const unit = (name: string) => (name.endsWith("one kilo") ? "a kilo" : "each");
export const priceText = (list: Price[]) => list.map(([name, r], i) => `${i + 1}. ${name.replace(", one kilo", "")}: ${r} ${unit(name)}`).join("\n");

/** The model says which rows were ordered ("8x3, 5x1"); the sum is done here, because its own sums changed between conversations. */
export function totalOf(order: unknown, list: Price[]) {
  let total = 0;
  const lines: string[] = [];
  for (const [, row, count] of String(order ?? "").matchAll(/(\d+)\s*x\s*(\d+(?:\.\d+)?)/g)) {
    const item = list[Number(row) - 1];
    if (!item) return null;
    total += item[1] * Number(count);
    lines.push(`${count} x ${item[0]}`);
  }
  return total > 0 ? { total, lines: lines.join(", ") } : null;
}

/** Is this amount written in the reply? */
export const says = (text: unknown, rupees: number) => (String(text).replace(/(\d),(?=\d)/g, "$1").match(/\d+/g) ?? [] as string[]).includes(String(rupees));
