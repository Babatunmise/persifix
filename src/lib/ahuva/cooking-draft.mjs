export const AHUVA_DRAFT_STORAGE_KEY = "ahuva-kitchen-studio:draft:v1";
const MAX_DRAFT_BYTES = 64_000;

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const isText = (value, max = 2_000) => typeof value === "string" && value.length <= max;
const isTextMap = (value) => isRecord(value) && Object.entries(value).length <= 20 &&
  Object.entries(value).every(([key, item]) => isText(key, 100) && isText(item, 2_000));
const isScalePlanMap = (value) => isRecord(value) && Object.entries(value).length <= 20 &&
  Object.entries(value).every(([key, plan]) => isText(key, 100) && isRecord(plan) &&
    isText(plan.originalBatch, 40) && isText(plan.targetBatch, 40) &&
    ["cup", "pot", "kg", "g", "L", "ml", "piece", "other"].includes(plan.unit));

/**
 * Build a versioned local cooking draft from the current workspace state.
 * The caller supplies the timestamp so this helper remains deterministic.
 */
export function createCookingDraft(data, savedAt) {
  if (!isRecord(data) || !isText(data.meal, 1_200) || !isText(savedAt, 40)) return null;
  const stages = ["meal", "review", "ingredients", "clarify", "lifecycle", "quantity", "workspace"];
  if (!stages.includes(data.stage)) return null;
  const intendedUses = new Set(["single_occasion", "extended_use", "undecided"]);
  if (!Array.isArray(data.preparationItems) || data.preparationItems.length > 20 ||
      !data.preparationItems.every((item) => isRecord(item) && isText(item.id, 100) && isText(item.name, 160) &&
        (item.intendedUse === undefined || item.intendedUse === null || intendedUses.has(item.intendedUse)))) return null;
  if (!Array.isArray(data.ingredients) || data.ingredients.length > 200 ||
      !data.ingredients.every((item) => isRecord(item) && Number.isSafeInteger(item.id) &&
        isText(item.preparationId, 100) && isText(item.name, 160) && isText(item.amount, 80) &&
        isText(item.unit, 40) && ["undecided", "have", "buy"].includes(item.availability) &&
        (item.amountSource === undefined ||
          (item.amountSource === "user_entered" && item.previousAmount === undefined) ||
          (item.amountSource === "scaled_from_user_recipe" && isText(item.previousAmount, 80))))) return null;
  if (!Array.isArray(data.cookingSteps) || data.cookingSteps.length > 200 ||
      !data.cookingSteps.every((item) => isRecord(item) && isText(item.id, 100) &&
        isText(item.preparationId, 100) && isText(item.text, 1_000) && typeof item.done === "boolean")) return null;
  if (!isScalePlanMap(data.scalePlans)) return null;
  for (const key of ["quantities", "cookingMethods", "workspaceIngredientDrafts", "sodiumUseByPreparation", "cookingFatByPreparation", "ingredientDetailsByPreparation"]) {
    if (!isTextMap(data[key])) return null;
  }
  if (!Number.isSafeInteger(data.clarificationIndex) || data.clarificationIndex < 0 || data.clarificationIndex > 60) return null;
  if (!isText(data.ingredientDraft, 2_000) || !isText(data.selectedPreparationId, 100) ||
      !isText(data.stepDraft, 1_000) || !isText(data.stepPreparationId, 100)) return null;

  const normalizedData = {
    ...data,
    preparationItems: data.preparationItems.map((item) => ({ ...item, intendedUse: item.intendedUse ?? null })),
  };
  return { version: 1, savedAt, data: normalizedData };
}

/**
 * Parse and validate a stored draft. Invalid, oversized or unknown versions fail closed.
 */
export function parseCookingDraft(raw) {
  if (typeof raw !== "string" || raw.length > MAX_DRAFT_BYTES) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1 || !isText(parsed.savedAt, 40)) return null;
    const validated = createCookingDraft(parsed.data, parsed.savedAt);
    return validated ? validated : null;
  } catch {
    return null;
  }
}
