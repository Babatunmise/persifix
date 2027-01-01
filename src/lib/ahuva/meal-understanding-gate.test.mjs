import assert from "node:assert/strict";
import test from "node:test";
import { isAhuvaMealUnderstandingEnabled } from "./meal-understanding-gate.mjs";

test("enables Preview only with general and Preview-specific approval", () => {
  assert.equal(isAhuvaMealUnderstandingEnabled({
    VERCEL_ENV: "preview",
    SANCTOS_EXTERNAL_AI_APPROVED: "true",
    SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "true",
  }), true);
});

test("enables Production only with general and separate Production-specific approval", () => {
  assert.equal(isAhuvaMealUnderstandingEnabled({
    VERCEL_ENV: "production",
    SANCTOS_EXTERNAL_AI_APPROVED: "true",
    SANCTOS_AHUVA_COOKING_AI_PRODUCTION_APPROVED: "true",
  }), true);
});

test("fails closed when Production has only the Preview approval", () => {
  assert.equal(isAhuvaMealUnderstandingEnabled({
    VERCEL_ENV: "production",
    SANCTOS_EXTERNAL_AI_APPROVED: "true",
    SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "true",
  }), false);
});

test("fails closed when any required approval is missing or environment is unsupported", () => {
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "preview", SANCTOS_EXTERNAL_AI_APPROVED: "false", SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "true" }), false);
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "preview", SANCTOS_EXTERNAL_AI_APPROVED: "true", SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "false" }), false);
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "production", SANCTOS_EXTERNAL_AI_APPROVED: "true", SANCTOS_AHUVA_COOKING_AI_PRODUCTION_APPROVED: "false" }), false);
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "development", SANCTOS_EXTERNAL_AI_APPROVED: "true", SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED: "true", SANCTOS_AHUVA_COOKING_AI_PRODUCTION_APPROVED: "true" }), false);
  assert.equal(isAhuvaMealUnderstandingEnabled({ VERCEL_ENV: "preview" }), false);
});
