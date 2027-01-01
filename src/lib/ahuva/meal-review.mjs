const text = (value, max) =>
  typeof value === "string" && value.trim().length > 0 && value.trim().length <= max;

const hasUnsupportedNutrientNumber = (value) =>
  /\b\d+(?:\.\d+)?\s*(?:mg|mcg|µg|g|grams?|kcal|calories?|kilojoules?|%)\b/i.test(value);

function safeText(value, max) {
  return text(value, max) && !hasUnsupportedNutrientNumber(value);
}

function textList(value, maxItems, maxLength) {
  if (!Array.isArray(value) || value.length > maxItems) return null;
  const result = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const fields = Object.entries(item);
    if (fields.some(([key, field]) =>
      !["title", "explanation", "name", "contribution", "heartRelevance", "whyItMatters", "optionalAdjustment", "reason"].includes(key) ||
      !safeText(field, maxLength)
    )) return null;
    result.push(Object.fromEntries(fields.map(([key, field]) => [key, field.trim()])));
  }
  return result;
}

function meaningfulTokens(value) {
  return new Set(String(value).toLocaleLowerCase().normalize("NFKC").match(/[a-z0-9]+/g) ?? []);
}

export function validateMealReview(value, suppliedIngredients = "") {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ok: false, error: "invalid_object" };
  if (!safeText(value.understanding, 900)) return { ok: false, error: "invalid_understanding" };
  if (!Array.isArray(value.ingredients) || value.ingredients.length < 1 || value.ingredients.length > 16) return { ok: false, error: "invalid_ingredients" };
  const ingredients = value.ingredients.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item) ||
        !safeText(item.name, 120) || !safeText(item.contribution, 420) || !safeText(item.heartRelevance, 420)) return null;
    return { name: item.name.trim(), contribution: item.contribution.trim(), heartRelevance: item.heartRelevance.trim() };
  });
  if (ingredients.some((item) => !item)) return { ok: false, error: "invalid_ingredient" };
  if (suppliedIngredients) {
    const suppliedTokens = meaningfulTokens(suppliedIngredients);
    const groundedIngredients = ingredients.filter((item) =>
      [...meaningfulTokens(item.name)].some((token) => token.length > 2 && suppliedTokens.has(token))
    );
    // A model may occasionally append an inferred ingredient (for example,
    // water or cooking oil) that the user did not list. Exclude that item
    // rather than failing an otherwise usable whole-meal assessment.
    if (groundedIngredients.length === 0) {
      return { ok: false, error: "ingredient_not_in_user_input" };
    }
    ingredients.splice(0, ingredients.length, ...groundedIngredients);
  }

  const strengths = textList(value.strengths, 4, 500);
  const considerations = textList(value.considerations, 4, 600);
  if (!strengths || strengths.some((item) => !item.title || !item.explanation) ||
      !considerations || considerations.some((item) => !item.title || !item.whyItMatters || !item.optionalAdjustment || !item.reason)) {
    return { ok: false, error: "invalid_guidance" };
  }

  const overall = value.overall;
  const verdicts = new Set(["Supportive foundation", "Mixed picture", "Worth improving", "Not enough information"]);
  if (!overall || typeof overall !== "object" || Array.isArray(overall) ||
      !verdicts.has(overall.verdict) || !safeText(overall.summary, 900) || !safeText(overall.confidenceNote, 500)) {
    return { ok: false, error: "invalid_overall" };
  }

  return {
    ok: true,
    value: {
      understanding: value.understanding.trim(),
      ingredients,
      strengths,
      considerations,
      overall: { verdict: overall.verdict, summary: overall.summary.trim(), confidenceNote: overall.confidenceNote.trim() },
    },
  };
}
