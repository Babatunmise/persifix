import assert from "node:assert/strict";
import test from "node:test";
import { adaptCnfUserDefinedMeasure } from "./cnf-portion-adapter.mjs";

const row = {
  foodCode: "4497",
  measureTypeDescription: "User-defined",
  measureCode: "100",
  measureLabel: "1 cup, cooked",
  weightGrams: "185",
  lastUpdatedDate: "2026-05-08",
};

test("adapts a user-defined CNF measure to a food-specific portion record", () => {
  const result = adaptCnfUserDefinedMeasure(row);
  assert.equal(result.status, "ready");
  assert.deepEqual(result.portion, {
    sourceRecordId: "4497:100",
    portionLabel: "1 cup, cooked",
    quantity: 1,
    unitCode: "cup_metric",
    massGrams: 185,
    confidenceClass: "moderate",
    method: "cnf_user_defined_measure_weight",
    sourceUpdatedAt: "2026-05-08",
  });
});

test("excludes non-user-defined CNF measures", () => {
  assert.deepEqual(adaptCnfUserDefinedMeasure({ ...row, measureTypeDescription: "Household" }), {
    status: "blocked",
    reason: "non_user_defined_measure_excluded",
  });
});

test("rejects unsupported measures and invalid weights", () => {
  assert.equal(adaptCnfUserDefinedMeasure({ ...row, measureLabel: "1 handful" }).reason, "measure_unit_not_supported");
  assert.equal(adaptCnfUserDefinedMeasure({ ...row, weightGrams: 0 }).reason, "measure_weight_invalid");
});

test("preserves a portion label but omits an invalid update date", () => {
  const result = adaptCnfUserDefinedMeasure({ ...row, lastUpdatedDate: "unknown" });
  assert.equal(result.status, "ready");
  assert.equal(result.portion.sourceUpdatedAt, null);
});
