import test from "node:test";
import assert from "node:assert/strict";
import { restoreSavedMealSnapshot } from "./saved-meal.mjs";

test("restores an editable saved meal without stale AI or draft state", () => {
  const restored = restoreSavedMealSnapshot({
    mealDescription: "Rice with vegetables",
    servings: "3",
    preparations: [{
      id: "prep-1",
      name: "Rice",
      intendedUse: "single_occasion",
      ingredientDraft: "unfinished",
      amountDraft: "unfinished",
      sodiumUse: "salt",
      cookingFat: "olive oil",
      portionContext: "shared pot",
      ingredients: [{
        id: "ing-1",
        identityId: "identity-1",
        name: "Rice",
        amount: "120 g",
        preparationState: "cooked",
        foodRecordId: "11111111-1111-4111-8111-111111111111",
        foodRecordName: "Rice, cooked",
      }],
    }],
    assistantResponse: { status: "ready", assistantMessage: "stale" },
  }, "Saved meal");

  assert.equal(restored.mealDescription, "Rice with vegetables");
  assert.equal(restored.servings, "3");
  assert.equal(restored.preparations[0].ingredientDraft, "");
  assert.equal(restored.preparations[0].amountDraft, "");
  assert.equal(restored.preparations[0].ingredients[0].foodRecordName, "Rice, cooked");
  assert.equal(restored.preparations[0].ingredients[0].preparationState, "cooked");
  assert.equal("assistantResponse" in restored, false);
});

test("rejects malformed snapshots rather than casting untrusted JSON into UI state", () => {
  assert.equal(restoreSavedMealSnapshot(null), null);
  assert.equal(restoreSavedMealSnapshot({ preparations: [] }), null);
  assert.equal(restoreSavedMealSnapshot({ preparations: [{ id: "prep", name: "Rice", ingredients: [{}] }] }), null);
});

test("uses safe defaults for optional and unsupported saved fields", () => {
  const restored = restoreSavedMealSnapshot({
    preparations: [{
      id: "prep-1",
      name: "Soup",
      intendedUse: "unexpected",
      ingredients: [{ id: "ing-1", name: "Tomato", amount: "", preparationState: "unknown" }],
    }],
  }, "Saved soup");
  assert.equal(restored.mealDescription, "Saved soup");
  assert.equal(restored.preparations[0].intendedUse, null);
  assert.equal(restored.preparations[0].ingredients[0].preparationState, undefined);
});
