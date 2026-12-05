const MASS_UNITS_TO_GRAMS = new Map([
  ["g", 1], ["gram", 1], ["grams", 1],
  ["kg", 1000], ["kilogram", 1000], ["kilograms", 1000],
  ["mg", 0.001], ["milligram", 0.001], ["milligrams", 0.001],
  ["oz", 28.349523125], ["ounce", 28.349523125], ["ounces", 28.349523125],
  ["lb", 453.59237], ["lbs", 453.59237], ["pound", 453.59237], ["pounds", 453.59237],
]);

/** Parse only an explicit mass. Volume, count and serving measures are never inferred. */
export function parseEdibleMassGrams(value) {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^(\\d+(?:\\.\\d+)?)\\s*([a-z]+)$/i);
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const factor = MASS_UNITS_TO_GRAMS.get(unit);
  if (!Number.isFinite(amount) || amount <= 0 || factor === undefined) return null;
  const grams = amount * factor;
  if (!Number.isFinite(grams) || grams <= 0 || grams > 100000) return null;
  return grams;
}

/** Remove pattern metacharacters before building a bounded PostgREST ILIKE search. */
export function normalizeFoodSearchTerm(value) {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFKC")
    .trim()
    .replace(/[\\%_]/g, " ")
    .replace(/\\s+/g, " ")
    .slice(0, 100);
}
