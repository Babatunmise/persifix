const GUIDELINE_SOURCES = {
  whoSodium: {
    id: "who-sodium-2026",
    organisation: "World Health Organization",
    title: "Sodium reduction",
    url: "https://www.who.int/news-room/fact-sheets/detail/sodium-reduction",
  },
  ahaSaturatedFat: {
    id: "aha-saturated-fat",
    organisation: "American Heart Association",
    title: "Saturated fats",
    url: "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats/saturated-fats",
  },
  ahaFats: {
    id: "aha-fats-in-foods",
    organisation: "American Heart Association",
    title: "Fats in foods",
    url: "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats/fats-in-foods",
  },
  whoHealthyDiet: {
    id: "who-healthy-diet",
    organisation: "World Health Organization",
    title: "Healthy diet",
    url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
  },
  kidneyPotassium: {
    id: "nkf-potassium",
    organisation: "National Kidney Foundation",
    title: "Potassium",
    url: "https://www.kidney.org/kidney-topics/potassium",
  },
};

function completeNutrient(evidence, nutrientId, displayUnit, sourceUnit = displayUnit, divisor = 1) {
  const item = evidence.nutrientTotals?.find((nutrient) => nutrient.nutrientId === nutrientId);
  if (!item || item.status !== "complete" || !Number.isFinite(item.total) || item.unit !== sourceUnit) return null;
  return {
    ...item,
    total: item.total / divisor,
    unit: displayUnit,
    contributions: (item.contributions ?? []).map((contribution) => ({
      ...contribution,
      amount: Number.isFinite(contribution.amount) ? contribution.amount / divisor : contribution.amount,
      unit: displayUnit,
    })),
  };
}

function contributorsFor(evidence, nutrient) {
  return (nutrient.contributions ?? [])
    .filter((item) => Number.isFinite(item.amount) && item.amount > 0)
    .map((item) => ({
      ingredientUseId: item.ingredientUseId,
      ingredientName: item.ingredientName,
      amount: item.amount,
      unit: item.unit,
      sourceId: item.sourceId,
      sourceVersion: item.sourceVersion,
      sourceLicense: item.sourceLicense,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
}

/**
 * Generate bounded, non-personalised educational observations from a
 * source-backed evidence envelope. No thresholds, scores or clinical advice.
 */
export function interpretMealEvidence(evidence) {
  if (!evidence || evidence.schemaVersion !== 1 || evidence.status === "blocked") {
    return { status: "blocked", insights: [], dataGaps: ["validated_meal_evidence_required"] };
  }

  const insights = [];
  const dataGaps = [];

  const sodium = completeNutrient(evidence, "sodium", "mg");
  if (sodium) {
    insights.push({
      id: "sodium-and-blood-pressure",
      nutrientId: "sodium",
      title: "Where sodium enters this meal",
      body: "Higher sodium intake can raise blood pressure. Salt, stock or seasoning cubes, sauces and processed ingredients can all contribute. The figures below show the measured contributors in this meal; they do not classify the meal as high or low.",
      total: sodium.total,
      unit: sodium.unit,
      contributors: contributorsFor(evidence, sodium),
      sources: [GUIDELINE_SOURCES.whoSodium],
      limitations: ["This is a meal-level composition observation, not a personal sodium target or blood-pressure assessment."],
    });
  } else {
    dataGaps.push({ nutrientId: "sodium", reason: "complete_sodium_total_unavailable", missingIsNotZero: true });
  }

  const saturatedFat = completeNutrient(evidence, "saturated_fat", "g", "mg", 1000);
  if (saturatedFat) {
    insights.push({
      id: "saturated-fat-and-ldl",
      nutrientId: "saturated_fat",
      title: "The type of fat matters",
      body: "Saturated fat can raise LDL cholesterol. Replacing sources of saturated fat with unsaturated fats, such as suitable non-tropical plant oils, can lower LDL. Total fat is not treated as interchangeable with saturated fat.",
      total: saturatedFat.total,
      unit: saturatedFat.unit,
      contributors: contributorsFor(evidence, saturatedFat),
      sources: [GUIDELINE_SOURCES.ahaSaturatedFat, GUIDELINE_SOURCES.ahaFats],
      limitations: ["This describes the meal's measured composition; it does not assess a person's overall dietary pattern or cholesterol."],
    });
  } else {
    dataGaps.push({ nutrientId: "saturated_fat", reason: "complete_saturated_fat_total_unavailable", missingIsNotZero: true });
  }

  const fibre = completeNutrient(evidence, "dietary_fibre", "g", "mg", 1000);
  if (fibre) {
    insights.push({
      id: "fibre-and-food-pattern",
      nutrientId: "dietary_fibre",
      title: "Fibre in the meal",
      body: "Dietary fibre is part of a healthy eating pattern. Whole grains, pulses, vegetables and fruits are useful food sources. This is the amount calculated for this meal, not a per-meal target.",
      total: fibre.total,
      unit: fibre.unit,
      contributors: contributorsFor(evidence, fibre),
      sources: [GUIDELINE_SOURCES.whoHealthyDiet],
      limitations: ["A single meal does not determine the quality of someone's overall diet."],
    });
  } else {
    dataGaps.push({ nutrientId: "dietary_fibre", reason: "complete_fibre_total_unavailable", missingIsNotZero: true });
  }

  const potassium = completeNutrient(evidence, "potassium", "mg");
  if (potassium) {
    insights.push({
      id: "potassium-context",
      nutrientId: "potassium",
      title: "Potassium needs context",
      body: "Potassium is an essential mineral, but more is not automatically better for everyone. Kidney function and some medicines can affect how much potassium a person should consume.",
      total: potassium.total,
      unit: potassium.unit,
      contributors: contributorsFor(evidence, potassium),
      sources: [GUIDELINE_SOURCES.kidneyPotassium],
      limitations: ["No individual potassium target or medication-specific advice is generated."],
    });
  } else {
    dataGaps.push({ nutrientId: "potassium", reason: "complete_potassium_total_unavailable", missingIsNotZero: true });
  }

  const transFat = completeNutrient(evidence, "trans_fat", "g", "mg", 1000);
  if (transFat) {
    insights.push({
      id: "trans-fat-context",
      nutrientId: "trans_fat",
      title: "Trans fat information",
      body: "The available food records report trans fat for this meal. The American Heart Association recommends avoiding trans fats; the source records determine what can be said about their origin.",
      total: transFat.total,
      unit: transFat.unit,
      contributors: contributorsFor(evidence, transFat),
      sources: [GUIDELINE_SOURCES.ahaFats],
      limitations: ["Do not infer industrial origin unless the underlying source identifies it."],
    });
  } else {
    dataGaps.push({ nutrientId: "trans_fat", reason: "trans_fat_data_unavailable", missingIsNotZero: true });
  }

  if (evidence.status !== "complete") {
    dataGaps.push({
      nutrientId: null,
      reason: "meal_evidence_incomplete",
      missingIsNotZero: true,
    });
  }

  return {
    status: insights.length > 0 ? "available" : "insufficient_evidence",
    insights,
    dataGaps,
    policy: {
      noMealHealthScore: true,
      noPerMealDailyLimitConversion: true,
      noPersonalisedTargets: true,
      noDiagnosisOrTreatmentAdvice: true,
      missingNutrientsAreNotZero: true,
    },
  };
}
