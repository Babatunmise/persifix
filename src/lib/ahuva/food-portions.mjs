const CONFIDENCE_CLASSES = new Set(["high", "moderate", "limited", "unrated"]);

/**
 * Convert a food-specific household portion into edible grams.
 * No generic volume-to-mass conversion is performed: the portion must match
 * the exact food identity and unit, and its source must be approved.
 *
 * `portion.mass_g` is the source-backed mass for `portion.quantity` `portion.unit_code`.
 */
export function convertFoodPortionToEdibleMass({
  foodId,
  amount,
  unitCode,
  portion,
  source,
  confirmModerateEstimate = false,
}) {
  const issues = [];
  if (typeof foodId !== "string" || !foodId.trim()) issues.push("food_identity_required");
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) issues.push("portion_amount_must_be_positive_finite");
  if (typeof unitCode !== "string" || !unitCode.trim()) issues.push("portion_unit_required");
  if (!portion || typeof portion !== "object") issues.push("food_specific_portion_required");
  if (issues.length) return { status: "blocked", issues };

  if (portion.foodId !== foodId) issues.push("portion_food_identity_mismatch");
  if (portion.unitCode !== unitCode) issues.push("portion_unit_mismatch");
  if (!Number.isFinite(portion.quantity) || portion.quantity <= 0) issues.push("source_portion_quantity_invalid");
  if (!Number.isFinite(portion.massGrams) || portion.massGrams <= 0) issues.push("source_portion_mass_unavailable");
  if (!CONFIDENCE_CLASSES.has(portion.confidenceClass)) issues.push("source_portion_confidence_invalid");
  if (typeof portion.sourceId !== "string" || !portion.sourceId.trim()) issues.push("portion_source_required");
  if (!source || source.id !== portion.sourceId) issues.push("portion_source_mismatch");
  if (
    source?.useStatus !== "approved" ||
    source?.permittedStorage !== true ||
    source?.permittedRedistribution !== true ||
    source?.importStatus !== "completed"
  ) issues.push("portion_source_not_approved_for_use");

  if (issues.length) return { status: "blocked", issues: [...new Set(issues)] };
  if (portion.confidenceClass === "limited" || portion.confidenceClass === "unrated") {
    return { status: "blocked", issues: ["source_portion_confidence_too_low"] };
  }

  const massGrams = (amount / portion.quantity) * portion.massGrams;
  if (!Number.isFinite(massGrams) || massGrams <= 0) {
    return { status: "blocked", issues: ["converted_edible_mass_invalid"] };
  }

  if (portion.confidenceClass === "moderate" && confirmModerateEstimate !== true) {
    return {
      status: "confirmation_required",
      estimate: {
        massGrams,
        confidence: "moderate",
        sourceId: source.id,
        sourceVersion: source.version ?? null,
        requiresUserConfirmation: true,
      },
    };
  }

  return {
    status: "converted",
    conversion: {
      massGrams,
      confidence: portion.confidenceClass,
      sourceId: source.id,
      sourceVersion: source.version ?? null,
      method: portion.method ?? null,
      userConfirmedEstimate: portion.confidenceClass === "moderate",
    },
  };
}
