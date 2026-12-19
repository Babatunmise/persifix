import assert from "node:assert/strict";
import test from "node:test";
import { buildShoppingListText } from "./shopping-list.mjs";

test("includes all listed ingredients without asking pantry status", () => {
  const text = buildShoppingListText(
    [{ id: "rice", name: "Jollof rice" }],
    [
      { preparationId: "rice", name: "Rice", amount: "4", unit: "cups", availability: "buy" },
      { preparationId: "rice", name: "Onions", amount: "2", unit: "pieces", availability: "have" },
      { preparationId: "rice", name: "Salt", amount: "", unit: "", availability: "undecided" },
    ],
  );
  assert.equal(text, "Shopping list\n\nJollof rice\n- Rice — 4 cups\n- Onions — 2 pieces\n- Salt — Amount not set");
});

test("keeps shared ingredients grouped independently by preparation", () => {
  const text = buildShoppingListText(
    [{ id: "rice", name: "Rice" }, { id: "stew", name: "Stew" }],
    [
      { preparationId: "rice", name: "Oil", amount: "2", unit: "tbsp", availability: "buy" },
      { preparationId: "stew", name: "Oil", amount: "1", unit: "cup", availability: "buy" },
    ],
  );
  assert.match(text, /Rice\n- Oil — 2 tbsp/);
  assert.match(text, /Stew\n- Oil — 1 cup/);
});

test("shows when the user has not entered an amount", () => {
  const text = buildShoppingListText(
    [{ id: "soup", name: "Vegetable soup" }],
    [{ preparationId: "soup", name: "Ugu", amount: "", unit: "", availability: "buy" }],
  );
  assert.match(text, /Ugu — Amount not set/);
});

test("returns an empty string only when no ingredients were added", () => {
  assert.equal(buildShoppingListText([{ id: "dish", name: "Dish" }], []), "");
  assert.match(buildShoppingListText([{ id: "dish", name: "Dish" }], [
    { preparationId: "dish", name: "Rice", amount: "2", unit: "cups", availability: "have" },
  ]), /Rice — 2 cups/);
});
