const EXACT_RELATION = "exact";
const VERIFIED = "verified";

/**
 * Normalise only typographic variation that does not change lexical identity.
 * Deliberately preserves accents, punctuation, word order and transliteration.
 */
export function normalizeFoodLabel(value) {
  if (typeof value !== "string") return "";
  return value.normalize("NFKC").trim().replace(/\\s+/gu, " ").toLowerCase();
}

export function validateFoodAlias(alias) {
  const issues = [];
  if (!alias || typeof alias !== "object") return { valid: false, issues: ["food_alias_required"] };
  for (const field of ["id", "label", "language", "targetFoodId", "relation", "verificationStatus"]) {
    if (typeof alias[field] !== "string" || !alias[field].trim()) issues.push(`food_alias_${field}_required`);
  }
  if (alias.relation && !["exact", "broad", "narrow", "related", "unknown"].includes(alias.relation)) {
    issues.push("food_alias_relation_invalid");
  }
  if (alias.verificationStatus && !["verified", "unreviewed", "rejected"].includes(alias.verificationStatus)) {
    issues.push("food_alias_verification_status_invalid");
  }
  if (alias.region !== undefined && alias.region !== null && typeof alias.region !== "string") {
    issues.push("food_alias_region_invalid");
  }
  return { valid: issues.length === 0, issues };
}

/**
 * Return a proposal only for a verified exact alias with an exact locale scope.
 * No fuzzy matching, spelling correction, transliteration or semantic inference.
 */
export function proposeFoodAliasMatch({ label, language, region, aliases }) {
  if (typeof label !== "string" || !label.trim()) return { status: "blocked", issues: ["food_label_required"] };
  if (!Array.isArray(aliases)) return { status: "blocked", issues: ["food_alias_registry_required"] };
  const key = normalizeFoodLabel(label);
  const malformed = aliases.flatMap((alias) => {
    const result = validateFoodAlias(alias);
    return result.valid ? [] : result.issues;
  });
  if (malformed.length) return { status: "blocked", issues: [...new Set(malformed)] };

  const lexicalMatches = aliases.filter((alias) =>
    normalizeFoodLabel(alias.label) === key &&
    (language === undefined || alias.language === language) &&
    (region === undefined || (alias.region ?? null) === region),
  );
  const eligible = lexicalMatches.filter((alias) =>
    alias.relation === EXACT_RELATION && alias.verificationStatus === VERIFIED,
  );
  const targetIds = [...new Set(eligible.map((alias) => alias.targetFoodId))];
  if (targetIds.length > 1) {
    return { status: "ambiguous", issues: ["food_alias_maps_to_multiple_food_identities"] };
  }
  if (targetIds.length === 0) {
    if (lexicalMatches.length) {
      return { status: "blocked", issues: ["food_alias_is_not_verified_exact"] };
    }
    return { status: "not_found", issues: ["no_exact_food_alias_match"] };
  }
  return {
    status: "proposed",
    proposal: {
      targetFoodId: targetIds[0],
      aliasIds: eligible.filter((alias) => alias.targetFoodId === targetIds[0]).map((alias) => alias.id),
      label,
      language: language ?? null,
      region: region ?? null,
      requiresUserConfirmation: true,
    },
  };
}

export function confirmFoodAliasMatch({ proposal, userConfirmed, selectedFoodId }) {
  if (!proposal || proposal.requiresUserConfirmation !== true) {
    return { status: "blocked", issues: ["food_alias_proposal_required"] };
  }
  if (userConfirmed !== true) return { status: "blocked", issues: ["food_alias_match_requires_user_confirmation"] };
  if (selectedFoodId !== proposal.targetFoodId) {
    return { status: "blocked", issues: ["confirmed_food_identity_does_not_match_proposal"] };
  }
  return {
    status: "matched",
    match: {
      foodId: proposal.targetFoodId,
      aliasIds: [...proposal.aliasIds],
      matchedLabel: proposal.label,
      language: proposal.language,
      region: proposal.region,
      userConfirmed: true,
    },
  };
}
