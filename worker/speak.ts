// Bulbul reads some Kannada amounts wrongly: 120 comes out as "one hundred". So amounts are spelled out before they are spoken; the caption keeps the digits.
const ONES = ["", "ಒಂದು", "ಎರಡು", "ಮೂರು", "ನಾಲ್ಕು", "ಐದು", "ಆರು", "ಏಳು", "ಎಂಟು", "ಒಂಬತ್ತು", "ಹತ್ತು", "ಹನ್ನೊಂದು", "ಹನ್ನೆರಡು", "ಹದಿಮೂರು", "ಹದಿನಾಲ್ಕು", "ಹದಿನೈದು", "ಹದಿನಾರು", "ಹದಿನೇಳು", "ಹದಿನೆಂಟು", "ಹತ್ತೊಂಬತ್ತು"];
const TENS = ["", "", "ಇಪ್ಪತ್ತ", "ಮೂವತ್ತ", "ನಲವತ್ತ", "ಐವತ್ತ", "ಅರವತ್ತ", "ಎಪ್ಪತ್ತ", "ಎಂಬತ್ತ", "ತೊಂಬತ್ತ"];
const AFTER = ["ು", "ೊಂದು", "ೆರಡು", "ಮೂರು", "ನಾಲ್ಕು", "ೈದು", "ಾರು", "ೇಳು", "ೆಂಟು", "ೊಂಬತ್ತು"];
const HUNDREDS = ["", "ನೂರ", "ಇನ್ನೂರ", "ಮುನ್ನೂರ", "ನಾನೂರ", "ಐನೂರ", "ಆರುನೂರ", "ಏಳುನೂರ", "ಎಂಟುನೂರ", "ಒಂಬೈನೂರ"];
export function kannada(n: number): string {
  if (n >= 1000) return `${kannada(Math.floor(n / 1000))} ಸಾವಿರ${n % 1000 ? "ದ " + kannada(n % 1000) : ""}`;
  if (n >= 100) return HUNDREDS[Math.floor(n / 100)]! + (n % 100 ? " " + kannada(n % 100) : "ು");
  return n < 20 ? ONES[n]! : TENS[Math.floor(n / 10)]! + AFTER[n % 10]!;
}
/** The text as it should be voiced. 100ಕ್ಕೆ, "for 100", becomes ನೂರಕ್ಕೆ. */
export const spoken = (code: string, text: string) => (code !== "kn-IN" ? text : text.replace(/(\d),(?=\d{3})/g, "$1").replace(/(?<![\d.])([1-9]\d{0,4})(?![\d.]\d)(?=(ಕ್ಕೆ)?)/g, (_, n, to) => (to ? kannada(Number(n)).replace(/ು$/, "") : kannada(Number(n)))));
