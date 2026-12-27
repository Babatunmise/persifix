import { parseHouseholdPortionInput } from "./portion-input.mjs";

const isNonEmpty = (value, max = 160) =>
  typeof value === "string" && value.trim().length > 0 && value.trim().length <= max;

const isIsoDate = (value) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

export function adaptCnfUserDefinedMeasure(row) {
  if (!row || typeof row !== "object" || Array.isArray(row)) {
    return { status: "blocked", reason: "measure_row_invalid" };
  }

  if (String(row.measureTypeDescription ?? "").trim().toLocaleLowerCase() !== "user-defined") {
    return { status: "blocked", reason: "non_user_defined_measure_excluded" };
  }
  if (!isNonEmpty(row.foodCode, 40) || !isNonEmpty(row.measureCode, 40) || !isNonEmpty(row.measureLabel, 160)) {
    return { status: "blocked", reason: "measure_identity_incomplete" };
  }

  const weightGrams = Number(row.weightGrams);
  if (!Number.isFinite(weightGrams) || weightGrams <= 0) {
    return { status: "blocked", reason: "measure_weight_invalid" };
  }

  const parsed = parseHouseholdPortionInput(row.measureLabel);
  if (parsed.status !== "parsed") {
    return { status: "blocked", reason: "measure_unit_not_supported" };
  }

  return {
    status: "ready",
    portion: {
      sourceRecordId: `${row.foodCode.trim()}:${row.measureCode.trim()}`,
      portionLabel: row.measureLabel.trim(),
      quantity: parsed.amount,
      unitCode: parsed.unitCode,
      massGrams: weightGrams,
      confidenceClass: "moderate",
      method: "cnf_user_defined_measure_weight",
      sourceUpdatedAt: isIsoDate(row.lastUpdatedDate) ? row.lastUpdatedDate : null,
    },
  };
}
