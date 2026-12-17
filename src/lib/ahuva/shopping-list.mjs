/**
 * Format only ingredients explicitly marked for purchase.
 * Uses the user's own wording and measurements; missing amounts stay visible.
 */
export function buildShoppingListText(preparations, ingredients) {
  if (!Array.isArray(preparations) || !Array.isArray(ingredients)) return "";
  const groups = preparations.map((preparation) => ({
    name: typeof preparation?.name === "string" ? preparation.name.trim() : "",
    items: ingredients.filter((item) => item?.preparationId === preparation?.id && item?.availability === "buy"),
  })).filter((group) => group.name && group.items.length);
  if (!groups.length) return "";
  const lines = ["Shopping list"];
  for (const group of groups) {
    lines.push("", group.name);
    for (const item of group.items) {
      const amount = item.amount && item.unit
        ? item.amount + " " + item.unit
        : item.amount || item.unit || "Amount not set";
      lines.push("- " + item.name + " — " + amount);
    }
  }
  return lines.join("\n");
}
