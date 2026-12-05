const PREPARATION_STATES = new Set(["raw", "cooked", "processed", "prepared"]);
const INTENDED_USES = new Set(["single_occasion", "extended_use", "undecided"]);

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** Validate and normalise a saved Cooking snapshot before it enters editable UI state. */
export function restoreSavedMealSnapshot(snapshot, fallbackTitle = "Saved meal") {
  if (!isRecord(snapshot) || !Array.isArray(snapshot.preparations) || snapshot.preparations.length === 0 || snapshot.preparations.length > 40) {
    return null;
  }

  const preparations = [];
  for (const rawPreparation of snapshot.preparations) {
    if (!isRecord(rawPreparation) || typeof rawPreparation.id !== "string" || !rawPreparation.id || typeof rawPreparation.name !== "string" || !Array.isArray(rawPreparation.ingredients) || rawPreparation.ingredients.length === 0 || rawPreparation.ingredients.length > 80) {
      return null;
    }

    const ingredients = [];
    for (const rawIngredient of rawPreparation.ingredients) {
      if (!isRecord(rawIngredient) || typeof rawIngredient.id !== "string" || !rawIngredient.id || typeof rawIngredient.name !== "string" || typeof rawIngredient.amount !== "string") {
        return null;
      }
      const preparationState = typeof rawIngredient.preparationState === "string" && PREPARATION_STATES.has(rawIngredient.preparationState)
        ? rawIngredient.preparationState
        : undefined;
      ingredients.push({
        id: rawIngredient.id,
        identityId: typeof rawIngredient.identityId === "string" && rawIngredient.identityId ? rawIngredient.identityId : rawIngredient.id,
        name: rawIngredient.name,
        amount: rawIngredient.amount,
        ...(preparationState ? { preparationState } : {}),
        ...(typeof rawIngredient.foodRecordId === "string" ? { foodRecordId: rawIngredient.foodRecordId } : {}),
        ...(typeof rawIngredient.foodRecordName === "string" ? { foodRecordName: rawIngredient.foodRecordName } : {}),
      });
    }

    preparations.push({
      id: rawPreparation.id,
      intendedUse: typeof rawPreparation.intendedUse === "string" && INTENDED_USES.has(rawPreparation.intendedUse)
        ? rawPreparation.intendedUse
        : null,
      name: rawPreparation.name,
      ingredients,
      ingredientDraft: "",
      amountDraft: "",
      sodiumUse: typeof rawPreparation.sodiumUse === "string" ? rawPreparation.sodiumUse : "",
      cookingFat: typeof rawPreparation.cookingFat === "string" ? rawPreparation.cookingFat : "",
      portionContext: typeof rawPreparation.portionContext === "string" ? rawPreparation.portionContext : "",
    });
  }

  return {
    mealDescription: typeof snapshot.mealDescription === "string" && snapshot.mealDescription.trim()
      ? snapshot.mealDescription
      : fallbackTitle,
    servings: typeof snapshot.servings === "string" ? snapshot.servings : "",
    preparations,
  };
}
