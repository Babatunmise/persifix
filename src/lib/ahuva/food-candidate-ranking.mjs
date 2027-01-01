import { normalizeFoodLabel } from "./food-alias-resolution.mjs";

const STOP_WORDS = new Set(["and", "with", "of", "the", "fresh", "chopped", "sliced", "diced"]);
const COMMON_SINGLE_TOKEN_WORDS = new Set(["beans", "chicken", "egg", "oil", "pepper", "rice", "salt", "sugar", "water"]);
const PREPARATION_WORDS = new Set([
  "raw", "uncooked", "dry", "dried",
  "cooked", "boiled", "fried", "grilled", "roasted", "steamed", "baked", "stewed", "braised",
  "processed", "prepared",
]);

function requestedPreparationState(queryTokens) {
  if (queryTokens.some((token) => ["raw", "uncooked"].includes(token))) return "raw";
  if (queryTokens.some((token) => ["cooked", "boiled", "fried", "grilled", "roasted", "steamed", "baked", "stewed", "braised"].includes(token))) return "cooked";
  if (queryTokens.includes("processed")) return "processed";
  if (queryTokens.includes("prepared")) return "prepared";
  return null;
}

function singularize(token) {
  if (token.length > 3 && token.endsWith("ies")) return token.slice(0, -3) + "y";
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss") && !token.endsWith("us")) return token.slice(0, -1);
  return token;
}
function tokens(value) {
  return (normalizeFoodLabel(value).match(/[\p{L}\p{N}]+/gu) ?? [])
    .map(singularize).filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}
function tokenMatches(queryToken, candidateToken) {
  return queryToken === candidateToken ||
    (queryToken.length >= 4 && candidateToken.startsWith(queryToken)) ||
    (candidateToken.length >= 4 && queryToken.startsWith(candidateToken));
}

/** Unique single-token records may match; broad identities and ties never do. */
export function rankFoodCandidates(query, candidates, limit = 6, options = {}) {
  if (typeof query !== "string" || !query.trim()) return { status: "blocked", issues: ["food_search_query_required"], candidates: [] };
  if (!Array.isArray(candidates)) return { status: "blocked", issues: ["food_search_candidates_required"], candidates: [] };
  if (!Number.isInteger(limit) || limit < 1 || limit > 10) return { status: "blocked", issues: ["food_search_limit_invalid"], candidates: [] };
  const allQueryTokens = tokens(query);
  const requestedState = options.preparationState ?? requestedPreparationState(allQueryTokens);
  const preparationWasSpecified = Boolean(requestedState);
  const queryTokens = allQueryTokens.filter((token) => !PREPARATION_WORDS.has(token));
  if (!queryTokens.length) return { status: "not_found", issues: ["food_search_has_no_meaningful_tokens"], candidates: [] };

  const eligibleCandidates = requestedState
    ? candidates.filter((candidate) => candidate?.preparationState === requestedState)
    : candidates;
  const normalizedQuery = queryTokens.join(" ");
  const ranked = eligibleCandidates.map((candidate) => {
    const candidateTokens = tokens(candidate?.canonicalName ?? "");
    const matchedTokens = queryTokens.filter((queryToken) => candidateTokens.some((candidateToken) => tokenMatches(queryToken, candidateToken)));
    const coverage = matchedTokens.length / queryTokens.length;
    const exactPhrase = normalizeFoodLabel(candidate?.canonicalName ?? "").includes(normalizedQuery);
    return { ...candidate, matchScore: Math.min(100, Math.round(exactPhrase ? 100 : coverage * 75)), matchedTerms: matchedTokens };
  }).filter((candidate) => candidate.matchScore > 0);
  ranked.sort((a, b) => b.matchScore - a.matchScore || a.canonicalName.localeCompare(b.canonicalName));

  const best = ranked[0], second = ranked[1];
  const singleTokenUnique = queryTokens.length === 1 && ranked.length === 1 && Boolean(best);
  const distinctiveSingleToken = singleTokenUnique
    && queryTokens[0].length >= 5
    && !COMMON_SINGLE_TOKEN_WORDS.has(queryTokens[0]);
  const distinctiveMultiToken = queryTokens.length >= 2 && Boolean(best && best.matchScore >= 75 && (!second || best.matchScore - second.matchScore >= 20));
  const preparationIsSafe = preparationWasSpecified
    || ["processed", "prepared"].includes(best?.preparationState);
  const autoMatched = (distinctiveSingleToken || distinctiveMultiToken) && preparationIsSafe;
  return {
    status: ranked.length ? "suggestions" : "not_found",
    autoMatched,
    candidates: (autoMatched ? [best] : ranked.slice(0, limit)).map((candidate) => ({ ...candidate, requiresUserConfirmation: !autoMatched })),
    requiresUserConfirmation: !autoMatched,
  };
}
