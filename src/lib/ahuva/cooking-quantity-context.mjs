/**
 * Split one conversational quantity note into the two context values used by
 * Ahuva: the total preparation amount and the user's own expected amount.
 * The raw note remains saved separately so wording is never lost.
 *
 * @param {string} value
 * @returns {{batchSize: string, eatingAmount: string}}
 */
export function splitCookingQuantityContext(value) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return { batchSize: "", eatingAmount: "" };

  const delimiter = text.search(/[;\n]/);
  if (delimiter >= 0) {
    const batchSize = text.slice(0, delimiter).trim();
    const eatingAmount = text.slice(delimiter + 1).replace(/^[;\n\s]+/, "").trim()
      .replace(/^(?:and\s+)?(?:i(?:['’]ll| will| plan to| expect to)?\s+)?(?:eat|have)\s+/i, "");
    return { batchSize, eatingAmount };
  }

  const match = /\b(?:i(?:['’]ll| will| plan to| expect to)?\s+)?(?:eat|have)\s+(.+)$/i.exec(text);
  if (match && typeof match.index === "number") {
    return {
      batchSize: text.slice(0, match.index).replace(/[,;\s]+$/, "").replace(/\s+and$/i, "").trim(),
      eatingAmount: match[1].trim(),
    };
  }

  return { batchSize: text, eatingAmount: "" };
}
