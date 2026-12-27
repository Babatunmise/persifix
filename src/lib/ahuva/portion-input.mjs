import { normalizeFoodLabel } from "./food-alias-resolution.mjs";

const NUMBER_WORDS = new Map([
  ["one", 1],
  ["two", 2],
  ["three", 3],
  ["four", 4],
  ["half", 0.5],
  ["quarter", 0.25],
  ["½", 0.5],
  ["¼", 0.25],
  ["¾", 0.75],
]);

const UNIT_ALIASES = [
  { aliases: ["us cup", "us cups"], unitCode: "cup_us", unitName: "US cup" },
  { aliases: ["metric cup", "metric cups"], unitCode: "cup_metric", unitName: "metric cup (250 mL)" },
  { aliases: ["cup", "cups"], unitCode: "cup_metric", unitName: "metric cup (250 mL)" },
  { aliases: ["us tablespoon", "us tablespoons", "tbsp us"], unitCode: "tbsp_us", unitName: "US tablespoon" },
  { aliases: ["tablespoon", "tablespoons", "tbsp"], unitCode: "tbsp_metric", unitName: "metric tablespoon (15 mL)" },
  { aliases: ["us teaspoon", "us teaspoons", "tsp us"], unitCode: "tsp_us", unitName: "US teaspoon" },
  { aliases: ["teaspoon", "teaspoons", "tsp"], unitCode: "tsp_metric", unitName: "metric teaspoon (5 mL)" },
  { aliases: ["millilitres", "millilitre", "milliliters", "milliliter", "ml"], unitCode: "ml", unitName: "millilitre" },
  { aliases: ["litres", "litre", "liters", "liter", "l"], unitCode: "l", unitName: "litre" },
  { aliases: ["pieces", "piece"], unitCode: "piece", unitName: "piece" },
  { aliases: ["each", "units", "unit"], unitCode: "each", unitName: "each" },
  { aliases: ["small", "medium", "large"], unitCode: "each", unitName: "each" },
];

const UNIT_WORDS = new Set(
  UNIT_ALIASES.flatMap((item) => item.aliases.map((alias) => normalizeFoodLabel(alias)))
    .filter((alias) => !["small", "medium", "large"].includes(alias)),
);
UNIT_WORDS.add("metric");
UNIT_WORDS.add("us");
);

function parseAmount(raw) {
  const value = raw.trim().toLocaleLowerCase();
  if (NUMBER_WORDS.has(value)) return NUMBER_WORDS.get(value);
  if (/^\d+\s*\/\s*\d+$/.test(value)) {
    const [numerator, denominator] = value.split("/").map(Number);
    return denominator > 0 ? numerator / denominator : null;
  }
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

export function parseHouseholdPortionInput(value) {
  if (typeof value !== "string" || !value.trim()) {
    return { status: "blocked", issues: ["portion_input_required"] };
  }

  const match = value.trim().match(/^(\d+(?:\.\d+)?|\d+\s*\/\s*\d+|½|¼|¾|one|two|three|four|half|quarter)\s+(.+)$/i);
  if (!match) return { status: "not_a_portion", issues: ["portion_amount_or_unit_not_recognised"] };

  const amount = parseAmount(match[1]);
  if (!amount) return { status: "blocked", issues: ["portion_amount_invalid"] };

  const remainder = normalizeFoodLabel(match[2]);
  const unit = UNIT_ALIASES
    .flatMap((item) => item.aliases.map((alias) => ({ ...item, alias: normalizeFoodLabel(alias) })))
    .sort((a, b) => b.alias.length - a.alias.length)
    .find((item) => remainder === item.alias || remainder.startsWith(item.alias + " "));

  if (!unit) return { status: "unsupported", issues: ["portion_unit_not_supported"] };

  const descriptor = remainder.slice(unit.alias.length).trim().replace(/^of\s+/, "");
  return {
    status: "parsed",
    amount,
    unitCode: unit.unitCode,
    unitName: unit.unitName,
    descriptor,
    originalText: value.trim(),
  };
}

export function matchFoodPortionLabel({ quantityText, ingredientName, portions }) {
  const parsed = parseHouseholdPortionInput(quantityText);
  if (parsed.status !== "parsed") return { status: parsed.status, issues: parsed.issues ?? [] };
  if (!Array.isArray(portions)) return { status: "blocked", issues: ["portion_records_required"] };

  const contextTokens = new Set(
    normalizeFoodLabel(`${quantityText} ${ingredientName ?? ""}`).split(/\s+/).filter(Boolean),
  );
  const ranked = portions
    .filter((portion) => portion && portion.unitCode === parsed.unitCode)
    .map((portion) => {
      const labelTokens = normalizeFoodLabel(portion.portionLabel ?? "").split(/\s+/).filter(Boolean);
      const descriptorTokens = labelTokens.filter((token) =>
        !/^\d+(?:\.\d+)?$/.test(token) &&
        !/^\d+\/\d+$/.test(token) &&
        !UNIT_WORDS.has(token),
      );
      const matches = descriptorTokens.every((token) => contextTokens.has(token));
      return { portion, score: descriptorTokens.length, matches };
    })
    .filter((item) => item.matches)
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) return { status: "not_found", issues: ["food_specific_portion_not_found"], parsed };
  if (ranked.length > 1 && ranked[0].score === ranked[1].score) {
    return {
      status: "ambiguous",
      issues: ["multiple_food_specific_portions_match"],
      parsed,
      candidates: ranked.filter((item) => item.score === ranked[0].score).map((item) => item.portion),
    };
  }

  return { status: "matched", parsed, portion: ranked[0].portion };
}
