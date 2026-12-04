import assert from "node:assert/strict";
import test from "node:test";
import {
  answerAmbiguity,
  areAmbiguitiesResolved,
  createAmbiguityReview,
  MANUAL_AMBIGUITY_REVIEW,
} from "./ambiguity-review.mjs";

const source = [{
  description: "The chicken may be part of the soup or a separate dish.",
  question: "How should I treat the chicken?",
  options: ["Part of the soup", "A separate preparation"],
}];

test("creates stable unanswered clarification items from valid questions", () => {
  const items = createAmbiguityReview(source);
  assert.equal(items.length, 1);
  assert.equal(items[0].id, "ahuva-ambiguity-1");
  assert.equal(items[0].answer, null);
  assert.equal(areAmbiguitiesResolved(items), false);
});

test("records a selected interpretation without mutating its question or options", () => {
  const items = createAmbiguityReview(source);
  const answered = answerAmbiguity(items, items[0].id, "Part of the soup");
  assert.equal(answered[0].answer, "Part of the soup");
  assert.equal(answered[0].description, items[0].description);
  assert.equal(areAmbiguitiesResolved(answered), true);
});

test("supports an explicit manual preparation-list review", () => {
  const items = createAmbiguityReview(source);
  const answered = answerAmbiguity(items, items[0].id, MANUAL_AMBIGUITY_REVIEW);
  assert.equal(areAmbiguitiesResolved(answered), true);
});

test("rejects answers that were not offered", () => {
  const items = createAmbiguityReview(source);
  const answered = answerAmbiguity(items, items[0].id, "Merge everything");
  assert.equal(answered[0].answer, null);
  assert.equal(areAmbiguitiesResolved(answered), false);
});

test("ignores malformed ambiguity items and handles empty review", () => {
  assert.deepEqual(createAmbiguityReview([{ ...source[0], options: ["Only one"] }]), []);
  assert.deepEqual(createAmbiguityReview(null), []);
  assert.equal(areAmbiguitiesResolved([]), true);
});
