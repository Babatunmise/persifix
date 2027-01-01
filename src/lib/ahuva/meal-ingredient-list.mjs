/**
 * Parse a free-form, whole-meal ingredient list.
 * Accepts commas, semicolons, line breaks and simple bullet points.
 * Does not require or interpret dish-name prefixes.
 * @param {string} value
 * @returns {string[]}
 */
export function parseMealIngredientList(value) {
  if (typeof value !== "string") return [];
  return value
    .split(/[,;\n]+/)
    .map((item) => item.trim().replace(/^[•*-]\s*/, ""))
    .filter(Boolean);
}
