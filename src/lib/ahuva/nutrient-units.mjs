const MASS_TO_MILLIGRAMS = new Map([
  ["g", 1000],
  ["mg", 1],
  ["ug", 0.001],
  ["µg", 0.001],
  ["mcg", 0.001],
]);

/**
 * Normalise a nutrient quantity to a canonical unit using its explicit
 * dimension. This never converts volume to mass or guesses a dimension.
 *
 * @param {number} value
 * @param {string} unit
 * @param {"mass"|"energy"} dimension
 * @returns {{value: number, unit: "mg"|"kcal"} | null}
 */
export function normalizeNutrientValue(value, unit, dimension) {
  if (!Number.isFinite(value) || value < 0 || typeof unit !== "string") return null;

  const normalizedUnit = unit.trim().toLocaleLowerCase();
  if (dimension === "mass") {
    const factor = MASS_TO_MILLIGRAMS.get(normalizedUnit);
    if (factor === undefined) return null;
    return { value: value * factor, unit: "mg" };
  }

  if (dimension === "energy") {
    if (normalizedUnit === "kcal") return { value, unit: "kcal" };
    if (normalizedUnit === "kj") return { value: value / 4.184, unit: "kcal" };
    return null;
  }

  return null;
}
