export const MANUAL_AMBIGUITY_REVIEW = "__review_preparation_list__";

/**
 * Convert validated ambiguity questions into stable, answerable UI items.
 * The selected answer is a review aid only; it never mutates meal structure.
 */
export function createAmbiguityReview(items) {
  if (!Array.isArray(items)) return [];
  return items.flatMap((item, index) => {
    if (
      !item ||
      typeof item.description !== "string" ||
      typeof item.question !== "string" ||
      !Array.isArray(item.options) ||
      item.options.length < 2 ||
      item.options.some((option) => typeof option !== "string" || !option.trim())
    ) return [];
    return [{
      id: `ahuva-ambiguity-${index + 1}`,
      description: item.description.trim(),
      question: item.question.trim(),
      options: item.options.map((option) => option.trim()),
      answer: null,
    }];
  });
}

export function answerAmbiguity(items, id, answer) {
  if (!Array.isArray(items) || typeof id !== "string" || typeof answer !== "string") return items;
  return items.map((item) => {
    if (item.id !== id) return item;
    if (answer !== MANUAL_AMBIGUITY_REVIEW && !item.options.includes(answer)) return item;
    return { ...item, answer };
  });
}

export function areAmbiguitiesResolved(items) {
  return Array.isArray(items) && items.every((item) => typeof item.answer === "string" && item.answer.length > 0);
}
