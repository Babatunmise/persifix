import { extractStructuredConfirmedResources, isIngredientConfirmed } from "../src/lib/ingredient-confirmation.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAhuvaMealBrief,
  getApprovedSyntheticTestFixture,
  getPrimaryIngredientQuantityClarification,
  getSeasoningFormulationClarification,
  isApprovedSyntheticTestBrief,
  isSyntheticAhuvaTestRequest,
  shouldRejectAhuvaSyntheticRequest,
  SYNTHETIC_TEST_BRIEF,
  SYNTHETIC_TEST_FIXTURES,
} from "../src/lib/ahuva-conversation-policy.mjs";

const details = [
  "Meal the user intends to prepare: Synthetic oats test",
  "Confirmed main ingredients: Oats",
  "Confirmed seasonings, sauces, herbs and spices: Cinnamon",
  "People eating at this meal, including the user: 1",
].join("\n");

test("accepts a complete natural-language meal description without separately entered ingredients", () => {
  const brief = buildAhuvaMealBrief({
    meal: "I want to make my grandmother's lentil stew. I have a tin of tomatoes, half a bag of lentils, and some spinach. I usually add a little oil.",
    ingredients: [],
    seasonings: [],
    peopleEating: 2,
    personalServings: 1,
  });
  assert.match(brief, /grandmother's lentil stew/i);
  assert.match(brief, /None entered separately; interpret the user's own description/);
  assert.match(brief, /Total portions to prepare.*2/);
});

test("meal brief records only explicitly confirmed equipment and the user's requested help", () => {
  const brief = buildAhuvaMealBrief({
    meal: "Roast vegetables",
    ingredients: ["Carrots", "Potatoes"],
    seasonings: ["Thyme"],
    peopleEating: 3,
    personalServings: 1,
    availableEquipment: "Oven and stovetop",
    requestedHelp: "make-healthier",
  });
  assert.match(brief, /Cooking equipment confirmed available: Oven and stovetop/);
  assert.match(brief, /User's requested help: make-healthier/);
});

test("structured resource extraction includes ingredients, seasonings and confirmed equipment only", () => {
  const brief = [
    "Confirmed main ingredients: Carrots; Potatoes",
    "Separately confirmed seasonings, sauces, herbs and spices (if any): Thyme",
    "Cooking equipment confirmed available: Oven and stovetop",
  ].join("\n");
  const resources = extractStructuredConfirmedResources(brief);
  assert.match(resources, /Carrots; Potatoes/);
  assert.match(resources, /Thyme/);
  assert.match(resources, /Oven and stovetop/);
  assert.equal(isIngredientConfirmed("Oven", resources, brief), true);
  assert.equal(isIngredientConfirmed("Air fryer", resources, brief), false);
});

test("asks for the primary ingredient amount when none is supplied", () => {
  const result = getPrimaryIngredientQuantityClarification(details, [{ role: "user", content: details }]);
  assert.equal(result.ingredient, "Oats");
  assert.match(result.question, /how much oats/i);
});

test("does not ask again when the ingredient line includes a measured quantity", () => {
  const measured = details.replace("Confirmed main ingredients: Oats", "Confirmed main ingredients: 1 cup oats");
  assert.equal(getPrimaryIngredientQuantityClarification(measured, []), null);
});

test("recognises a counted main ingredient such as two eggs", () => {
  const counted = details.replace("Confirmed main ingredients: Oats", "Confirmed main ingredients: 2 eggs");
  assert.equal(getPrimaryIngredientQuantityClarification(counted, []), null);
});

test("accepts a household-measure answer in a later user turn", () => {
  const conversation = [
    { role: "user", content: details },
    { role: "assistant", content: "About how much oats will you use?" },
    { role: "user", content: "One cup." },
  ];
  assert.equal(getPrimaryIngredientQuantityClarification(details, conversation), null);
});

test("does not repeat a quantity question after the user cannot provide an amount", () => {
  const conversation = [
    { role: "user", content: details },
    { role: "assistant", content: "About how much oats will you use?" },
    { role: "user", content: "I'm not sure." },
  ];
  assert.equal(getPrimaryIngredientQuantityClarification(details, conversation), null);
});

test("does not infer a quantity from household serving counts", () => {
  assert.notEqual(getPrimaryIngredientQuantityClarification(details, []), null);
});

test("returns no clarification when the meal brief has no confirmed ingredient line", () => {
  assert.equal(getPrimaryIngredientQuantityClarification("Meal: oats", []), null);
});

test("the shared meal brief builder exactly matches each approved synthetic fixture", () => {
  for (const fixture of SYNTHETIC_TEST_FIXTURES) {
    assert.equal(buildAhuvaMealBrief(fixture), fixture.details);
  }
});
test("the approved synthetic fixture list is finite and contains distinct meals", () => {
  assert.equal(SYNTHETIC_TEST_FIXTURES.length, 5);
  assert.equal(new Set(SYNTHETIC_TEST_FIXTURES.map((fixture) => fixture.id)).size, 5);
  assert.equal(new Set(SYNTHETIC_TEST_FIXTURES.map((fixture) => fixture.details)).size, 5);
  for (const fixture of SYNTHETIC_TEST_FIXTURES) {
    assert.equal(isApprovedSyntheticTestBrief(fixture.details), true);
    assert.equal(getApprovedSyntheticTestFixture(fixture.details)?.id, fixture.id);
  }
});

test("allows the exact initial oats synthetic fixture", () => {
  assert.equal(isSyntheticAhuvaTestRequest(SYNTHETIC_TEST_BRIEF, [
    { role: "user", content: SYNTHETIC_TEST_BRIEF },
  ]), true);
});

test("allows natural multi-turn conversation for every approved synthetic fixture", () => {
  for (const fixture of SYNTHETIC_TEST_FIXTURES) {
    const conversation = [
      { role: "user", content: fixture.details },
      { role: "assistant", content: "How much of the main ingredient are you using?" },
      { role: "user", content: "About two cups, and I use the reduced-sodium version." },
      { role: "assistant", content: "Thanks. One more detail would help me understand the sauce." },
      { role: "user", content: "It is a small amount, added to the whole meal." },
    ];
    assert.equal(isSyntheticAhuvaTestRequest(fixture.details, conversation), true);
  }
});

test("rejects synthetic conversations outside the bounded shape", () => {
  const fixture = getApprovedSyntheticTestFixture(SYNTHETIC_TEST_BRIEF);
  assert.ok(fixture);
  const valid = [{ role: "user", content: fixture.details }];

  assert.equal(isSyntheticAhuvaTestRequest(fixture.details, [
    ...valid,
    { role: "assistant", content: "A question" },
  ]), false);
  assert.equal(isSyntheticAhuvaTestRequest(fixture.details, [
    ...valid,
    { role: "user", content: "A user turn in the wrong position" },
  ]), false);
  assert.equal(isSyntheticAhuvaTestRequest(fixture.details, [
    ...valid,
    { role: "assistant", content: "A".repeat(2_401) },
    { role: "user", content: "A natural answer" },
  ]), false);
  assert.equal(isSyntheticAhuvaTestRequest(fixture.details, [
    ...valid,
    ...Array.from({ length: 10 }, (_, index) => ({
      role: index % 2 === 0 ? "assistant" : "user",
      content: "A bounded test turn",
    })),
  ]), false);
  assert.equal(isSyntheticAhuvaTestRequest("Real meal: personal lunch", valid), false);
});

test("asks the tofu fixture about soy-sauce formulation before meal assessment", () => {
  const fixture = getApprovedSyntheticTestFixture(
    SYNTHETIC_TEST_FIXTURES.find((item) => item.id === "tofu-stir-fry").details,
  );
  assert.ok(fixture);
  const clarification = getSeasoningFormulationClarification(fixture.details, [
    { role: "user", content: fixture.details },
  ]);
  assert.deepEqual(clarification, {
    assistantMessage: "The soy sauce formulation can make a meaningful difference to the meal’s sodium content.",
    question: "Is it regular or reduced-sodium soy sauce?",
  });
  assert.equal(getSeasoningFormulationClarification(fixture.details, [
    { role: "user", content: fixture.details },
    { role: "assistant", content: clarification.assistantMessage + "\n" + clarification.question },
    { role: "user", content: "Reduced-sodium soy sauce." },
  ]), null);
});

test("rejects unknown briefs, altered details, conversation tampering and unapproved follow-ups", () => {
  const clarification = getPrimaryIngredientQuantityClarification(SYNTHETIC_TEST_BRIEF, [
    { role: "user", content: SYNTHETIC_TEST_BRIEF },
  ]);
  assert.ok(clarification);
  const valid = [
    { role: "user", content: SYNTHETIC_TEST_BRIEF },
    { role: "assistant", content: `${clarification.assistantMessage}\n${clarification.question}` },
    { role: "user", content: "About two cups." },
  ];
  assert.equal(isApprovedSyntheticTestBrief(SYNTHETIC_TEST_BRIEF + "\nextra"), false);
  assert.equal(isSyntheticAhuvaTestRequest(SYNTHETIC_TEST_BRIEF + "\nextra", valid), false);
  assert.equal(isSyntheticAhuvaTestRequest(SYNTHETIC_TEST_BRIEF, [
    valid[0], { ...valid[1], content: valid[1].content + " " }, valid[2],
  ]), true);
  assert.equal(isSyntheticAhuvaTestRequest(SYNTHETIC_TEST_BRIEF, [
    valid[0], valid[1], { role: "assistant", content: "Wrong role" },
  ]), false);
  assert.equal(isSyntheticAhuvaTestRequest("Real meal: personal lunch", [
    { role: "user", content: "Real meal: personal lunch" },
  ]), false);
});

test("ordinary real-meal requests are never rejected by synthetic fixture mode", () => {
  assert.equal(shouldRejectAhuvaSyntheticRequest({
    syntheticTest: false,
    testMode: true,
    detailsMatch: false,
    conversationMatch: false,
  }), false);
  assert.equal(shouldRejectAhuvaSyntheticRequest({
    syntheticTest: undefined,
    testMode: true,
    detailsMatch: false,
    conversationMatch: false,
  }), false);
});

test("explicit synthetic test requests still require the deployment flag and approved fixture", () => {
  assert.equal(shouldRejectAhuvaSyntheticRequest({
    syntheticTest: true,
    testMode: false,
    detailsMatch: true,
    conversationMatch: true,
  }), true);
  assert.equal(shouldRejectAhuvaSyntheticRequest({
    syntheticTest: true,
    testMode: true,
    detailsMatch: false,
    conversationMatch: true,
  }), true);
  assert.equal(shouldRejectAhuvaSyntheticRequest({
    syntheticTest: true,
    testMode: true,
    detailsMatch: true,
    conversationMatch: false,
  }), true);
  assert.equal(shouldRejectAhuvaSyntheticRequest({
    syntheticTest: true,
    testMode: true,
    detailsMatch: true,
    conversationMatch: true,
  }), false);
});
