const CLEAR_PREPARATION_METHODS =
  /^(.*?)(?:\s+and\s+)((?:(?:grilled|roasted|baked|fried|steamed|boiled|stewed|braised|poached)\s+).+)$/i;

/**
 * Separates clear dish boundaries while preserving ambiguous conjunctions.
 * The user can explicitly split an ambiguous preparation during review.
 * @param {string} description
 * @returns {string[]}
 */
export function identifyPreparations(description) {
  const sections = description
    .split(/[;,\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return sections.flatMap((section) => {
    const match = section.match(CLEAR_PREPARATION_METHODS);
    return match
      ? [match[1].trim(), match[2].trim()].filter(Boolean)
      : [section];
  });
}

/**
 * Splits a preparation only when the user explicitly requests it.
 * @param {string} name
 * @returns {[string, string] | null}
 */
export function splitPreparationName(name) {
  const separatorIndex = name.toLocaleLowerCase().lastIndexOf(" and ");
  if (separatorIndex < 1) return null;

  const firstName = name.slice(0, separatorIndex).trim();
  const secondName = name.slice(separatorIndex + 5).trim();
  if (!firstName || !secondName) return null;

  return [firstName, secondName];
}
