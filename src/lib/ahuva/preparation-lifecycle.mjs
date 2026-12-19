export const PREPARATION_USE_INTENTS = Object.freeze({
  SINGLE_OCCASION: "single_occasion",
  EXTENDED_USE: "extended_use",
  UNDECIDED: "undecided",
});

/**
 * Normalises an explicitly user-selected intended-use classification.
 * Missing or unsupported values remain unknown; they are never defaulted.
 * @param {unknown} value
 * @returns {"single_occasion" | "extended_use" | "undecided" | null}
 */
export function normalizePreparationUseIntent(value) {
  if (
    value === PREPARATION_USE_INTENTS.SINGLE_OCCASION ||
    value === PREPARATION_USE_INTENTS.EXTENDED_USE ||
    value === PREPARATION_USE_INTENTS.UNDECIDED
  ) {
    return value;
  }
  return null;
}

/**
 * Extended-use handling is triggered only by an explicit user-confirmed intent.
 * This does not determine whether food is safe for any duration.
 * @param {unknown} value
 * @returns {boolean}
 */
export function requiresExtendedUseHandling(value) {
  return normalizePreparationUseIntent(value) === PREPARATION_USE_INTENTS.EXTENDED_USE;
}

/**
 * Ask a preparation-lifecycle question only when the user's description signals
 * batch preparation, advance preparation, leftovers or use across occasions.
 * Dish identity, cuisine and quantity alone are never triggers.
 * @param {unknown} description
 * @returns {boolean}
 */
export function shouldAskPreparationLifecycle(description) {
  if (typeof description !== "string") return false;
  return /\b(?:meal[ -]?prep|batch[ -]?cook(?:ing)?|cook(?:ing)? ahead|make ahead|prepare(?:d|ing)? ahead|for later|leftovers?|multiple meals|several meals|for the week|for (?:the )?next (?:few|several|multiple|\d+) days?|for (?:a few|several|multiple|\d+|one|two|three|four|five|six|seven) days?|across (?:several|multiple|\d+) days?|over (?:the )?next (?:few|several|multiple|\d+) days?)\b/i.test(description);
}
