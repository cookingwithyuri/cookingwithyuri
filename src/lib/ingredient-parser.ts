import type { Ingredient } from "./schema";

const UNIT_WORDS = [
  "tablespoons", "tablespoon", "tbsps", "tbsp",
  "teaspoons", "teaspoon", "tsps", "tsp",
  "kg", "g", "ml", "l",
  "cups", "cup",
  "ounces", "ounce", "oz",
  "pounds", "pound", "lbs", "lb",
  "cloves", "clove",
  "cans", "can",
  "packs", "pack",
  "pucks", "puck",
  "sticks", "stick",
  "sprigs", "sprig",
  "slices", "slice",
  "pinches", "pinch",
  "knobs", "knob",
  "handfuls", "handful",
  "bunches", "bunch",
  "pods", "pod",
  "splashes", "splash",
  "drizzles", "drizzle",
  "dashes", "dash",
];

// longest-first so e.g. "tablespoons" matches before "tbsp"
const UNIT_ALTERNATION = [...UNIT_WORDS].sort((a, b) => b.length - a.length).join("|");
const UNIT_REGEX = new RegExp(`^(${UNIT_ALTERNATION})\\b\\.?\\s*(?:of\\s+)?`, "i");
const LOOSE_UNIT_REGEX = new RegExp(
  `^(?:an?\\s+)?(?:small\\s+|large\\s+)?(handfuls?|pinche?s?|knobs?|bunche?s?|splashe?s?|drizzles?|dashe?s?|pucks?)\\s+of\\s+`,
  "i"
);
const QTY_REGEX = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?)\s*/;

const UNIT_NORMALIZE: Record<string, string> = {
  tablespoons: "tbsp", tablespoon: "tbsp", tbsps: "tbsp",
  teaspoons: "tsp", teaspoon: "tsp", tsps: "tsp",
  ounces: "oz", ounce: "oz",
  pounds: "lb", pound: "lb", lbs: "lb",
  cloves: "clove", cans: "can", packs: "pack", pucks: "puck",
  sticks: "stick", sprigs: "sprig", slices: "slice",
  pinches: "pinch", knobs: "knob", handfuls: "handful",
  bunches: "bunch", pods: "pod", splashes: "splash",
  drizzles: "drizzle", dashes: "dash", cups: "cup",
};

function normalizeUnit(raw: string): string {
  const lower = raw.toLowerCase();
  return UNIT_NORMALIZE[lower] ?? lower;
}

function parseFraction(token: string): number {
  const [n, d] = token.split("/").map(Number);
  return n / d;
}

function parseQtyToken(token: string): { value: number; wasRange: boolean } {
  const trimmed = token.trim();
  if (trimmed.includes(" ") && trimmed.includes("/")) {
    const [whole, frac] = trimmed.split(" ");
    return { value: parseInt(whole, 10) + parseFraction(frac), wasRange: false };
  }
  if (trimmed.includes("/")) {
    return { value: parseFraction(trimmed), wasRange: false };
  }
  if (trimmed.includes("-")) {
    return { value: parseFloat(trimmed.split("-")[0]), wasRange: true };
  }
  return { value: parseFloat(trimmed), wasRange: false };
}

/**
 * Best-effort parse of a flat ingredient string ("3-4 garlic cloves, finely sliced")
 * into structured {qty, unit, item, note}. Falls back to the raw string as `item`
 * when no leading quantity/unit is recognized (per schema: free-text items have no qty).
 */
export function parseIngredientLine(raw: string): Ingredient {
  let text = raw.trim();
  const notes: string[] = [];

  const optionalMatch = text.match(/^optional:\s*/i);
  if (optionalMatch) {
    notes.push("Optional");
    text = text.slice(optionalMatch[0].length);
  }

  let qty: number | undefined;
  let unit: string | undefined;

  const qtyMatch = text.match(QTY_REGEX);
  if (qtyMatch) {
    const { value, wasRange } = parseQtyToken(qtyMatch[1]);
    qty = value;
    if (wasRange) notes.push(`original: ${qtyMatch[1]}`);
    text = text.slice(qtyMatch[0].length);

    const unitMatch = text.match(UNIT_REGEX);
    if (unitMatch) {
      unit = normalizeUnit(unitMatch[1]);
      text = text.slice(unitMatch[0].length);
    }
  } else {
    const looseMatch = text.match(LOOSE_UNIT_REGEX);
    if (looseMatch) {
      unit = normalizeUnit(looseMatch[1]);
      qty = 1;
      text = text.slice(looseMatch[0].length);
    }
  }

  let item = text.trim();
  const commaIdx = item.indexOf(",");
  if (commaIdx !== -1) {
    notes.push(item.slice(commaIdx + 1).trim());
    item = item.slice(0, commaIdx).trim();
  }

  item = item.replace(/\s+/g, " ").trim();
  if (!item) item = raw.trim();

  return {
    qty,
    unit,
    item,
    note: notes.length ? notes.join("; ") : undefined,
  };
}
