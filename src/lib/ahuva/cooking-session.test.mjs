import assert from "node:assert/strict";
import test from "node:test";
import { validateCookingSession } from "./cooking-session.mjs";

test("validates a simple intended meal without inventing quantities or preparation states", () => {
  const result = validateCookingSession([{
    id: "dish-1",
    name: "Vegetable stew",
    ingredients: [
      { id: "use-1", identityId: "ingredient-tomato", name: "Tomato", amount: "2 cups" },
      { id: "use-2", identityId: "ingredient-onion", name: "Onion", amount: "" },
    ],
  }]);
  assert.equal(result.valid, true);
  assert.deepEqual(result.issues, []);
});

test("validates preparation state per ingredient use without inheriting it across the dish", () => {
  const result = validateCookingSession([{
    id: "dish-1", name: "Vegetable stew", ingredients: [
      { id: "use-tomato", identityId: "ingredient-tomato", name: "Tomato", preparationState: "cooked" },
      { id: "use-herbs", identityId: "ingredient-herbs", name: "Fresh herbs", preparationState: "raw" },
    ],
  }]);
  assert.equal(result.valid, true);
});

test("blocks unsupported ingredient preparation states", () => {
  const result = validateCookingSession([{
    id: "dish-1", name: "Vegetable stew", ingredients: [
      { id: "use-tomato", identityId: "ingredient-tomato", name: "Tomato", preparationState: "unknown" },
    ],
  }]);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((item) => item.issue === "ingredient_use_preparation_state_invalid"));
});

test("preserves one shared ingredient identity across separate preparations", () => {
  const result = validateCookingSession([
    {
      id: "dish-rice",
      name: "Rice",
      ingredients: [{ id: "use-oil-rice", identityId: "ingredient-oil", name: "Oil" }],
    },
    {
      id: "dish-stew",
      name: "Stew",
      ingredients: [{ id: "use-oil-stew", identityId: "ingredient-oil", name: "Oil" }],
    },
  ]);
  assert.equal(result.valid, true);
});

test("blocks one shared identity being assigned inconsistent ingredient names", () => {
  const result = validateCookingSession([
    {
      id: "dish-one",
      name: "Dish one",
      ingredients: [{ id: "use-one", identityId: "ingredient-shared", name: "Olive oil" }],
    },
    {
      id: "dish-two",
      name: "Dish two",
      ingredients: [{ id: "use-two", identityId: "ingredient-shared", name: "Sunflower oil" }],
    },
  ]);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((item) => item.issue === "shared_ingredient_identity_name_mismatch"));
});

test("rejects empty sessions, unnamed dishes and invalid ingredient uses", () => {
  assert.equal(validateCookingSession([]).valid, false);
  const result = validateCookingSession([{
    id: "dish-1",
    name: " ",
    ingredients: [{ id: "", identityId: "", name: " " }],
  }]);
  assert.equal(result.valid, false);
});

test("does not equate selected ingredients with confirmed use or consumption", () => {
  const result = validateCookingSession([{
    id: "dish-1",
    name: "Porridge",
    ingredients: [{ id: "use-oats", identityId: "ingredient-oats", name: "Oats" }],
  }]);
  assert.equal(result.valid, true);
  // The session validator validates intended selections only. It does not emit
  // a used/consumed state or a nutrient amount.
});

test("rejects duplicate preparation IDs", () => {
  const result = validateCookingSession([
    { id: "dish-1", name: "Rice", ingredients: [] },
    { id: "dish-1", name: "Stew", ingredients: [] },
  ]);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((item) => item.issue === "invalid_or_duplicate_preparation_id"));
});

test("requires stable ingredient identity IDs separate from ingredient-use IDs", () => {
  const result = validateCookingSession([{
    id: "dish-1",
    name: "Rice",
    ingredients: [{ id: "use-1", name: "Rice", amount: "" }],
  }]);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((item) => item.issue === "food_identity_id_required"));
});

test("rejects duplicate ingredient-use IDs across preparations", () => {
  const result = validateCookingSession([
    {
      id: "dish-one",
      name: "Dish one",
      ingredients: [{ id: "same-use", identityId: "ingredient-one", name: "Tomato" }],
    },
    {
      id: "dish-two",
      name: "Dish two",
      ingredients: [{ id: "same-use", identityId: "ingredient-one", name: "Tomato" }],
    },
  ]);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((item) => item.issue === "duplicate_ingredient_use_id"));
});
