import assert from "node:assert/strict";
import test from "node:test";
import { rankFoodCandidates } from "./food-candidate-ranking.mjs";

const candidates = [
  { id: "1", canonicalName: "Grains, rice, brown, long-grain, cooked", preparationState: "cooked" },
  { id: "2", canonicalName: "Babyfood, cereal, rice, dry", preparationState: null },
  { id: "3", canonicalName: "Meat, chicken, breast, roasted", preparationState: "cooked" },
  { id: "4", canonicalName: "Peppers, sweet, green, raw", preparationState: "raw" },
  { id: "5", canonicalName: "Peppers, sweet, green, boiled", preparationState: "cooked" },
];

test("ranks distinctive multi-token matches", () => {
  const result = rankFoodCandidates("brown rice cooked", candidates);
  assert.equal(result.candidates[0].id, "1");
  assert.equal(result.autoMatched, true);
});
test("keeps broad rice unresolved", () => {
  const result = rankFoodCandidates("rice", candidates);
  assert.equal(result.autoMatched, false);
  assert.equal(result.requiresUserConfirmation, true);
});
test("auto-resolves a unique single-token direct identity", () => {
  const result = rankFoodCandidates("thyme", [{ id: "t", canonicalName: "Spices, thyme, dried", preparationState: "processed" }]);
  assert.equal(result.autoMatched, true);
  assert.equal(result.candidates[0].id, "t");
});
test("keeps multiple single-token records unresolved", () => {
  const result = rankFoodCandidates("garlic", [{ id: "g1", canonicalName: "Garlic, raw" }, { id: "g2", canonicalName: "Garlic, cooked" }]);
  assert.equal(result.autoMatched, false);
});
test("normalises plural egg labels", () => {
  const result = rankFoodCandidates("whole eggs raw", [{ id: "e", canonicalName: "Egg, whole, raw, fresh", preparationState: "raw" }]);
  assert.equal(result.autoMatched, true);
  assert.equal(result.candidates[0].id, "e");
});
test("keeps green pepper unresolved when only preparation is unspecified", () => {
  const result = rankFoodCandidates("green pepper", candidates);
  assert.deepEqual(result.candidates.map((item) => item.id).sort(), ["4", "5"]);
  assert.equal(result.autoMatched, false);
});
test("does not propose unrelated candidates", () => {
  const result = rankFoodCandidates("lentils", candidates);
  assert.equal(result.status, "not_found");
  assert.equal(result.candidates.length, 0);
});
test("rejects invalid query, candidate list and limit", () => {
  assert.equal(rankFoodCandidates("", candidates).status, "blocked");
  assert.equal(rankFoodCandidates("rice", null).status, "blocked");
  assert.equal(rankFoodCandidates("rice", candidates, 20).status, "blocked");
});

test("uses explicit preparation words to filter source records without searching them in canonical names", () => {
  const records = [
    { id: "raw", canonicalName: "White rice, long-grain", preparationState: "raw" },
    { id: "cooked", canonicalName: "White rice, long-grain", preparationState: "cooked" },
  ];
  const cooked = rankFoodCandidates("white rice cooked", records);
  assert.equal(cooked.autoMatched, true);
  assert.equal(cooked.candidates[0].id, "cooked");

  const raw = rankFoodCandidates("white rice dry", records, 6, { preparationState: "raw" });
  assert.equal(raw.autoMatched, true);
  assert.equal(raw.candidates[0].id, "raw");
});

test("maps explicit cooking methods to the cooked preparation state without guessing a unique method", () => {
  const records = [
    { id: "roasted", canonicalName: "Chicken breast, meat only", preparationState: "cooked" },
    { id: "stewed", canonicalName: "Chicken breast, meat only", preparationState: "cooked" },
    { id: "raw", canonicalName: "Chicken breast, skinless and boneless", preparationState: "raw" },
  ];
  const result = rankFoodCandidates("stewed chicken breast", records);
  assert.equal(result.autoMatched, false);
  assert.deepEqual(result.candidates.map((item) => item.id).sort(), ["roasted", "stewed"]);
});

test("does not assume raw preparation when a unique raw source record has no state hint", () => {
  const records = [
    { id: "raw-garlic", canonicalName: "Garlic, raw", preparationState: "raw" },
  ];
  const unspecified = rankFoodCandidates("garlic", records);
  assert.equal(unspecified.autoMatched, false);

  const explicit = rankFoodCandidates("garlic raw", records);
  assert.equal(explicit.autoMatched, true);
  assert.equal(explicit.candidates[0].id, "raw-garlic");
});

test("allows a unique inherently processed ingredient when its source identity is specific", () => {
  const records = [
    { id: "table-salt", canonicalName: "Table salt", preparationState: "processed" },
  ];
  const result = rankFoodCandidates("table salt", records);
  assert.equal(result.autoMatched, true);
  assert.equal(result.candidates[0].id, "table-salt");
});

test("keeps generic salt unresolved when the only source record is a specific salt type", () => {
  const result = rankFoodCandidates("salt", [
    { id: "table-salt", canonicalName: "Table salt", preparationState: "processed" },
  ]);
  assert.equal(result.autoMatched, false);
});
