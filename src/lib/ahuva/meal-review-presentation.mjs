const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.trim().length <= max;

/**
 * Convert the validated qualitative AI review into Ahuva's versioned,
 * presentation-ready contract. Numeric nutrition evidence is supplied only
 * by separately validated source-backed evidence modules.
 */
export function buildMealReviewPresentation(review) {
  if (!review || typeof review !== "object" ||
      !isText(review.understanding, 900) ||
      !Array.isArray(review.ingredients) || review.ingredients.length < 1 ||
      !review.overall || !isText(review.overall.summary, 900) ||
      !isText(review.overall.confidenceNote, 500)) {
    throw new TypeError("A validated meal review is required.");
  }

  const opportunities = Array.isArray(review.considerations)
    ? review.considerations.slice(0, 4).map((item) => ({
        title: item.title,
        whyItMatters: item.whyItMatters,
        optionalAdjustment: item.optionalAdjustment,
        reason: item.reason,
      }))
    : [];

  return {
    schemaVersion: 2,
    status: "ready",
    overview: {
      understanding: review.understanding,
      verdict: review.overall.verdict,
      strengths: (review.strengths ?? []).map((item) => ({
        title: item.title,
        explanation: item.explanation,
      })),
      priorityConsiderations: opportunities.slice(0, 2).map((item) => item.title),
    },
    ingredientCards: review.ingredients.map((item, index) => ({
      id: `ingredient-${index}`,
      name: item.name,
      contribution: item.contribution,
      heartRelevance: item.heartRelevance,
      referenceValues: [],
    })),
    biggerPicture: {
      summary: review.overall.summary,
      confidenceNote: review.overall.confidenceNote,
      evidence: {
        status: "qualitative_only",
        nutrientReferences: [],
        mealTotalsStatus: "not_calculated",
        limitations: ["No numerical nutrient values or meal totals are included in this qualitative review."],
        compositionGroups: [],
        unavailableNutrients: ["Carbohydrate"],
        insights: [],
      },
    },
    opportunities,
  };
}

const NUTRIENT_LABELS = new Map([
  ["protein", "Protein"],
  ["total_fat", "Total fat"],
  ["carbohydrate", "Carbohydrate"],
  ["energy", "Energy"],
  ["dietary_fibre", "Dietary fibre"],
  ["potassium", "Potassium"],
  ["sodium", "Sodium"],
  ["saturated_fat", "Saturated fat"],
]);
const EXCLUDED_VALUE_TYPES = new Set(["assumed_zero", "provisional", "industry_unverified", "survey_legacy"]);

/**
 * Attach validated per-100 g composition from the authenticated meal-evidence
 * endpoint. Unknown quantities remain unknown; this function never calculates
 * meal totals or infers a household measure.
 */
