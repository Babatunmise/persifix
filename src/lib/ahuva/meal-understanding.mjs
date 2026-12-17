const CLEAR_PREPARATION_METHODS =
  /^(.*?)(?:\s+and\s+)((?:(?:grilled|roasted|baked|fried|steamed|boiled|stewed|braised|poached)\s+).+)$/i;

const CLEAR_DISH_PAIR =
  /^(.*?\b(?:rice|soup|stew|salad|pasta|noodles|porridge|curry|sauce|casserole|pie|pudding))\s+and\s+(.+\b(?:rice|soup|stew|salad|pasta|noodles|porridge|curry|sauce|casserole|pie|pudding))$/i;

/**
 * Separates clear dish boundaries while preserving ambiguous conjunctions.
 * The user can explicitly split an ambiguous preparation during review.
 * @param {string} description
 * @returns {string[]}
 */
export function identifyPreparations(description) {
  const sections = description
    .split(/[;,\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return sections.flatMap((section) => {
    const methodMatch = section.match(CLEAR_PREPARATION_METHODS);
    if (methodMatch) return [methodMatch[1].trim(), methodMatch[2].trim()].filter(Boolean);

    const dishMatch = section.match(CLEAR_DISH_PAIR);
    return dishMatch
      ? [dishMatch[1].trim(), dishMatch[2].trim()].filter(Boolean)
      : [section];
  });
}

/**
 * Creates separate ingredient-use assignments for one ingredient shared
 * across multiple preparations. Each use remains independent so its amount
 * can be confirmed separately; this helper does not infer quantities.
 * @param {string} name
 * @param {string[]} preparationIds
 * @returns {Array<{preparationId: string, name: string, amount: string}>}
 */
export function createSharedIngredientAssignments(name, preparationIds) {
  const ingredientName = name.trim();
  const uniquePreparationIds = [...new Set(preparationIds.filter(Boolean))];
  if (!ingredientName || uniquePreparationIds.length < 2) return [];

  return uniquePreparationIds.map((preparationId) => ({
    preparationId,
    name: ingredientName,
    amount: "",
  }));
}

/**
 * Splits a preparation only when the user explicitly requests it.
 * @param {string} name
 * @returns {[string, string] | null}
 */
export function splitPreparationName(name) {
  const separatorIndex = name.toLocaleLowerCase().lastIndexOf(" and ");
  if (separatorIndex < 1) return null;

  const firstName = name.slice(0, separatorIndex).trim();
  const secondName = name.slice(separatorIndex + 5).trim();
  if (!firstName || !secondName) return null;

  return [firstName, secondName];
}
