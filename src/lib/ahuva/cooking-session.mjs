import { validateFoodIdentity, validateIngredientUse } from "./food-identity.mjs";

/**
 * Validate the current, user-entered cooking session without inventing
 * preparation states, amounts, or consumption. Ingredient uses are selected
 * for an intended preparation; they are not treated as confirmed use or intake.
 *
 * @param {Array<{id:string,name:string,ingredients:Array<{id:string,identityId?:string,name:string}>}>} preparations
 * @returns {{valid:boolean,issues:Array<{path:string,issue:string}>}}
 */
export function validateCookingSession(preparations) {
  const issues = [];
  if (!Array.isArray(preparations) || preparations.length === 0) {
    return { valid: false, issues: [{ path: "preparations", issue: "at_least_one_preparation_required" }] };
  }

  const ingredientIdentities = new Map();
  const seenPreparationIds = new Set();
  const seenIngredientUseIds = new Set();

  for (const preparation of preparations) {
    if (!preparation || typeof preparation.id !== "string" || !preparation.id.trim() || seenPreparationIds.has(preparation.id)) {
      issues.push({ path: "preparations", issue: "invalid_or_duplicate_preparation_id" });
      continue;
    }
    seenPreparationIds.add(preparation.id);

    const dishValidation = validateFoodIdentity({
      id: preparation.id,
      type: "dish",
      canonicalName: preparation.name,
      origin: "user_entered",
    });
    issues.push(...dishValidation.issues.map((issue) => ({ path: `preparations.${preparation.id}`, issue })));

    if (!Array.isArray(preparation.ingredients)) {
      issues.push({ path: `preparations.${preparation.id}.ingredients`, issue: "ingredients_must_be_an_array" });
      continue;
    }

    for (const ingredient of preparation.ingredients) {
      const path = `preparations.${preparation.id}.ingredients.${ingredient?.id ?? "unknown"}`;
      const identityId = ingredient?.identityId;
      const identityValidation = validateFoodIdentity({
        id: identityId,
        type: "ingredient",
        canonicalName: ingredient?.name,
        origin: "user_entered",
      });
      issues.push(...identityValidation.issues.map((issue) => ({ path, issue })));

      if (typeof identityId === "string" && identityId.trim() && typeof ingredient?.name === "string" && ingredient.name.trim()) {
        const existingName = ingredientIdentities.get(identityId);
        if (existingName && existingName.toLocaleLowerCase() !== ingredient.name.trim().toLocaleLowerCase()) {
          issues.push({ path, issue: "shared_ingredient_identity_name_mismatch" });
        } else {
          ingredientIdentities.set(identityId, ingredient.name.trim());
        }
      }

      if (typeof ingredient?.id === "string" && ingredient.id.trim()) {
        if (seenIngredientUseIds.has(ingredient.id)) {
          issues.push({ path, issue: "duplicate_ingredient_use_id" });
        }
        seenIngredientUseIds.add(ingredient.id);
      }

      const useValidation = validateIngredientUse({
        id: ingredient?.id,
        ingredientId: identityId,
        preparationId: preparation.id,
        state: "selected",
        preparationState: ingredient?.preparationState,
      });
      issues.push(...useValidation.issues.map((issue) => ({ path, issue })));
    }
  }

  return { valid: issues.length === 0, issues };
}
