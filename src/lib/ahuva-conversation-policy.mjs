const TASK = "Task: deliver the help the user requested. Review the complete meal and distinguish confirmed ingredients, seasonings, available equipment, quantities, preparation methods, recipe yield, people eating and the user's intended portion. Identify material uncertainties only. Ask all necessary questions together in one batch of no more than five; do not ask about details already supplied or routine adjustments that can be handled safely in the final directive. After the batch is answered, complete the review without a second clarification round. For a health-oriented improvement, recommend specific ingredient changes and cooking-process improvements that preserve the intended dish. Prioritise resources explicitly confirmed as available. If a preferred ingredient or appliance is not confirmed, label the suggestion conditional and provide a fallback using confirmed resources where possible; never imply that an unconfirmed resource is available or make a purchase necessary. Give practical quantities and timing only when justified by the known recipe, yield and reliable cooking guidance. Never invent amounts already added or nutrient calculations. Distinguish total batch yield from personal servings. Include relevant food-safety instructions. If the user requests cooking help or review only, respect that intent without pushing unnecessary optimisation. Preserve uncertainty, explain limitations briefly, and return a complete, actionable directive.";

export function buildAhuvaMealBrief({ meal, ingredients, seasonings, peopleEating, personalServings, availableEquipment = "", requestedHelp = "make-healthier" }) {
  const totalServings = Math.max(1, peopleEating - 1 + personalServings);
  return [
    `User's own description of the meal and anything they want Ahuva to understand: ${meal}`,
    `Confirmed main ingredients: ${ingredients.length ? ingredients.join("; ") : "None entered separately; interpret the user's own description"}`,
    `Separately confirmed seasonings, sauces, herbs and spices (if any): ${seasonings.length ? seasonings.join("; ") : "None entered separately; interpret the user's own description"}`,
    `Cooking equipment confirmed available: ${availableEquipment.trim() || "Not specified; do not assume any appliance or equipment"}`,
    `User's requested help: ${requestedHelp}`,
    `People eating at this meal, including the user: ${peopleEating}`,
    `Personal servings the user expects to consume across meals: ${personalServings}`,
    `Total portions to prepare, assuming one portion for each other diner: ${totalServings}`,
    TASK,
  ].join("\n");
}

// These are the only meal briefs that the Preview synthetic test gate accepts.
// Keep the set finite, fictional, and free of personal or health information.
export const SYNTHETIC_TEST_FIXTURES = [
  {
    id: "oats",
    label: "Oats and cinnamon",
    meal: "Synthetic oats test",
    ingredients: ["Oats"],
    seasonings: ["Cinnamon"],
    peopleEating: 1,
    personalServings: 1,
  },
  {
    id: "mixed-bowl",
    label: "Rice, lentils and greens",
    meal: "Synthetic rice, lentil and greens bowl",
    ingredients: ["Rice", "Red lentils", "Spinach"],
    seasonings: ["Cumin", "Lemon"],
    peopleEating: 2,
    personalServings: 1,
  },
  {
    id: "packaged-sauce",
    label: "Pasta and packaged sauce",
    meal: "Synthetic pasta with packaged tomato sauce",
    ingredients: ["2 cups cooked pasta"],
    seasonings: ["Packaged tomato sauce"],
    peopleEating: 1,
    personalServings: 1,
  },
  {
    id: "takeaway",
    label: "Fish and chips",
    meal: "Synthetic fish and chips",
    ingredients: ["1 serving battered fish", "1 serving potatoes"],
    seasonings: ["Vinegar"],
    peopleEating: 1,
    personalServings: 1,
  },
  {
    id: "tofu-stir-fry",
    label: "Tofu and vegetables",
    meal: "Synthetic tofu and vegetable stir-fry",
    ingredients: ["200 grams tofu", "1 cup broccoli", "1 carrot"],
    seasonings: ["Soy sauce", "Ginger"],
    peopleEating: 2,
    personalServings: 1,
  },
].map((fixture) => ({
  ...fixture,
  details: buildAhuvaMealBrief(fixture),
}));

export const SYNTHETIC_TEST_BRIEF = SYNTHETIC_TEST_FIXTURES[0].details;

export function getApprovedSyntheticTestFixture(details) {
  if (typeof details !== "string") return null;
  return SYNTHETIC_TEST_FIXTURES.find((fixture) => fixture.details === details) ?? null;
}

export function isApprovedSyntheticTestBrief(details) {
  return Boolean(getApprovedSyntheticTestFixture(details));
}

/**
 * Synthetic fixtures are opt-in test requests only. Their deployment flag
 * must never reject ordinary meal submissions.
 */
export function shouldRejectAhuvaSyntheticRequest({ syntheticTest, testMode, detailsMatch, conversationMatch }) {
  return syntheticTest === true && !(testMode === true && detailsMatch === true && conversationMatch === true);
}

/**
 * Validate a bounded synthetic Preview conversation.
 *
 * The meal brief must be one of the approved fictional fixtures. After that,
 * the conversation may develop naturally: alternating assistant/user turns,
 * with a strict turn and message-size limit. We deliberately do not validate
 * exact assistant wording or predetermined user answers.
 */
