export type SnackLabelBasis = "serving" | "100g";

export type SnackReviewInput = {
  basis: SnackLabelBasis;
  servingSizeGrams: number | null;
  servingsPlanned: number | null;
  plannedPortionGrams: number | null;
  sodiumMgPerBasis: number | null;
  saltGramsPerBasis: number | null;
  saturatedFatGramsPerBasis: number | null;
  fibreGramsPerBasis: number | null;
};

export type SnackReviewResult = {
  portionGrams: number;
  sodiumMg: number | null;
  sodiumFromSalt: boolean;
  saturatedFatGrams: number | null;
  fibreGrams: number | null;
};

function isPositiveFinite(value: number | null): value is number {
  return value !== null && Number.isFinite(value) && value > 0;
}

function isNonNegativeFinite(value: number | null): value is number {
  return value !== null && Number.isFinite(value) && value >= 0;
}

/**
 * Converts declared label values into the amounts in the user's chosen portion.
 * This function never estimates missing nutrient values.
 */
export function calculateSnackReview(input: SnackReviewInput): SnackReviewResult | null {
  let portionGrams: number;
  let scaleFactor: number;

  if (input.basis === "serving") {
    if (!isPositiveFinite(input.servingSizeGrams) || !isPositiveFinite(input.servingsPlanned)) {
      return null;
    }
    portionGrams = input.servingSizeGrams * input.servingsPlanned;
    scaleFactor = input.servingsPlanned;
  } else {
    if (!isPositiveFinite(input.plannedPortionGrams)) return null;
    portionGrams = input.plannedPortionGrams;
    scaleFactor = input.plannedPortionGrams / 100;
  }

  const sodiumFromSalt = !isNonNegativeFinite(input.sodiumMgPerBasis) &&
    isNonNegativeFinite(input.saltGramsPerBasis);
  const sodiumPerBasis = isNonNegativeFinite(input.sodiumMgPerBasis)
    ? input.sodiumMgPerBasis
    : isNonNegativeFinite(input.saltGramsPerBasis)
      ? input.saltGramsPerBasis * 400
      : null;

  return {
    portionGrams,
    sodiumMg: sodiumPerBasis === null ? null : sodiumPerBasis * scaleFactor,
    sodiumFromSalt,
    saturatedFatGrams: isNonNegativeFinite(input.saturatedFatGramsPerBasis)
      ? input.saturatedFatGramsPerBasis * scaleFactor
      : null,
    fibreGrams: isNonNegativeFinite(input.fibreGramsPerBasis)
      ? input.fibreGramsPerBasis * scaleFactor
      : null,
  };
}
