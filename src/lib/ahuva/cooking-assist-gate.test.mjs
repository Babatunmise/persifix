import assert from "node:assert/strict";
import test from "node:test";
import { isAhuvaCookingAssistEnabled } from "./cooking-assist-gate.mjs";

const approvedPreview = {
  VERCEL_ENV: "preview",
  SANCTOS_EXTERNAL_AI_APPROVED: "true",
  SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED: "true",
};

test("requires preview environment and both explicit approval gates", () => {
  assert.equal(isAhuvaCookingAssistEnabled(approvedPreview), true);
  assert.equal(isAhuvaCookingAssistEnabled({ ...approvedPreview, VERCEL_ENV: "production" }), false);
  assert.equal(isAhuvaCookingAssistEnabled({ ...approvedPreview, SANCTOS_EXTERNAL_AI_APPROVED: "false" }), false);
  assert.equal(isAhuvaCookingAssistEnabled({ ...approvedPreview, SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED: "false" }), false);
  assert.equal(isAhuvaCookingAssistEnabled({ VERCEL_ENV: "preview" }), false);
});

test("fails closed for missing or malformed environment configuration", () => {
  assert.equal(isAhuvaCookingAssistEnabled(undefined), false);
  assert.equal(isAhuvaCookingAssistEnabled(null), false);
  assert.equal(isAhuvaCookingAssistEnabled({ ...approvedPreview, SANCTOS_EXTERNAL_AI_APPROVED: "TRUE" }), false);
});