export function isSyntheticAhuvaTestRequest(details, conversation) {
  const fixture = getApprovedSyntheticTestFixture(details);
  if (!fixture || !Array.isArray(conversation) ||
      conversation.length < 1 || conversation.length > 10 ||
      conversation.length % 2 !== 1) {
    return false;
  }

  if (conversation[0]?.role !== "user" ||
      conversation[0]?.content !== fixture.details) {
    return false;
  }

  return conversation.every((turn, index) => {
    const expectedRole = index % 2 === 0 ? "user" : "assistant";
    return turn?.role === expectedRole &&
      typeof turn.content === "string" &&
      turn.content.trim().length > 0 &&
      turn.content.length <= 2_400;
  });
}

/**
 * Ask about soy-sauce formulation in the tofu synthetic fixture. Sodium
 * varies materially between regular and reduced-sodium products; no value
 * is inferred. The user can answer naturally in the Preview conversation.
 */
export function getSeasoningFormulationClarification(details, conversation = []) {
  if (typeof details !== "string" ||
      !/^(?:Separately )?confirmed seasonings, sauces, herbs and spices(?: \(if any\))?:.*\bsoy sauce\b/im.test(details)) return null;

  const turns = Array.isArray(conversation) ? conversation : [];
  const alreadyAsked = turns.some((turn) =>
    turn?.role === "assistant" &&
    typeof turn.content === "string" &&
    /regular or reduced-sodium soy sauce/i.test(turn.content),
  );
  if (alreadyAsked || turns.some((turn, index) => index > 0 && turn?.role === "user")) return null;

  return {
    assistantMessage: "The soy sauce formulation can make a meaningful difference to the meal’s sodium content.",
    question: "Is it regular or reduced-sodium soy sauce?",
  };
}

const MEASURE = /\b(?:\d+(?:[./]\d+)?|a|an|one|two|three|four|five|half|quarter)\s*(?:cups?|tablespoons?|tbsp|teaspoons?|tsp|grams?|g|kilograms?|kg|millilit(?:er|re)s?|ml|lit(?:er|re)s?|handfuls?|packets?|sachets?|servings?|slices?|pieces?|bowls?|scoops?|eggs?|cloves?|tomatoes?|onions?|potatoes?|whole|large|medium|small)\b/i;

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasIngredientMeasure(line, ingredient) {
  const name = escapeRegExp(ingredient);
  const quantity = "(?:\\d+(?:[./]\\d+)?|a|an|one|two|three|four|five|half|quarter)";
  const unit = "(?:cups?|tablespoons?|tbsp|teaspoons?|tsp|grams?|g|kilograms?|kg|millilit(?:er|re)s?|ml|lit(?:er|re)s?|handfuls?|packets?|sachets?|servings?|slices?|pieces?|bowls?|scoops?|eggs?|cloves?|tomatoes?|onions?|potatoes?|whole|large|medium|small)";
  return new RegExp(`(?:\\b${quantity}\\s*(?:${unit}\\s*)?(?:of\\s+)?${name}\\b|${name}\\s*[:=( -]*\\s*${quantity}\\s*${unit})`, "i").test(line);
}

/**
 * Ask for the primary ingredient quantity before giving meal-level nutrition guidance.
 * This is a narrow deterministic clarification, not a nutrient calculation.
 */
export function getPrimaryIngredientQuantityClarification(details, conversation = []) {
  if (typeof details !== "string") return null;
  const ingredientLine = details.split(/\r?\n/).find((line) => /^Confirmed main ingredients:/i.test(line.trim()));
  if (!ingredientLine) return null;

  const rawIngredients = ingredientLine.replace(/^Confirmed main ingredients:\s*/i, "").trim();
  const rawPrimaryIngredient = rawIngredients.split(/[;,]/)[0]?.trim();
  const leadingQuantity = /^(?:\d+(?:[./]\d+)?|a|an|one|two|three|four|five|half|quarter)\s*(?:(?:cups?|tablespoons?|tbsp|teaspoons?|tsp|grams?|g|kilograms?|kg|millilit(?:er|re)s?|ml|lit(?:er|re)s?|handfuls?|packets?|sachets?|servings?|slices?|pieces?|bowls?|scoops?|eggs?|cloves?|tomatoes?|onions?|potatoes?|whole|large|medium|small)\s*)?(?:of\s+)?/i;
  const primaryIngredient = rawPrimaryIngredient?.replace(leadingQuantity, "").trim();
  if (!primaryIngredient || /^(?:none|not specified)$/i.test(primaryIngredient)) return null;

  if (hasIngredientMeasure(ingredientLine, primaryIngredient)) return null;

  const turns = Array.isArray(conversation) ? conversation : [];
  const priorAssistantAsked = turns.some((turn) =>
    turn?.role === "assistant" &&
    typeof turn.content === "string" &&
    /(?:how much|what amount|quantity of)/i.test(turn.content) &&
    turn.content.toLowerCase().includes(primaryIngredient.toLowerCase()),
  );
  if (priorAssistantAsked) return null;

  const laterUserTurns = turns.filter((turn, index) => index > 0 && turn?.role === "user" && typeof turn.content === "string");
  if (laterUserTurns.some((turn) => MEASURE.test(turn.content))) return null;

  const ingredientLabel = primaryIngredient.charAt(0).toLocaleLowerCase() + primaryIngredient.slice(1);
  return {
    ingredient: primaryIngredient,
    assistantMessage: `I have the meal and ingredient list. Before I assess its nutritional composition, I need to understand the amount of ${ingredientLabel} you plan to use.`,
    question: `About how much ${ingredientLabel} will you use? A household measure, such as one cup, is fine.`,
  };
}
