/**
 * Return a proportional batch factor only when both batch sizes are explicit,
 * positive numbers expressed in the same user-selected unit.
 */
export function getBatchScaleFactor(originalBatch, targetBatch) {
  const original = parseLeadingQuantity(String(originalBatch ?? ""));
  const target = parseLeadingQuantity(String(targetBatch ?? ""));
  if (!original || !target) return null;
  const originalUnit = original.suffix.trim().toLocaleLowerCase();
  const targetUnit = target.suffix.trim().toLocaleLowerCase();
  if (originalUnit !== targetUnit) return null;
  return target.quantity / original.quantity;
}

function parseLeadingQuantity(value) {
  const trimmed = value.trim();
  const afterLeadingNumber = trimmed.replace(/^\d+(?:\.\d+)?/, "");
  if (/^[-–—]/.test(afterLeadingNumber) || afterLeadingNumber.trimStart().toLocaleLowerCase().startsWith("to ")) return null;
  const match = trimmed.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const token = match[1];
  let quantity;
  if (/^\d+\s+\d+\/\d+$/.test(token)) {
    const [whole, fraction] = token.split(/\s+/);
    const [numerator, denominator] = fraction.split("/").map(Number);
    if (denominator === 0) return null;
    quantity = Number(whole) + numerator / denominator;
  } else if (/^\d+\/\d+$/.test(token)) {
    const [numerator, denominator] = token.split("/").map(Number);
    if (denominator === 0) return null;
    quantity = numerator / denominator;
  } else {
    quantity = Number(token);
  }
  return Number.isFinite(quantity) && quantity > 0 ? { quantity, suffix: match[2] } : null;
}

/**
 * Scale a user's own numeric ingredient amount. Free text, ranges and "to taste"
 * are intentionally left unchanged rather than guessed.
 */
export function scaleIngredientAmount(amount, factor, category, options = {}) {
  if (typeof amount !== "string" || !Number.isFinite(factor) || factor <= 0) {
    return { supported: false, value: amount, reason: "invalid_input" };
  }
  const scalableCategories = new Set(["Staple", "Vegetable & aromatic", "Protein", "Legume & nut"]);
  const verifiedLiquidAllowed = category === "Liquid" && options?.allowVerifiedLiquid === true;
  if (category !== undefined && !scalableCategories.has(category) && !verifiedLiquidAllowed) {
    return { supported: false, value: amount, reason: "manual_adjustment" };
  }
  const parsed = parseLeadingQuantity(amount);
  if (!parsed) return { supported: false, value: amount, reason: "non_numeric_amount" };
  const scaled = Math.round(parsed.quantity * factor * 100) / 100;
  const formatted = String(scaled);
  return { supported: true, value: formatted + parsed.suffix, reason: null };
}
