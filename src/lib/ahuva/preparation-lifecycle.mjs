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
