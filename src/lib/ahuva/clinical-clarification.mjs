/**
 * Identifies sodium-contributing ingredients whose amount has not been supplied.
 * This only determines whether a contextual question should be shown; it does
 * not estimate sodium intake or assess the meal clinically.
 * @param {{ingredients: Array<{name: string, amount: string}>, sodiumUse?: string, cookingFat?: string}} preparation
 */
export function hasUnquantifiedSodiumSource(preparation) {
  if (preparation.sodiumUse?.trim()) return false;

  return preparation.ingredients.some(
    (ingredient) =>
      /\b(salt|stock|bouillon|seasoning cube|soy sauce|fish sauce|miso|worcestershire|ketchup)\b/i.test(
        ingredient.name,
      ) && !ingredient.amount.trim(),
  );
}

/**
 * Identifies generic cooking-fat labels that do not tell Ahuva which fat is used.
 * A named fat such as olive oil does not need this clarification.
 * @param {{ingredients: Array<{name: string, amount: string}>, sodiumUse?: string, cookingFat?: string}} preparation
 */
export function hasGenericCookingFat(preparation) {
  if (preparation.cookingFat?.trim()) return false;

  return preparation.ingredients.some((ingredient) =>
    /^(oil|cooking oil|vegetable oil|frying oil|cooking fat)$/i.test(
      ingredient.name.trim(),
    ),
  );
}
