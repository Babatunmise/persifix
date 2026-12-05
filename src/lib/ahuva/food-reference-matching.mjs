/**
 * Conservative alias eligibility for deterministic food identity matching.
 * A verified alias must be explicitly exact and trace back to the same
 * source record retained by the canonical food identity.
 */
export function isEligibleFoodAlias(alias, food, sourcesById) {
  if (
    !alias ||
    !food ||
    alias.status !== "verified" ||
    alias.synonymScope !== "exact" ||
    typeof alias.sourceId !== "string" ||
    typeof alias.sourceRecordId !== "string" ||
    !alias.sourceRecordId.trim()
  ) {
    return false;
  }

  if (sourcesById.get(alias.sourceId)?.useStatus !== "approved") return false;

  return Array.isArray(food.sourceRecords) && food.sourceRecords.some(
    (record) =>
      record?.sourceId === alias.sourceId &&
      record?.sourceRecordId === alias.sourceRecordId,
  );
}
