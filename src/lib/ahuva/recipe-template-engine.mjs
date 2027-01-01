import { getBatchScaleFactor, scaleIngredientAmount } from "./quantity-guidance.mjs";
import { RECIPE_TEMPLATE_REGISTRY } from "./recipe-template-registry.mjs";

const BASE_UNITS = new Set(["g", "kg", "ml", "l", "cup"]);
const INGREDIENT_UNITS = new Set(["", "g", "kg", "ml", "l", "cup", "cups", "tbsp", "tsp", "piece", "pieces", "clove", "cloves", "cube", "cubes", "leaf", "leaves", "pinch"]);
const CATEGORIES = new Set(["Staple", "Vegetable & aromatic", "Protein", "Legume & nut", "Liquid", "Cooking fat", "Seasoning & flavour", "Sweetener", "Other"]);
const SCALING_POLICIES = new Set(["linear", "manual"]);

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function cleanText(value, maxLength = 240) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

function normaliseSearchText(value) {
  return String(value ?? "").toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function validSource(source) {
  if (!isRecord(source) || source.kind !== "published_recipe") return false;
  if (!cleanText(source.title, 180) || !cleanText(source.publisher, 180) || !cleanText(source.url, 500)) return false;
  if (!source.url.startsWith("https://")) return false;
  if (!cleanText(source.checkedAt, 20) || !/^\d{4}-\d{2}-\d{2}$/.test(source.checkedAt)) return false;
  return source.author === undefined || source.author === "" || cleanText(source.author, 120);
}

export function validateRecipeTemplate(template) {
  if (!isRecord(template)) return { ok: false, reason: "invalid_template" };
  if (!cleanText(template.id, 100) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(template.id)) return { ok: false, reason: "invalid_template_id" };
  if (!cleanText(template.name, 160) || !Array.isArray(template.aliases) || template.aliases.length === 0 || template.aliases.some((alias) => !cleanText(alias, 100))) return { ok: false, reason: "invalid_template_identity" };
  if (!validSource(template.source)) return { ok: false, reason: "unverified_source" };
  if (template.source.commercialUse !== "approved" || template.source.derivativeUse !== "approved") return { ok: false, reason: "source_rights_not_cleared" };
  if (template.reviewStatus !== "source_checked") return { ok: false, reason: "source_not_reviewed" };
  if (!cleanText(template.variantNote, 500)) return { ok: false, reason: "missing_variant_note" };
  if (!isRecord(template.baseBatch) || !Number.isFinite(template.baseBatch.amount) || template.baseBatch.amount <= 0 || !BASE_UNITS.has(template.baseBatch.unit) || !cleanText(template.baseBatch.ingredient, 120)) return { ok: false, reason: "invalid_base_batch" };
  if (!Array.isArray(template.ingredients) || template.ingredients.length === 0 || template.ingredients.length > 60) return { ok: false, reason: "invalid_ingredients" };

  for (const ingredient of template.ingredients) {
    if (!isRecord(ingredient) || !cleanText(ingredient.name, 120) || typeof ingredient.amount !== "string" || ingredient.amount.length > 80) return { ok: false, reason: "invalid_ingredient" };
    if (typeof ingredient.unit !== "string" || !INGREDIENT_UNITS.has(ingredient.unit) || !CATEGORIES.has(ingredient.category) || !SCALING_POLICIES.has(ingredient.scalingPolicy)) return { ok: false, reason: "invalid_ingredient_metadata" };
    if (ingredient.scalingPolicy === "linear") {
      if (!/^\d+(?:\.\d+)?$/.test(ingredient.amount) || !ingredient.unit) return { ok: false, reason: "invalid_linear_amount" };
      if (ingredient.category === "Liquid") {
        if (!["ml", "l", "g", "kg"].includes(ingredient.unit)) return { ok: false, reason: "invalid_liquid_unit" };
      } else if (!["Staple", "Vegetable & aromatic", "Protein", "Legume & nut"].includes(ingredient.category)) {
        return { ok: false, reason: "invalid_linear_category" };
      }
    }
  }

  if (!Array.isArray(template.steps) || template.steps.length === 0 || template.steps.length > 20) return { ok: false, reason: "invalid_steps" };
  for (const step of template.steps) {
    if (!isRecord(step) || !cleanText(step.instruction, 500) || typeof step.duration !== "string" || step.duration.length > 80) return { ok: false, reason: "invalid_step" };
  }

  return { ok: true, value: template };
}

export function findRecipeTemplates(query, templates = RECIPE_TEMPLATE_REGISTRY) {
  const normalizedQuery = normaliseSearchText(query);
  if (normalizedQuery.length < 3 || !Array.isArray(templates)) return [];
  return templates.filter((template) => {
    if (!validateRecipeTemplate(template).ok) return false;
    return [template.name, ...template.aliases].some((alias) => {
      const normalizedAlias = normaliseSearchText(alias);
      return normalizedAlias.length >= 3 && normalizedQuery.includes(normalizedAlias);
    });
  });
}

export function scaleRecipeTemplate(template, targetBatchAmount) {
  const validation = validateRecipeTemplate(template);
  if (!validation.ok) return { supported: false, reason: validation.reason };
  if (!Number.isFinite(targetBatchAmount) || targetBatchAmount <= 0) return { supported: false, reason: "invalid_target_batch" };

  const baseBatch = String(template.baseBatch.amount) + " " + template.baseBatch.unit;
  const targetBatch = String(targetBatchAmount) + " " + template.baseBatch.unit;
  const factor = getBatchScaleFactor(baseBatch, targetBatch);
  if (!factor) return { supported: false, reason: "unsupported_batch_ratio" };

  const ingredients = template.ingredients.map((ingredient) => {
    const originalAmount = [ingredient.amount, ingredient.unit].filter(Boolean).join(" ");
    if (ingredient.scalingPolicy !== "linear") {
      return { ...ingredient, originalAmount, scaledAmount: originalAmount, scaled: false, reason: "manual_adjustment" };
    }
    const result = scaleIngredientAmount(originalAmount, factor, ingredient.category, { allowVerifiedLiquid: true });
    if (!result.supported) {
      return { ...ingredient, originalAmount, scaledAmount: originalAmount, scaled: false, reason: result.reason };
    }
    return { ...ingredient, originalAmount, scaledAmount: result.value, scaled: true, reason: null };
  });

  return {
    supported: true,
    templateId: template.id,
    templateName: template.name,
    variantNote: template.variantNote,
    source: template.source,
    quantityProvenance: {
      type: "verified_recipe_source",
      templateId: template.id,
      sourceTitle: template.source.title,
      publisher: template.source.publisher,
      sourceUrl: template.source.url,
      checkedAt: template.source.checkedAt,
      baseBatch,
      targetBatch,
      factor,
    },
    baseBatch: baseBatch,
    targetBatch: targetBatch,
    factor,
    ingredients,
    steps: template.steps
  };
}

export function getRecipeTemplateById(templateId, templates = RECIPE_TEMPLATE_REGISTRY) {
  return templates.find((template) => template.id === templateId && validateRecipeTemplate(template).ok) ?? null;
}
