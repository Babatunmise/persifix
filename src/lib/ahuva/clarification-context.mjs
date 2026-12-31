export function buildIngredientClarificationContext({ meal, preparations, ingredientDraft, history }) {
  const preparationNames = Array.isArray(preparations)
    ? preparations.map((item) => typeof item === "string" ? item.trim() : item?.name?.trim()).filter(Boolean)
    : [];
  const answers = Array.isArray(history)
    ? history.filter((item) => item && typeof item.description === "string" && typeof item.question === "string" && typeof item.answer === "string")
    : [];

  return [
    `Meal: ${typeof meal === "string" ? meal.trim() : ""}`,
    `Preparations Ahuva identified: ${preparationNames.join("; ")}`,
    `Ingredients available: ${typeof ingredientDraft === "string" ? ingredientDraft.trim() : ""}`,
    "User clarification answers (treat these as user-confirmed context for the named ingredient; do not invent details):",
    "This is the single consolidated clarification pass. Any detail not answered remains unknown; do not ask follow-up questions. Proceed using reliable general knowledge and disclose material uncertainty.",
    ...answers.map((item) => `Ingredient: ${item.description.trim()}\nQuestion: ${item.question.trim()}\nUser answer: ${item.answer.trim()}`),
  ].join("\n\n");
}
