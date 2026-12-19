const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const isOptionalText = (value, max) => value === undefined || value === null || (typeof value === "string" && value.length <= max);
const ALLOWED_ROOT = new Set(["consent", "description", "mode", "action", "preparations", "mealIngredients", "conversation"]);
const ALLOWED_PREPARATION = new Set(["id", "name", "quantityContext", "cookingMethod", "ingredientDetails", "cookingSteps", "sodiumUse", "cookingFat"]);
const ALLOWED_INGREDIENT = new Set(["name", "amount", "preparationState"]);
const ALLOWED_TURN = new Set(["role", "content"]);
const INGREDIENT_STATES = new Set(["raw", "cooked", "processed", "prepared"]);

/**
 * Validate the founder-approved Cooking AI request shape.
 * The ingredient list is explicitly meal-wide and quantity context is kept as
 * the original conversational note. Legacy lifecycle and portion fields fail closed.
 *
 * @param {unknown} value
 * @returns {{ok:true,value:object}|{ok:false,reason:string}}
 */
export function normalizeCookingAssistantRequest(value) {
  if (!isRecord(value)) return { ok: false, reason: "request_not_object" };
  if (Object.keys(value).some((key) => !ALLOWED_ROOT.has(key))) return { ok: false, reason: "unexpected_request_field" };
  if (value.consent !== true) return { ok: false, reason: "explicit_consent_required" };
  if (!isText(value.description, 1200)) return { ok: false, reason: "invalid_meal_description" };
  if (value.mode !== "your-way" && value.mode !== "ahuvas-way") return { ok: false, reason: "invalid_mode" };
  if (!["meal_review", "improve", "guided_cooking", "follow_up"].includes(value.action)) return { ok: false, reason: "invalid_action" };
  if (!Array.isArray(value.preparations) || value.preparations.length < 1 || value.preparations.length > 8) return { ok: false, reason: "invalid_preparations" };

  const ids = new Set();
  const preparations = [];
  for (const item of value.preparations) {
    if (!isRecord(item) || Object.keys(item).some((key) => !ALLOWED_PREPARATION.has(key))) return { ok: false, reason: "invalid_preparation_fields" };
    if (!isText(item.id, 100) || !isText(item.name, 100) || ids.has(item.id)) return { ok: false, reason: "invalid_preparation_identity" };
    if (!isOptionalText(item.quantityContext, 240)) return { ok: false, reason: "invalid_quantity_context" };
    for (const key of ["cookingMethod", "ingredientDetails"]) {
      if (!isOptionalText(item[key], 800)) return { ok: false, reason: "invalid_preparation_context" };
    }
    for (const key of ["sodiumUse", "cookingFat"]) {
      if (!isOptionalText(item[key], 240)) return { ok: false, reason: "invalid_preparation_context" };
    }
    const cookingSteps = item.cookingSteps ?? [];
    if (!Array.isArray(cookingSteps) || cookingSteps.length > 20 || cookingSteps.some((step) => !isText(step, 500))) return { ok: false, reason: "invalid_cooking_steps" };
    ids.add(item.id);
    preparations.push({
      id: item.id.trim(),
      name: item.name.trim(),
      quantityContext: (item.quantityContext ?? "").trim(),
      cookingMethod: (item.cookingMethod ?? "").trim(),
      ingredientDetails: (item.ingredientDetails ?? "").trim(),
      cookingSteps: cookingSteps.map((step) => step.trim()),
      sodiumUse: (item.sodiumUse ?? "").trim(),
      cookingFat: (item.cookingFat ?? "").trim(),
    });
  }

  if (!Array.isArray(value.mealIngredients) || value.mealIngredients.length > 200) return { ok: false, reason: "invalid_meal_ingredients" };
  const mealIngredients = [];
  for (const item of value.mealIngredients) {
    if (!isRecord(item) || Object.keys(item).some((key) => !ALLOWED_INGREDIENT.has(key)) || !isText(item.name, 160) || !isOptionalText(item.amount, 80)) {
      return { ok: false, reason: "invalid_meal_ingredient" };
    }
    if (item.preparationState !== undefined && !INGREDIENT_STATES.has(item.preparationState)) return { ok: false, reason: "invalid_ingredient_state" };
    mealIngredients.push({
      name: item.name.trim(),
      amount: (item.amount ?? "").trim(),
      ...(item.preparationState ? { preparationState: item.preparationState } : {}),
    });
  }

  if (!Array.isArray(value.conversation) || value.conversation.length > 8) return { ok: false, reason: "invalid_conversation" };
  const conversation = [];
  for (const turn of value.conversation) {
    if (!isRecord(turn) || Object.keys(turn).some((key) => !ALLOWED_TURN.has(key)) ||
        !["user", "assistant"].includes(turn.role) || !isText(turn.content, 1200)) return { ok: false, reason: "invalid_conversation_turn" };
    conversation.push({ role: turn.role, content: turn.content.trim() });
  }

  return {
    ok: true,
    value: {
      consent: true,
      description: value.description.trim(),
      mode: value.mode,
      action: value.action,
      preparations,
      mealIngredients,
      conversation,
    },
  };
}
