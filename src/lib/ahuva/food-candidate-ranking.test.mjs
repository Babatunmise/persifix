import assert from "node:assert/strict";
import test from "node:test";
import { rankFoodCandidates } from "./food-candidate-ranking.mjs";

const candidates = [
  { id: "1", canonicalName: "Grains, rice, brown, long-grain, cooked", preparationState: "cooked" },
  { id: "2", canonicalName: "Babyfood, cereal, rice, dry", preparationState: null },
  { id: "3", canonicalName: "Meat, chicken, breast, roasted", preparationState: "cooked" },
  { id: "4", canonicalName: "Peppers, sweet, red, raw", preparationState: "raw" },
];

test("ranks by lexical overlap but never auto-confirms food identity", () => {
  const result = rankFoodCandidates("brown rice cooked", candidates);
  assert.equal(result.status, "suggestions");
  assert.equal(result.candidates[0].id, "1");
  assert.equal(result.candidates[0].requiresUserConfirmation, true);
  assert.equal(result.requiresUserConfirmation, true);
});

test("supports reordered descriptors and conservative token-prefix matches", () => {
  const result = rankFoodCandidates("red bell pepper", candidates);
  assert.equal(result.candidates[0].id, "4");
  assert.equal(result.candidates[0].requiresUserConfirmation, true);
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
