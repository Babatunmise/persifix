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
  { aliases: ["slices", "slice", "cloves", "clove", "stalks", "stalk", "sprigs", "sprig", "fillets", "fillet", "segments", "segment", "wedges", "wedge", "leaves", "leaf", "heads", "head", "bulbs", "bulb", "ears", "ear", "strips", "strip", "patties", "patty", "links", "link", "legs", "leg", "breasts", "breast", "thighs", "thigh", "drumsticks", "drumstick", "eggs", "egg", "cans", "can", "tins", "tin", "packets", "packet", "sachets", "sachet", "bags", "bag", "jars", "jar", "containers", "container", "bunches", "bunch"], unitCode: "piece", unitName: "piece" },
  { aliases: ["each", "units", "unit"], unitCode: "each", unitName: "each" },
  { aliases: ["small", "medium", "large"], unitCode: "each", unitName: "each" },
];

const UNIT_WORDS = new Set([
  "cup", "cups", "us", "metric", "tbsp", "tablespoon", "tablespoons",
  "tsp", "teaspoon", "teaspoons", "ml", "millilitre", "millilitres",
  "milliliter", "milliliters", "l", "litre", "litres", "liter", "liters",
  "piece", "pieces", "each", "unit", "units",
]);
