import { normalizeFoodLabel } from "./food-alias-resolution.mjs";

const STOP_WORDS = new Set(["and", "with", "of", "the", "fresh", "chopped", "sliced", "diced"]);

function tokens(value) {
  return normalizeFoodLabel(value)
    .match(/[\p{L}\p{N}]+/gu)?.filter((token) => token.length > 1 && !STOP_WORDS.has(token)) ?? [];
}

function tokenMatches(queryToken, candidateToken) {
  return queryToken === candidateToken ||
    (queryToken.length >= 4 && candidateToken.startsWith(queryToken)) ||
    (candidateToken.length >= 4 && queryToken.startsWith(candidateToken));
}

/**
 * Resolve only distinctive multi-token matches automatically. Broad or close
 * matches remain unresolved; the caller must never expose database choices.
 */
export function rankFoodCandidates(query, candidates, limit = 6) {
  if (typeof query !== "string" || !query.trim()) {
    return { status: "blocked", issues: ["food_search_query_required"], candidates: [] };
  }
  if (!Array.isArray(candidates)) {
    return { status: "blocked", issues: ["food_search_candidates_required"], candidates: [] };
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
    return { status: "blocked", issues: ["food_search_limit_invalid"], candidates: [] };
  }

  const queryTokens = tokens(query);
  if (queryTokens.length === 0) {
    return { status: "not_found", issues: ["food_search_has_no_meaningful_tokens"], candidates: [] };
  }

  const ranked = candidates.map((candidate) => {
    const candidateTokens = tokens(candidate?.canonicalName ?? "");
    const matchedTokens = queryTokens.filter((queryToken) =>
      candidateTokens.some((candidateToken) => tokenMatches(queryToken, candidateToken)),
    );
    const coverage = matchedTokens.length / queryTokens.length;
    const exactPhrase = normalizeFoodLabel(candidate?.canonicalName ?? "").includes(normalizeFoodLabel(query));
    const preparationMatch = queryTokens.some((token) =>
      ["raw", "cooked", "boiled", "fried", "grilled", "roasted", "steamed", "prepared"].includes(token),
    ) && queryTokens.some((token) => candidateTokens.includes(token));
    const score = Math.min(100, Math.round((exactPhrase ? 100 : coverage * 75) + (preparationMatch ? 5 : 0)));
    return { ...candidate, matchScore: score, matchedTerms: matchedTokens };
  }).filter((candidate) => candidate.matchScore > 0);

  ranked.sort((a, b) => b.matchScore - a.matchScore || a.canonicalName.localeCompare(b.canonicalName));
  const best = ranked[0];
  const second = ranked[1];
  // Auto-resolve only a distinctive multi-token match. Broad or close matches
  // remain unresolved and are never exposed as database choices to the user.
  const autoMatched = Boolean(
    best &&
    queryTokens.length >= 2 &&
    best.matchScore >= 75 &&
    (!second || best.matchScore - second.matchScore >= 20),
  );
  return {
    status: ranked.length ? "suggestions" : "not_found",
    autoMatched,
    candidates: (autoMatched ? [best] : ranked.slice(0, limit)).map((candidate) => ({
      ...candidate,
      requiresUserConfirmation: !autoMatched,
    })),
    requiresUserConfirmation: !autoMatched,
  };
}
