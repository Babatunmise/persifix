import assert from "node:assert/strict";
import test from "node:test";
import { buildShoppingListText } from "./shopping-list.mjs";

test("includes every meal-wide ingredient without pantry status or dish labels", () => {
  const text = buildShoppingListText([
    { name: "Rice", amount: "4", unit: "cups", availability: "buy" },
    { name: "Onions", amount: "2", unit: "pieces", availability: "have" },
    { name: "Salt", amount: "", unit: "", availability: "undecided" },
  ]);
  assert.equal(text, "Shopping list\n- Rice — 4 cups\n- Onions — 2 pieces\n- Salt — Amount not set");
});

test("does not invent preparation ownership for shared or ambiguous ingredients", () => {
  const text = buildShoppingListText([
    { name: "Oil", amount: "2", unit: "tbsp", preparationId: "rice" },
    { name: "Oil", amount: "1", unit: "cup", preparationId: "stew" },
  ]);
  assert.equal(text, "Shopping list\n- Oil — 2 tbsp\n- Oil — 1 cup");
});

test("shows when the user has not entered an amount", () => {
  const text = buildShoppingListText([{ name: "Ugu", amount: "", unit: "", preparationId: "soup" }]);
  assert.match(text, /Ugu — Amount not set/);
});

test("returns an empty string when no valid ingredients were added", () => {
  assert.equal(buildShoppingListText([]), "");
  assert.equal(buildShoppingListText([{ name: "", amount: "", unit: "" }]), "");
});
