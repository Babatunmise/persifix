const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const isOptionalText = (value, max) => value === undefined || value === null || (typeof value === "string" && value.length <= max);
const ALLOWED_ROOT = new Set(["consent", "description", "mode", "action", "preparations", "mealIngredients", "mealContext", "conversation"]);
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

  const rawMealContext = value.mealContext ?? {};
  if (!isRecord(rawMealContext) || Object.keys(rawMealContext).some((key) => !["ingredientDetails", "cookingFat"].includes(key)) ||
      !isOptionalText(rawMealContext.ingredientDetails, 800) || !isOptionalText(rawMealContext.cookingFat, 240)) {
    return { ok: false, reason: "invalid_meal_context" };
  }
  const mealContext = {
    ingredientDetails: (rawMealContext.ingredientDetails ?? "").trim(),
    cookingFat: (rawMealContext.cookingFat ?? "").trim(),
  };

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
      mealContext,
      conversation,
    },
  };
}


const RESPONSE_KEYS = new Set(["status", "assistantMessage", "interpretation", "questions", "recommendations", "preparationGuidance", "plan"]);
const RESPONSE_RESTRICTED = /\b(?:lowers?|reduces?|treats?|prevents?|cures?|controls?)\s+(?:blood pressure|hypertension|cholesterol|heart disease|cardiovascular disease)\b|\b(?:heart[- ]healthy|blood[- ]pressure[- ]friendly|bp[- ]friendly|low[- ]sodium|low[- ]salt)\b|\b(?:supports?|improves?|benefits?|promotes?)\s+(?:your\s+)?(?:heart|cardiovascular)\s+health\b|\b(?:good|better|best|healthier|safe|suitable|beneficial)\s+for\s+(?:(?:people|someone|those)\s+with\s+)?(?:your\s+)?(?:blood pressure|hypertension|cholesterol|heart health|cardiovascular health)\b|\b\d+(?:\.\d+)?\s?(?:mg|mcg|µg|mmol|kcal)\b|\b(?:internal temperature|safe to eat|food safety|refrigerat(?:e|ion)|storage instructions|leftovers)\b/i;
const RESPONSE_MEASURED = /\b(?:\d+(?:[.,]\d+)?(?:\/\d+)?|½|¼|¾|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half(?: a)?|quarter(?: a)?)\s*(?:kg|g|mg|ml|l|cups?|tablespoons?|tbsp|teaspoons?|tsp|pinches?|dashes?|handfuls?|cloves?|bulbs?|pieces?|cubes?|ladles?|splashes?)\b/gi;
const normalizeName = (value) => String(value ?? "").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const normalizeAmount = (value) => String(value ?? "").toLocaleLowerCase().replace(/[½]/g, "1/2").replace(/[¼]/g, "1/4").replace(/[¾]/g, "3/4").replace(/\s+/g, " ").replace(/\bcups?\b/g, "cup").replace(/\btablespoons?\b|\btbsp\b/g, "tbsp").replace(/\bteaspoons?\b|\btsp\b/g, "tsp").replace(/\bgrams?\b/g, "g").replace(/\bkilograms?\b/g, "kg").replace(/\bmillilit(?:er|re)s?\b/g, "ml").replace(/\blit(?:er|re)s?\b/g, "l").trim();

/**
 * Validate model output against the V2 request context. Ingredient names may
 * only be drawn from the meal-wide user list; numeric amounts must match the
 * amount supplied for that same ingredient. No lifecycle or pantry fields.
 */
