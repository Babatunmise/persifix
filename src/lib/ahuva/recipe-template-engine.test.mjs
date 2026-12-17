import assert from "node:assert/strict";
import test from "node:test";
import { findRecipeTemplates, getRecipeTemplateById, scaleRecipeTemplate, validateRecipeTemplate } from "./recipe-template-engine.mjs";
import { RECIPE_TEMPLATE_REGISTRY } from "./recipe-template-registry.mjs";

test("registry contains source-checked references without serving-count fields", () => {
  assert.equal(RECIPE_TEMPLATE_REGISTRY.length, 4);
  for (const template of RECIPE_TEMPLATE_REGISTRY) {
    assert.equal(validateRecipeTemplate(template).ok, true);
    assert.equal(Object.hasOwn(template, "servings"), false);
    assert.equal(Object.hasOwn(template.baseBatch, "servings"), false);
  }
});

test("finds both jollof references so the user can choose a variant", () => {
  const matches = findRecipeTemplates("Nigerian jollof rice");
  assert.deepEqual(matches.map((template) => template.id), ["jollof-rice-nhs-easy-v1", "jollof-rice-ayo-adeyemi-v1"]);
});

test("finds source-specific Nigerian soup references", () => {
  assert.equal(findRecipeTemplates("Egusi soup").length, 1);
  assert.equal(findRecipeTemplates("Efo riro").length, 1);
  assert.equal(findRecipeTemplates("vegetable soup").length, 0);
});

test("scales source-checked linear amounts while leaving seasonings manual", () => {
  const template = getRecipeTemplateById("jollof-rice-nhs-easy-v1");
  const result = scaleRecipeTemplate(template, 750);
  assert.equal(result.supported, true);
  assert.equal(result.factor, 1.5);
  assert.equal(result.targetBatch, "750 g");
  assert.equal(result.ingredients.find((item) => item.name === "Plum tomatoes").scaledAmount, "600 g");
  assert.equal(result.ingredients.find((item) => item.name === "Reduced-salt vegetable or chicken stock").scaledAmount, "1050 ml");
  assert.equal(result.ingredients.find((item) => item.name === "Curry powder").scaled, false);
  assert.equal(result.ingredients.find((item) => item.name === "Curry powder").scaledAmount, "0.5 tsp");
});

test("scales a different Nigerian reference from its own base ingredient", () => {
  const template = getRecipeTemplateById("efo-riro-unesco-ref-v1");
  const result = scaleRecipeTemplate(template, 1000);
  assert.equal(result.supported, true);
  assert.equal(result.factor, 1.25);
  assert.equal(result.ingredients.find((item) => item.name === "Assorted meat").scaledAmount, "625 g");
  assert.equal(result.ingredients.find((item) => item.name === "Palm oil").scaled, false);
});

test("rejects unreviewed or untraceable templates", () => {
  const template = getRecipeTemplateById("jollof-rice-nhs-easy-v1");
  assert.deepEqual(validateRecipeTemplate({ ...template, reviewStatus: "draft" }), { ok: false, reason: "unverified_source" });
  assert.deepEqual(validateRecipeTemplate({ ...template, source: { ...template.source, url: "http://example.com" } }), { ok: false, reason: "unverified_source" });
});

test("rejects invalid target batch sizes", () => {
  const template = getRecipeTemplateById("jollof-rice-nhs-easy-v1");
  assert.deepEqual(scaleRecipeTemplate(template, 0), { supported: false, reason: "invalid_target_batch" });
  assert.deepEqual(scaleRecipeTemplate(template, Number.NaN), { supported: false, reason: "invalid_target_batch" });
});

test("keeps source attribution and source-backed method steps with the scaled result", () => {
  const result = scaleRecipeTemplate(getRecipeTemplateById("egusi-soup-unesco-ref-v1"), 3);
  assert.equal(result.supported, true);
  assert.equal(result.source.publisher, "UNESCO REF Media Centre — Flavours and Voices");
  assert.equal(result.source.url, "https://unescoref.org/flavour-and-voices/recipes/egusi/");
  assert.equal(result.steps.some((step) => step.duration === "15 minutes"), true);
});
