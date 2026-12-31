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
    ingredientCards: review.ingredients.map((item) => ({
      name: item.name,
      contribution: item.contribution,
      heartRelevance: item.heartRelevance,
    })),
    biggerPicture: {
      summary: review.overall.summary,
      confidenceNote: review.overall.confidenceNote,
      evidence: {
        status: "qualitative_only",
        nutrientReferences: [],
        mealTotalsStatus: "not_calculated",
        limitations: ["No numerical nutrient values or meal totals are included in this qualitative review."],
      },
    },
    opportunities,
  };
}
