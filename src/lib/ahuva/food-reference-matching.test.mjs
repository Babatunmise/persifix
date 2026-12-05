import assert from "node:assert/strict";
import test from "node:test";
import { isEligibleFoodAlias } from "./food-reference-matching.mjs";

const source = { id: "source-a", useStatus: "approved" };
const sources = new Map([[source.id, source]]);
const food = {
  id: "food-a",
  sourceRecords: [{ sourceId: "source-a", sourceRecordId: "record-1" }],
};
const alias = {
  id: "alias-a",
  foodId: "food-a",
  value: "verified alternate name",
  sourceId: "source-a",
  sourceRecordId: "record-1",
  synonymScope: "exact",
  status: "verified",
};

test("accepts an explicitly exact alias tied to the food's approved source record", () => {
  assert.equal(isEligibleFoodAlias(alias, food, sources), true);
});

test("rejects aliases whose synonym scope is missing or not exact", () => {
  assert.equal(isEligibleFoodAlias({ ...alias, synonymScope: undefined }, food, sources), false);
  for (const synonymScope of ["broad", "narrow", "related", "unknown"]) {
    assert.equal(isEligibleFoodAlias({ ...alias, synonymScope }, food, sources), false);
  }
});

test("rejects aliases whose source record is not retained by the canonical food", () => {
  assert.equal(
    isEligibleFoodAlias({ ...alias, sourceRecordId: "unrelated-record" }, food, sources),
    false,
  );
  assert.equal(
    isEligibleFoodAlias({ ...alias, sourceId: "other-source" }, food, sources),
    false,
  );
});

test("rejects aliases from sources that are not approved for use", () => {
  const unapprovedSources = new Map([["source-a", { id: "source-a", useStatus: "review_required" }]]);
  assert.equal(isEligibleFoodAlias(alias, food, unapprovedSources), false);
});

test("rejects pending or malformed aliases", () => {
  assert.equal(isEligibleFoodAlias({ ...alias, status: "pending_review" }, food, sources), false);
  assert.equal(isEligibleFoodAlias({ ...alias, sourceRecordId: " " }, food, sources), false);
});
