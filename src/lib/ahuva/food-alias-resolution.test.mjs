import assert from "node:assert/strict";
import test from "node:test";
import {
  confirmFoodAliasMatch,
  normalizeFoodLabel,
  proposeFoodAliasMatch,
  validateFoodAlias,
} from "./food-alias-resolution.mjs";

const aliases = [
  { id: "a1", label: "Plantain", language: "en", region: "global", targetFoodId: "plantain", relation: "exact", verificationStatus: "verified" },
  { id: "a2", label: "Matoke", language: "sw", region: "East Africa", targetFoodId: "cooking-banana", relation: "exact", verificationStatus: "verified" },
  { id: "a3", label: "banana", language: "en", region: "global", targetFoodId: "banana", relation: "exact", verificationStatus: "verified" },
  { id: "a4", label: "banana", language: "en", region: "global", targetFoodId: "plantain", relation: "broad", verificationStatus: "verified" },
  { id: "a5", label: "banane", language: "fr", region: "global", targetFoodId: "banana", relation: "exact", verificationStatus: "unreviewed" },
];

test("normalises Unicode compatibility and whitespace but preserves accents", () => {
  assert.equal(normalizeFoodLabel("  Ｐlantain   "), "plantain");
  assert.notEqual(normalizeFoodLabel("café"), normalizeFoodLabel("cafe"));
});

test("validates alias evidence fields and semantic relation", () => {
  assert.equal(validateFoodAlias(aliases[0]).valid, true);
  assert.equal(validateFoodAlias({ ...aliases[0], relation: "similar" }).valid, false);
});

test("proposes only a verified exact alias in the requested language and region", () => {
  const result = proposeFoodAliasMatch({ label: " PLANTAIN ", language: "en", region: "global", aliases });
  assert.equal(result.status, "proposed");
  assert.equal(result.proposal.targetFoodId, "plantain");
  assert.equal(result.proposal.requiresUserConfirmation, true);
  assert.equal(proposeFoodAliasMatch({ label: "Matoke", language: "en", aliases }).status, "not_found");
});

test("does not auto-match broad, unreviewed or unknown synonym semantics", () => {
  assert.equal(proposeFoodAliasMatch({ label: "banana", language: "en", region: "global", aliases: [aliases[3]] }).status, "blocked");
  assert.equal(proposeFoodAliasMatch({ label: "banane", language: "fr", region: "global", aliases }).status, "blocked");
});

test("blocks conflicting exact aliases instead of selecting a target", () => {
  const conflict = [
    aliases[0],
    { ...aliases[0], id: "a6", targetFoodId: "cooking-banana" },
  ];
  assert.equal(proposeFoodAliasMatch({ label: "Plantain", language: "en", region: "global", aliases: conflict }).status, "ambiguous");
});

test("does not remove accents or generate transliterations and spelling variants", () => {
  assert.equal(proposeFoodAliasMatch({ label: "cafe", language: "fr", aliases: [
    { id: "a7", label: "café", language: "fr", targetFoodId: "coffee", relation: "exact", verificationStatus: "verified" },
  ] }).status, "not_found");
  assert.equal(proposeFoodAliasMatch({ label: "matoke", language: "en", aliases }).status, "not_found");
});

test("requires explicit confirmation of the proposed identity", () => {
  const proposal = proposeFoodAliasMatch({ label: "Plantain", language: "en", region: "global", aliases }).proposal;
  assert.equal(confirmFoodAliasMatch({ proposal, userConfirmed: false, selectedFoodId: "plantain" }).status, "blocked");
  assert.equal(confirmFoodAliasMatch({ proposal, userConfirmed: true, selectedFoodId: "banana" }).status, "blocked");
  const accepted = confirmFoodAliasMatch({ proposal, userConfirmed: true, selectedFoodId: "plantain" });
  assert.equal(accepted.status, "matched");
  assert.equal(accepted.match.userConfirmed, true);
});
