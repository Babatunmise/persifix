import assert from "node:assert/strict";
import test from "node:test";
import { isAhuvaMealUnderstandingEnabled } from "./meal-understanding-gate.mjs";

test("requires Preview, general external-AI approval and meal-understanding approval", () => {
  assert.equal(isAhuvaMealUnderstandingEnabled({
    VERCEL_ENV: "preview",
    SANCTOS_EXTERNAL_AI_APPROVED: "true",
    SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "true",
  }), true);
});

test("fails closed when any approval is missing or the deployment is not Preview", () => {
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "production", SANCTOS_EXTERNAL_AI_APPROVED: "true", SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "true" }), false);
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "preview", SANCTOS_EXTERNAL_AI_APPROVED: "false", SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "true" }), false);
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "preview", SANCTOS_EXTERNAL_AI_APPROVED: "true", SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "false" }), false);
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "preview" }), false);
});
