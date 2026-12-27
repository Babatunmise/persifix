import { normalizeFoodLabel } from "./food-alias-resolution.mjs";

const NUMBER_WORDS = new Map([
  ["one", 1], ["two", 2], ["three", 3], ["four", 4],
  ["half", 0.5], ["quarter", 0.25], ["½", 0.5], ["¼", 0.25], ["¾", 0.75],
]);

const UNIT_ALIASES = [
  { aliases: ["us cup", "us cups"], unitCode: "cup_us", unitName: "US cup (236.6 mL)" },
  { aliases: ["metric cup", "metric cups"], unitCode: "cup_metric", unitName: "metric cup (250 mL)" },
  { aliases: ["us tablespoon", "us tablespoons", "tbsp us"], unitCode: "tbsp_us", unitName: "US tablespoon (14.8 mL)" },
  { aliases: ["metric tablespoon", "metric tablespoons", "metric tbsp", "tbsp metric"], unitCode: "tbsp_metric", unitName: "metric tablespoon (15 mL)" },
  { aliases: ["us teaspoon", "us teaspoons", "tsp us"], unitCode: "tsp_us", unitName: "US teaspoon (4.93 mL)" },
  { aliases: ["metric teaspoon", "metric teaspoons", "metric tsp", "tsp metric"], unitCode: "tsp_metric", unitName: "metric teaspoon (5 mL)" },
  { aliases: ["tablespoon", "tablespoons", "tbsp"], unitCode: null, unitName: "tablespoon" },
  { aliases: ["teaspoon", "teaspoons", "tsp"], unitCode: null, unitName: "teaspoon" },
  { aliases: ["cup", "cups"], unitCode: null, unitName: "cup" },
  { aliases: ["millilitres", "millilitre", "milliliters", "milliliter", "ml"], unitCode: "ml", unitName: "millilitre" },
  { aliases: ["litres", "litre", "liters", "liter", "l"], unitCode: "l", unitName: "litre" },
  { aliases: ["pieces", "piece"], unitCode: "piece", unitName: "piece" },
  {
    aliases: [
      "slices", "slice", "cloves", "clove", "stalks", "stalk", "sprigs", "sprig",
      "fillets", "fillet", "segments", "segment", "wedges", "wedge", "leaves", "leaf",
      "heads", "head", "bulbs", "bulb", "ears", "ear", "strips", "strip", "patties",
      "patty", "links", "link", "legs", "leg", "breasts", "breast", "thighs", "thigh",
      "drumsticks", "drumstick", "eggs", "egg", "cans", "can", "tins", "tin",
      "packets", "packet", "sachets", "sachet", "bags", "bag", "jars", "jar",
      "containers", "container", "bunches", "bunch",
    ],
    unitCode: "piece",
    unitName: "piece",
  },
  { aliases: ["each", "units", "unit"], unitCode: "each", unitName: "each" },
  { aliases: ["small", "medium", "large"], unitCode: "each", unitName: "each" },
];

const AMBIGUOUS_MEASURES = {
  cup: [
    { unitCode: "cup_metric", unitName: "Metric cup (250 mL)" },
    { unitCode: "cup_us", unitName: "US cup (236.6 mL)" },
  ],
  tablespoon: [
    { unitCode: "tbsp_metric", unitName: "Metric tablespoon (15 mL)" },
    { unitCode: "tbsp_us", unitName: "US tablespoon (14.8 mL)" },
  ],
  teaspoon: [
    { unitCode: "tsp_metric", unitName: "Metric teaspoon (5 mL)" },
    { unitCode: "tsp_us", unitName: "US teaspoon (4.93 mL)" },
  ],
};

const normalizePortionText = (value) =>
  normalizeFoodLabel(value).replace(/[(),.;:]/g, " ").replace(/\s+/g, " ").trim();

const UNIT_WORDS = new Set([
  "cup", "cups", "us", "metric", "tbsp", "tablespoon", "tablespoons",
  "tsp", "teaspoon", "teaspoons", "ml", "millilitre", "millilitres",
  "milliliter", "milliliters", "l", "litre", "litres", "liter", "liters",
  "piece", "pieces", "each", "unit", "units",
]);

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

  const remainder = normalizePortionText(match[2]);
  const unit = UNIT_ALIASES
    .flatMap((item) => item.aliases.map((alias) => ({ ...item, alias: normalizePortionText(alias) })))
    .sort((a, b) => b.alias.length - a.alias.length)
    .find((item) => remainder === item.alias || remainder.startsWith(item.alias + " "));

  if (!unit) return { status: "unsupported", issues: ["portion_unit_not_supported"] };
  const descriptor = remainder.slice(unit.alias.length).trim().replace(/^of\s+/, "");

  if (!unit.unitCode) {
    return {
      status: "ambiguous_unit",
      amount,
      unitName: unit.unitName,
      candidates: AMBIGUOUS_MEASURES[unit.unitName],
      descriptor,
      originalText: value.trim(),
      issues: ["household_measure_size_not_specified"],
    };
  }

  return {
    status: "parsed",
    amount,
    unitCode: unit.unitCode,
    unitName: unit.unitName,
    descriptor,
    originalText: value.trim(),
  };
}

function singularize(token) {
  if (token === "leaves") return "leaf";
  if (token.endsWith("ies") && token.length > 4) return `${token.slice(0, -3)}y`;
  if (["ches", "shes", "xes"].some((ending) => token.endsWith(ending))) return token.slice(0, -2);
  return token.length > 3 && token.endsWith("s") ? token.slice(0, -1) : token;
}

export function matchFoodPortionLabel({ quantityText, ingredientName, portions }) {
  const parsed = parseHouseholdPortionInput(quantityText);
  if (parsed.status !== "parsed") return { status: parsed.status, issues: parsed.issues ?? [], parsed };
  if (!Array.isArray(portions)) return { status: "blocked", issues: ["portion_records_required"] };

  const contextWords = normalizePortionText(`${quantityText} ${ingredientName ?? ""}`).split(/\s+/).filter(Boolean);
  const contextTokens = new Set(contextWords.flatMap((token) => [token, singularize(token)]));
  const ranked = portions
    .filter((portion) => portion && portion.unitCode === parsed.unitCode)
    .map((portion) => {
      const labelTokens = normalizePortionText(portion.portionLabel ?? "").split(/\s+/).filter(Boolean);
      const descriptorTokens = labelTokens.filter((token) =>
        !/^\d+(?:\.\d+)?$/.test(token) &&
        !/^\d+\/\d+$/.test(token) &&
        !UNIT_WORDS.has(token),
      );
      return {
        portion,
        score: descriptorTokens.length,
        matches: descriptorTokens.every((token) => contextTokens.has(token)),
      };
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