export function normalizeCookingAssistantV2Response(value, options = {}) {
  if (!isRecord(value) || Object.keys(value).some((key) => !RESPONSE_KEYS.has(key))) return { ok: false, reason: "invalid_response_shape" };
  if (!["ready", "needs_clarification"].includes(value.status) || !isText(value.assistantMessage, 1200)) return { ok: false, reason: "invalid_response_status_or_message" };
  const interpretation = value.interpretation === undefined ? "" : value.interpretation;
  if (typeof interpretation !== "string" || interpretation.length > 1200) return { ok: false, reason: "invalid_response_interpretation" };
  const questions = value.questions ?? [];
  if (!Array.isArray(questions) || questions.length > 1 || questions.some((item) => !isText(item, 300))) return { ok: false, reason: "invalid_response_questions" };
  const recommendations = value.recommendations ?? [];
  if (!Array.isArray(recommendations) || recommendations.length > 3 || recommendations.some((item) => !isRecord(item) || Object.keys(item).some((key) => !["title", "detail"].includes(key)) || !isText(item.title, 120) || !isText(item.detail, 400))) return { ok: false, reason: "invalid_response_recommendations" };
  if (value.status === "needs_clarification" && questions.length !== 1) return { ok: false, reason: "clarification_question_required" };
  if (value.status === "ready" && questions.length !== 0) return { ok: false, reason: "ready_response_has_questions" };
  if (value.plan !== null) return { ok: false, reason: "top_level_plan_not_allowed" };

  const expected = Array.isArray(options.expectedPreparations) ? options.expectedPreparations : [];
  const rawGuidance = value.preparationGuidance;
  if (!Array.isArray(rawGuidance) || rawGuidance.length !== expected.length || rawGuidance.length < 1 || rawGuidance.length > 8) return { ok: false, reason: "preparation_guidance_count_mismatch" };
  const knownIngredients = Array.isArray(options.mealIngredients) ? options.mealIngredients : [];
  const guidance = [];
  const seen = new Set();
  const clarificationQuestions = [...questions];

  for (let index = 0; index < rawGuidance.length; index += 1) {
    const item = rawGuidance[index];
    const expectedItem = expected[index];
    if (!isRecord(item) || Object.keys(item).some((key) => !["preparationId", "preparationName", "status", "assistantMessage", "questions", "recommendations", "plan"].includes(key)) ||
        !isText(item.preparationId, 100) || !isText(item.preparationName, 100) || !["ready", "needs_clarification"].includes(item.status) ||
        !isText(item.assistantMessage, 600) || seen.has(item.preparationId)) return { ok: false, reason: "invalid_preparation_guidance_item" };
    if (item.preparationId !== expectedItem.id || item.preparationName.trim() !== expectedItem.name) return { ok: false, reason: "preparation_identity_drift" };
    const itemQuestions = item.questions ?? [];
    if (!Array.isArray(itemQuestions) || itemQuestions.length > 1 || itemQuestions.some((question) => !isText(question, 300)) ||
        (item.status === "needs_clarification" && itemQuestions.length !== 1) ||
        (item.status === "ready" && itemQuestions.length !== 0)) return { ok: false, reason: "invalid_preparation_questions" };
    clarificationQuestions.push(...itemQuestions);
    const itemRecommendations = item.recommendations ?? [];
    if (!Array.isArray(itemRecommendations) || itemRecommendations.length > 3 || itemRecommendations.some((entry) => !isRecord(entry) || Object.keys(entry).some((key) => !["title", "detail"].includes(key)) || !isText(entry.title, 120) || !isText(entry.detail, 400))) return { ok: false, reason: "invalid_preparation_recommendations" };

    let plan = item.plan ?? null;
    if (item.status === "needs_clarification" && plan !== null) return { ok: false, reason: "clarification_plan_not_allowed" };
    if (plan !== null) {
      if (!isRecord(plan) || Object.keys(plan).some((key) => !["quantityContext", "preparation", "ingredients"].includes(key)) ||
          typeof plan.quantityContext !== "string" || plan.quantityContext !== (expectedItem.quantityContext ?? "") ||
          !Array.isArray(plan.preparation) || plan.preparation.length > 8 || plan.preparation.some((step) => !isText(step, 500)) ||
          !Array.isArray(plan.ingredients) || plan.ingredients.length > 30) return { ok: false, reason: "invalid_preparation_plan" };
      const planIngredients = [];
      for (const ingredient of plan.ingredients) {
        if (!isRecord(ingredient) || Object.keys(ingredient).some((key) => !["name", "amount"].includes(key)) ||
            !isText(ingredient.name, 160) || !isOptionalText(ingredient.amount, 80)) return { ok: false, reason: "invalid_plan_ingredient" };
        const known = knownIngredients.find((entry) => normalizeName(entry.name) === normalizeName(ingredient.name));
        if (!known) return { ok: false, reason: "ingredient_not_in_meal_list" };
        const outputAmount = normalizeAmount(ingredient.amount ?? "");
        const suppliedAmount = normalizeAmount(known.amount ?? "");
        const qualitative = new Set(["to taste", "as needed", "as desired", "adjust to taste", "optional"]);
        if (outputAmount && !qualitative.has(outputAmount) && outputAmount !== suppliedAmount) return { ok: false, reason: "unverified_ingredient_amount" };
        planIngredients.push({ name: ingredient.name.trim(), amount: (ingredient.amount ?? "").trim() });
      }
      plan = { quantityContext: plan.quantityContext, preparation: plan.preparation.map((step) => step.trim()), ingredients: planIngredients };
    } else if (item.status === "ready" && value.status === "ready" && options.requirePlan === true) {
      return { ok: false, reason: "preparation_plan_required" };
    }

    seen.add(item.preparationId);
    guidance.push({
      preparationId: item.preparationId,
      preparationName: item.preparationName.trim(),
      status: item.status,
      assistantMessage: item.assistantMessage.trim(),
      questions: itemQuestions.map((question) => question.trim()),
      recommendations: itemRecommendations.map((entry) => ({ title: entry.title.trim(), detail: entry.detail.trim() })),
      plan,
    });
  }

  const uniqueClarifications = new Set(clarificationQuestions.map((question) => question.trim().toLocaleLowerCase()));
  if (uniqueClarifications.size > 1) return { ok: false, reason: "too_many_clarification_questions" };
  if (value.status === "ready" && uniqueClarifications.size > 0) return { ok: false, reason: "ready_response_has_clarification" };
  if (value.status === "needs_clarification" && questions.length !== 1) return { ok: false, reason: "clarification_question_required" };
  if (guidance.some((item) => item.questions.length > 0) &&
      guidance.some((item) => item.questions.some((question) => question.trim().toLocaleLowerCase() !== questions[0]?.trim().toLocaleLowerCase()))) {
    return { ok: false, reason: "preparation_clarification_mismatch" };
  }
  const narrative = [value.assistantMessage, interpretation, ...questions, ...recommendations.flatMap((item) => [item.title, item.detail]),
    ...guidance.flatMap((item) => [item.assistantMessage, ...item.questions, ...item.recommendations.flatMap((entry) => [entry.title, entry.detail]), ...(item.plan ? [...item.plan.preparation] : [])])].join(" ");
  if (RESPONSE_RESTRICTED.test(narrative)) return { ok: false, reason: "unreviewed_health_or_safety_claim" };
  if ([...narrative.matchAll(new RegExp(RESPONSE_MEASURED.source, "gi"))].length) return { ok: false, reason: "unverified_quantity_in_response" };
  if (/\b\d+\s*(?:minutes?|mins?|hours?|hrs?|°\s?[cf]|degrees?\s*[cf]?)\b/i.test(narrative)) return { ok: false, reason: "unverified_cooking_time_or_temperature" };

  return {
    ok: true,
    value: {
      status: value.status,
      assistantMessage: value.assistantMessage.trim(),
      interpretation: interpretation.trim(),
      questions: questions.map((question) => question.trim()),
      recommendations: recommendations.map((item) => ({ title: item.title.trim(), detail: item.detail.trim() })),
      preparationGuidance: guidance,
      plan: null,
    },
  };
}
