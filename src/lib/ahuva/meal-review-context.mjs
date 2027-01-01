const GOAL_CONTEXT = {
  weight_management: "Weight management is a stated interest, not evidence that the user has overweight or needs weight loss. Where the meal supports it, prioritise satisfying, sustainable food patterns and fibre/protein-rich foods. Do not infer BMI, body size, calorie needs or a need to lose weight; do not prescribe portions or calories.",
  blood_pressure: "Blood pressure is a stated interest, not evidence of hypertension. Where supported by the listed ingredients, prioritise sodium-related considerations such as salt, stock, bouillon, sauces and seasonings, alongside the overall food pattern. Do not set a sodium target or imply food replaces clinical care.",
  cardiovascular_health: "Cardiovascular health is a stated interest. If no condition is selected, frame observations as general cardiovascular-health education and prevention context; do not assume an existing diagnosis. If a condition is selected, use only its directly relevant, general food context.",
};

const CONDITION_CONTEXT = {
  hypertension: "The user selected high blood pressure (hypertension) as a condition they are managing. Prioritise sodium-related food context only when supported by the listed ingredients; do not set individual clinical targets or advise medication changes.",
  coronary_artery_disease: "The user selected coronary artery disease or angina. Keep food guidance general, cardiovascular-aware and evidence-grounded; do not imply a meal treats the condition.",
  previous_heart_attack: "The user selected a previous heart attack. Explain relevant general cardiovascular food-pattern considerations without implying a meal prevents another event or replaces their care plan.",
  heart_failure: "The user selected heart failure. Do not prescribe fluid, sodium or potassium limits; these are individualised clinical decisions. Explain only supported general food context.",
  atrial_fibrillation: "The user selected atrial fibrillation. Do not advise medication changes or make unsupported claims about food and rhythm control.",
  other_arrhythmia: "The user selected another heart rhythm disorder. Do not make condition-specific treatment claims; keep guidance general and evidence-grounded.",
  stroke_tia: "The user selected a previous stroke or transient ischaemic attack. Explain relevant general cardiovascular food-pattern considerations without implying food replaces secondary prevention or clinical care.",
  peripheral_artery_disease: "The user selected peripheral artery disease. Keep food guidance general and cardiovascular-aware; do not imply food treats arterial disease.",
  heart_valve_disease: "The user selected heart valve disease. Avoid unsupported condition-specific dietary claims; keep guidance general and evidence-grounded.",
  cardiomyopathy: "The user selected cardiomyopathy. Do not prescribe fluid, sodium or nutrient limits; these require individual clinical guidance.",
  congenital_heart_disease: "The user selected congenital heart disease. Do not assume its type or severity; keep guidance general and do not replace specialist care.",
  high_cholesterol: "The user selected high cholesterol or dyslipidaemia. Explain relevant meal features such as saturated fat and fibre only when supported by the available ingredient evidence; do not set treatment targets.",
  other_condition: "The user selected another cardiovascular condition. Do not infer its nature; keep guidance general and evidence-grounded.",
  unsure_condition: "The user is unsure of the exact cardiovascular condition. Do not guess or infer a diagnosis; keep guidance general.",
};

const CONDITION_PREFIX = "cv_condition:";

/** @param {{ profileName?: unknown, goals?: unknown, meal: string, ingredients: string, clarifications?: Array<{ question: string, answer: string }> }} input */
export function buildMealReviewContext(input) {
  const { profileName, goals, meal, ingredients, clarifications } = input;
  const savedGoals = Array.isArray(goals) ? goals.filter((goal) => typeof goal === "string") : [];
  const selectedGoalContext = savedGoals
    .filter((goal) => Object.hasOwn(GOAL_CONTEXT, goal))
    .map((goal) => GOAL_CONTEXT[goal]);
  const hasCardiovascularGoal = savedGoals.includes("cardiovascular_health");
  const selectedConditionContext = hasCardiovascularGoal
    ? savedGoals.flatMap((goal) => {
        if (!goal.startsWith(CONDITION_PREFIX)) return [];
        const condition = CONDITION_CONTEXT[goal.slice(CONDITION_PREFIX.length)];
        return condition ? [condition] : [];
      })
    : [];
  const safeClarifications = Array.isArray(clarifications) ? clarifications : [];

  return [
    typeof profileName === "string" && profileName.trim()
      ? `Preferred name: ${profileName.trim().slice(0, 80)}`
      : "",
    selectedGoalContext.length
      ? `Meal goals (priorities, not diagnoses or clinical instructions): ${selectedGoalContext.join("; ")}`
      : "",
    selectedConditionContext.length
      ? `User-selected condition context (self-reported, not independently verified): ${selectedConditionContext.join("; ")}`
      : "",
    `Meal: ${meal}`,
    `Ingredients: ${ingredients}`,
    safeClarifications.length
      ? `User clarification answers:\n${safeClarifications.map((item) => `- ${item.question}: ${item.answer}`).join("\n")}`
      : "",
  ].filter(Boolean).join("\n\n");
}