/** @param {any} [insights] Optional validated response from interpretMealEvidence. */
export function attachIngredientReferenceEvidence(presentation, evidence, insights = null) {
  if (!presentation || presentation.schemaVersion !== 2 ||
      !Array.isArray(presentation.ingredientCards) ||
      !evidence || !Array.isArray(evidence.ingredients)) return presentation;

  const evidenceById = new Map(evidence.ingredients.map((item) => [item.id, item]));
  const ingredientCards = presentation.ingredientCards.map((card) => {
    const sourceIngredient = evidenceById.get(card.id);
    if (!sourceIngredient || !Array.isArray(sourceIngredient.nutrientComposition)) {
      return { ...card, referenceValues: [] };
    }
    const source = sourceIngredient.source;
    const sourceLabel = source && typeof source.name === "string"
      ? [source.name, source.version, source.foodSourceDescription].filter(Boolean).join(" · ")
      : "Verified food-composition source";
    const referenceValues = sourceIngredient.nutrientComposition
      .filter((item) =>
        NUTRIENT_LABELS.has(item.nutrientId) &&
        Number.isFinite(item.valuePer100gEdible) &&
        ["high", "moderate", "unrated"].includes(item.confidenceClass) &&
        !EXCLUDED_VALUE_TYPES.has(item.valueType)
      )
      .map((item) => ({
        label: NUTRIENT_LABELS.get(item.nutrientId),
        nutrientId: item.nutrientId,
        value: item.valuePer100gEdible,
        unit: item.unit,
        basis: "per 100 g edible portion",
        source: sourceLabel,
        confidence: item.confidenceClass === "unrated" ? "not rated" : item.confidenceClass,
      }));
    return { ...card, referenceValues };
  });

  const nutrientReferences = ingredientCards.flatMap((card) =>
    card.referenceValues.map((item) => ({
      ingredientId: card.id,
      ingredientName: card.name,
      ...item,
    }))
  );
  const cardsWithoutReferences = ingredientCards.filter((card) => !card.referenceValues.length).length;
  const hasUnmatched = Array.isArray(evidence.unmatchedIngredients) && evidence.unmatchedIngredients.length > 0;
  const status = nutrientReferences.length === 0
    ? "qualitative_only"
    : (cardsWithoutReferences > 0 || hasUnmatched ? "partial" : "source_backed");

  return {
    ...presentation,
    ingredientCards,
    biggerPicture: {
      ...presentation.biggerPicture,
      evidence: {
        status,
        nutrientReferences,
        mealTotalsStatus: "not_calculated",
        limitations: [
          "Reference values are per 100 g edible portion, not the amount used or consumed.",
          "Meal totals are not calculated because ingredient quantities were not provided.",
          ...(hasUnmatched ? ["Some ingredients did not have a sufficiently specific verified food match."] : []),
        ],
        compositionGroups: [
          { id: "energy", label: "Energy", references: nutrientReferences.filter((item) => item.nutrientId === "energy").map((item) => ({ ingredientName: item.ingredientName, value: item.value, unit: item.unit, confidence: item.confidence })), available: nutrientReferences.some((item) => item.nutrientId === "energy") },
          { id: "carbohydrate", label: "Carbohydrate", references: nutrientReferences.filter((item) => item.nutrientId === "carbohydrate").map((item) => ({ ingredientName: item.ingredientName, value: item.value, unit: item.unit, confidence: item.confidence })), available: nutrientReferences.some((item) => item.nutrientId === "carbohydrate") },
          { id: "protein", label: "Protein", references: nutrientReferences.filter((item) => item.nutrientId === "protein").map((item) => ({ ingredientName: item.ingredientName, value: item.value, unit: item.unit, confidence: item.confidence })), available: nutrientReferences.some((item) => item.nutrientId === "protein") },
          { id: "total_fat", label: "Total fat", references: nutrientReferences.filter((item) => item.nutrientId === "total_fat").map((item) => ({ ingredientName: item.ingredientName, value: item.value, unit: item.unit, confidence: item.confidence })), available: nutrientReferences.some((item) => item.nutrientId === "total_fat") },
          { id: "dietary_fibre", label: "Fibre", references: nutrientReferences.filter((item) => item.nutrientId === "dietary_fibre").map((item) => ({ ingredientName: item.ingredientName, value: item.value, unit: item.unit, confidence: item.confidence })), available: nutrientReferences.some((item) => item.nutrientId === "dietary_fibre") },
        ],
        unavailableNutrients: [
          ...(!nutrientReferences.some((item) => item.nutrientId === "carbohydrate") ? ["Carbohydrate"] : []),
          ...(!nutrientReferences.some((item) => item.nutrientId === "carbohydrate") ? ["Carbohydrate"] : []),
          ...(!nutrientReferences.some((item) => item.nutrientId === "protein") ? ["Protein"] : []),
          ...(!nutrientReferences.some((item) => item.nutrientId === "total_fat") ? ["Total fat"] : []),
          ...(!nutrientReferences.some((item) => item.nutrientId === "dietary_fibre") ? ["Fibre"] : []),
        ],
        insights: insights && Array.isArray(insights.insights)
          ? insights.insights.map((item) => ({
              id: item.id,
              title: item.title,
              body: item.body,
              nutrientId: item.nutrientId,
              referenceValues: Array.isArray(item.referenceValues) ? item.referenceValues : [],
              sources: Array.isArray(item.sources) ? item.sources : [],
            }))
          : [],
      },
    },
  };
}
