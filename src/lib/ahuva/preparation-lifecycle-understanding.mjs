import { PREPARATION_USE_INTENTS } from "./preparation-lifecycle.mjs";

/**
 * Recognises only explicit, preparation-local intended-use wording supplied
 * by the user. Dish type, cuisine, customary practice and quantity are never
 * used as proxies for lifecycle. Ambiguous or conflicting wording stays null.
 *
 * @param {string} description
 * @param {string} preparationName
 * @returns {"single_occasion" | "extended_use" | null}
 */
export function identifyExplicitPreparationUse(description, preparationName) {
  if (typeof description !== "string" || typeof preparationName !== "string") return null;
  const name = preparationName.trim();
  if (!name) return null;

  const escaped = name.replace(/[.*+?^\${}()|[\]\\]/g, "\\$&");
  const matches = [...description.matchAll(new RegExp(escaped, "giu"))];
  if (matches.length !== 1) return null;

  const start = matches[0].index + matches[0][0].length;
  const tail = description.slice(start, start + 100).split(/[;,\n]/, 1)[0].split(/\s+and\s+/i, 1)[0];
  const extended = /\b(?:for|over|across)\s+(?:(?:the|next)\s+)?(?:a\s+few|several|multiple|\d+|one|two|three|four|five|six|seven)\s+(?:consecutive\s+)?(?:days?|weeks?)\b|\b(?:or|and)\s+(?:a\s+few|several|multiple|\d+|one|two|three|four|five|six|seven)\s+(?:days?|weeks?)\b|\bmeal[ -]prep\b|\bfor\s+the\s+week\b/i.test(tail);
  const single = /\bfor\s+(?:one|a\s+single)\s+(?:meal|occasion)\b|\bfor\s+this\s+(?:meal|occasion)\b/i.test(tail);

  if (extended === single) return null;
  return extended
    ? PREPARATION_USE_INTENTS.EXTENDED_USE
    : PREPARATION_USE_INTENTS.SINGLE_OCCASION;
}
