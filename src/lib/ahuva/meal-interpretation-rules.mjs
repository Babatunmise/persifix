const GUIDANCE = [
  {
    nutrientId: "sodium",
    title: "Sodium and blood pressure",
    body: "Sodium is essential, but regularly consuming too much can raise blood pressure. Salt, stock cubes, sauces and processed ingredients can all contribute. The figures below describe each ingredient's reference composition, not the total sodium in your meal.",
    sources: [{ id: "who-sodium-2026", organisation: "World Health Organization", title: "Sodium reduction", url: "https://www.who.int/news-room/fact-sheets/detail/sodium-reduction" }],
  },
  {
    nutrientId: "saturated_fat",
    title: "The type of fat matters",
    body: "Saturated fat can raise LDL cholesterol. Replacing some sources with unsaturated fats can support healthier blood lipids. These are ingredient reference values, not a calculation of the amount you ate.",
    sources: [
      { id: "aha-saturated-fat", organisation: "American Heart Association", title: "Saturated fats", url: "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats/saturated-fats" },
      { id: "aha-fats-in-foods", organisation: "American Heart Association", title: "Fats in foods", url: "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats/fats-in-foods" },
    ],
  },
  {
    nutrientId: "dietary_fibre",
    title: "Fibre and a healthy eating pattern",
    body: "Dietary fibre supports digestive health and is part of a healthy eating pattern. Whole grains, pulses, vegetables and fruits are useful sources. The values below describe the ingredients per reference quantity, not a per-meal target.",
    sources: [{ id: "who-healthy-diet", organisation: "World Health Organization", title: "Healthy diet", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" }],
  },
  {
    nutrientId: "potassium",
    title: "Potassium needs personal context",
    body: "Potassium is an essential mineral, but more is not automatically better for everyone. Kidney function and some medicines can affect individual potassium needs. These reference values are not a personal target.",
    sources: [{ id: "nkf-potassium", organisation: "National Kidney Foundation", title: "Potassium", url: "https://www.kidney.org/kidney-topics/potassium" }],
  },
];

function referenceValuesFor(evidence, nutrientId) {
  return (evidence.ingredients ?? [])
    .flatMap((ingredient) => (ingredient.nutrientComposition ?? [])
      .filter((item) => item.nutrientId === nutrientId && Number.isFinite(item.valuePer100gEdible))
      .map((item) => ({
        ingredientName: ingredient.name,
        amount: item.valuePer100gEdible,
        unit: item.unit,
        confidenceClass: item.confidenceClass ?? null,
      })));
}

/**
 * Explain verified ingredient composition without inventing a meal total.
 * Reference values are per 100 g edible portion and are not estimates of intake.
 */
export function interpretMealEvidence(evidence) {
  if (!evidence || evidence.schemaVersion !== 1 || evidence.status === "blocked") {
    return { status: "blocked", insights: [], dataGaps: ["validated_meal_evidence_required"] };
  }

  const insights = [];
  const dataGaps = [];
  for (const guidance of GUIDANCE) {
    const referenceValues = referenceValuesFor(evidence, guidance.nutrientId);
    if (!referenceValues.length) {
      dataGaps.push({ nutrientId: guidance.nutrientId, reason: "ingredient_reference_composition_unavailable", missingIsNotZero: true });
      continue;
    }
    insights.push({
      id: guidance.nutrientId + "-reference-context",
      nutrientId: guidance.nutrientId,
      title: guidance.title,
      body: guidance.body,
      referenceBasis: "per 100 g edible portion",
      referenceValues,
      sources: guidance.sources,
      limitations: ["Ingredient reference composition only. It is not the amount consumed or a meal-level total."],
    });
  }

  return {
    status: insights.length ? "available" : "insufficient_evidence",
    insights,
    dataGaps,
    policy: {
      noMealHealthScore: true,
      noPerMealDailyLimitConversion: true,
      noPersonalisedTargets: true,
      noDiagnosisOrTreatmentAdvice: true,
      missingNutrientsAreNotZero: true,
      noMealTotalWithoutQuantities: true,
    },
  };
}
