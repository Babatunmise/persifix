const FOOD_ROLES = [
  { id: "staple", terms: ["rice", "yam", "cassava", "potato", "plantain", "pasta", "bread", "maize", "corn", "oats"], title: "Starchy staple", description: "Provides much of the meal's carbohydrate and energy." },
  { id: "pulse", terms: ["beans", "bean", "lentil", "lentils", "peas", "chickpea", "chickpeas", "cowpea", "black-eyed pea"], title: "Pulses", description: "Beans and similar pulses contribute plant protein and dietary fibre." },
  { id: "vegetable", terms: ["pepper", "tomato", "spinach", "ugu", "kale", "cabbage", "carrot", "onion", "okra", "broccoli", "vegetable"], title: "Vegetables", description: "Vegetables add variety, fibre and micronutrients; the amount and range matter." },
  { id: "egg", terms: ["egg", "eggs"], title: "Eggs", description: "Eggs contribute protein and several micronutrients." },
  { id: "animal-protein", terms: ["chicken", "fish", "turkey", "beef", "goat", "meat", "prawn", "shrimp"], title: "Animal protein", description: "This ingredient can contribute protein; the cut and preparation affect its overall profile." },
  { id: "oil-palm", terms: ["palm oil"], title: "Palm oil", description: "Palm oil contains both saturated and unsaturated fat. The amount used is not known from an ingredient list alone." },
  { id: "oil-other", terms: ["sunflower oil", "olive oil", "canola oil", "rapeseed oil", "groundnut oil", "vegetable oil", "soybean oil"], title: "Cooking oil", description: "The type and amount of cooking oil influence the meal's fat profile." },
  { id: "seasoning", terms: ["maggi", "stock cube", "seasoning cube", "bouillon", "salt", "soy sauce"], title: "Seasonings", description: "Stock cubes, salt and some sauces can contribute sodium. The amount used is not known here." },
];

function includesTerm(name, term) {
  return name === term || name.includes(term);
}

function matchesIngredient(ingredient, role) {
  const name = ingredient.toLocaleLowerCase().normalize("NFKC").trim();
  return role.terms.some((term) => includesTerm(name, term));
}

function uniqueById(items) {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

/**
 * Builds a qualitative meal-level explanation from the user's ingredient names.
 * This is general food knowledge, not a verified composition calculation.
 * @param {{ mealDescription?: string, ingredientNames?: string[] }} input
 */
export function buildMealExperience({ mealDescription = "", ingredientNames = [] }) {
  const names = ingredientNames
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  const roles = uniqueById(FOOD_ROLES.filter((role) => names.some((name) => matchesIngredient(name, role))));
  const hasPulse = roles.some((role) => role.id === "pulse");
  const hasVegetable = roles.some((role) => role.id === "vegetable");
  const hasSeasoning = roles.some((role) => role.id === "seasoning");
  const hasPalmOil = roles.some((role) => role.id === "oil-palm");
  const hasOtherOil = roles.some((role) => role.id === "oil-other");

  const strengths = [];
  if (hasPulse) strengths.push("Keep the beans or other pulses in the meal. They add plant protein and fibre.");
  if (hasVegetable) strengths.push("The vegetables are a useful part of the meal. Keep them in the dish, and consider adding another variety if convenient.");
  if (roles.some((role) => role.id === "egg" || role.id === "animal-protein")) strengths.push("The listed protein ingredient helps make the meal more substantial.");

  const considerations = [];
  if (hasSeasoning) considerations.push({
    id: "sodium",
    title: "Watch the seasoning load",
    explanation: "Stock cubes, salt and sauces can all add sodium. Because the amounts are not listed, Ahuva cannot tell how much sodium is in this meal.",
    action: "Taste before adding more seasoning, and use less stock cube or added salt where the flavour still works.",
  });
  if (hasPalmOil) considerations.push({
    id: "fat",
    title: "Think about the cooking fat",
    explanation: "Palm oil contains saturated as well as unsaturated fat. The ingredient list does not tell us how much was used.",
    action: "You do not need to remove it entirely. Consider using a little less, or replacing some of it with an unsaturated oil such as sunflower, canola or olive oil.",
  });
  if (roles.length && !hasVegetable) considerations.push({
    id: "vegetables",
    title: "Bring in more vegetables",
    explanation: "No clear vegetable ingredient was identified in the list.",
    action: "Add a vegetable you enjoy, such as pepper, tomatoes, leafy greens or carrots.",
  });
  if (roles.length && !hasPulse && !roles.some((role) => role.id === "staple")) considerations.push({
    id: "fibre",
    title: "Consider a fibre-rich component",
    explanation: "The listed ingredients do not clearly identify a pulse or whole-grain component.",
    action: "If it suits the dish, add beans, lentils or another fibre-rich food.",
  });
  if (hasOtherOil && hasPalmOil) considerations.push({
    id: "oil-choice",
    title: "Use the oil choice intentionally",
    explanation: "More than one cooking oil is listed, but the quantities and actual blend are unknown.",
    action: "Choose the oil and amount deliberately rather than adding multiple oils by habit.",
  });

  const summary = roles.length
    ? `From the ingredients listed, this meal brings together ${roles.map((role) => role.title.toLocaleLowerCase()).join(", ")}. These components play different roles: some provide energy, some contribute protein or fibre, and seasonings and cooking fats can shape its cardiovascular profile.`
    : "Ahuva could not confidently group the listed ingredients into familiar food roles. The meal description is retained, but more reliable ingredient understanding is needed before giving meal-specific guidance.";

  return {
    mealDescription: typeof mealDescription === "string" ? mealDescription : "",
    summary,
    strengths,
    considerations,
    roles: roles.map(({ id, title, description }) => ({ id, title, description })),
    evidenceLabel: "General food knowledge based on the ingredient names you provided; not a verified nutrient calculation.",
    limitations: [
      "Ingredient quantities and cooking amounts were not provided.",
      "This is not a calculation of the meal's sodium, fat, energy or nutrient totals.",
      "Food-composition records, when available, are supporting evidence and do not by themselves describe the whole meal.",
    ],
  };
}
