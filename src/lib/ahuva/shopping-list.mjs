/**
 * Format the complete meal-wide ingredient list without implying preparation
 * ownership. Dish-level grouping is only safe after an explicit or validated
 * ingredient-to-preparation association exists.
 */
export function buildShoppingListText(ingredients) {
  if (!Array.isArray(ingredients) || !ingredients.length) return "";
  const lines = ["Shopping list"];
  for (const item of ingredients) {
    if (!item || typeof item.name !== "string" || !item.name.trim()) continue;
    const amount = item.amount && item.unit
      ? item.amount + " " + item.unit
      : item.amount || item.unit || "Amount not set";
    lines.push("- " + item.name.trim() + " — " + amount);
  }
  return lines.length > 1 ? lines.join("\n") : "";
}
