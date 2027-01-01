/**
 * Validate untrusted model output before it becomes a Cooking proposal.
 * This module deliberately does not infer ingredients, quantities, lifecycle,
 * nutrition or clinical suitability.
 */
const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);

const text = (value, max) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;

export function validateMealDecomposition(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "response_not_object" };
  }

  if (!text(value.message, 500)) {
    return { ok: false, error: "invalid_message" };
  }

  if (!Array.isArray(value.preparations) || value.preparations.length < 1 || value.preparations.length > 8) {
    return { ok: false, error: "invalid_preparations" };
  }

  const seen = new Set();
  const preparations = [];
  for (const item of value.preparations) {
    if (!item || typeof item !== "object" || Array.isArray(item) || !text(item.name, 100)) {
      return { ok: false, error: "invalid_preparation" };
    }
    const name = item.name.trim();
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) return { ok: false, error: "duplicate_preparation" };
    seen.add(key);
    if (!["high", "medium", "low"].includes(item.confidence)) {
      return { ok: false, error: "invalid_confidence" };
    }
    preparations.push({ name, confidence: item.confidence });
  }

  // Clarification questions are optional UI guidance, not core meal data.
  // Keep only well-formed questions and never fail an otherwise valid meal
  // proposal because the model emitted one malformed ambiguity.
  const ambiguities = [];
  const ambiguityCandidates = Array.isArray(value.ambiguities) ? value.ambiguities.slice(0, 3) : [];
  for (const item of ambiguityCandidates) {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item) ||
      !text(item.description, 240) ||
      !text(item.question, 240) ||
      !Array.isArray(item.options) ||
      item.options.length < 2 ||
      item.options.length > 3 ||
      item.options.some((option) => !text(option, 100))
    ) {
      continue;
    }
    ambiguities.push({
      description: item.description.trim(),
      question: item.question.trim(),
      options: item.options.map((option) => option.trim()),
    });
  }

  let ingredients;
  if (value.ingredients !== undefined) {
    if (!Array.isArray(value.ingredients) || value.ingredients.length < 1 || value.ingredients.length > 20) {
      return { ok: false, error: "invalid_ingredients" };
    }
    ingredients = [];
    for (const item of value.ingredients) {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item) ||
        !text(item.name, 120) ||
        (item.quantity !== undefined && item.quantity !== null && !text(item.quantity, 40)) ||
        (item.preparationState !== undefined && item.preparationState !== null &&
          !PREPARATION_STATES.has(item.preparationState))
      ) {
        return { ok: false, error: "invalid_ingredient" };
      }
      ingredients.push({
        name: item.name.trim(),
        quantity: typeof item.quantity === "string" ? item.quantity.trim() : null,
        ...(typeof item.preparationState === "string" ? { preparationState: item.preparationState } : {}),
      });
    }
  }

  return {
    ok: true,
    value: {
      message: value.message.trim(),
      preparations,
      ambiguities,
      ...(ingredients ? { ingredients } : {}),
    },
  };
}

/**
 * Create a user-owned manual preparation draft when automatic interpretation
 * is unavailable. Preserve the full description; never guess dish boundaries.
 */
export function createManualPreparationDraft(description) {
  if (!text(description, 1_200)) {
    return { ok: false, error: "invalid_description" };
  }
  return {
    ok: true,
    value: { preparations: [{ name: description.trim() }] },
  };
}
