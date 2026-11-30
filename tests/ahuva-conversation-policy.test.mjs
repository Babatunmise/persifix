import { extractStructuredConfirmedResources, isIngredientConfirmed } from "../src/lib/ingredient-confirmation.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAhuvaMealBrief,
  getApprovedSyntheticTestFixture,
  getAhuvaContextClarification,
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

test("meal brief contains the meal, confirmed ingredients, servings and requested help without an equipment inventory", () => {
  const brief = buildAhuvaMealBrief({
    meal: "Roast vegetables",
    ingredients: ["Carrots", "Potatoes"],
    seasonings: ["Thyme"],
    peopleEating: 3,
    personalServings: 1,
    requestedHelp: "make-healthier",
  });
  assert.match(brief, /Carrots; Potatoes/);
  assert.match(brief, /Thyme/);
  assert.match(brief, /User's requested help: make-healthier/);
  assert.doesNotMatch(brief, /equipment|appliance|oven|stovetop|air fryer/i);
});

test("structured resource extraction is not used to require cooking equipment", () => {
  const brief = [
    "Confirmed main ingredients: Carrots; Potatoes",
    "Separately confirmed seasonings, sauces, herbs and spices (if any): Thyme",
  ].join("\n");
  const resources = extractStructuredConfirmedResources(brief);
  assert.match(resources, /Carrots; Potatoes/);
  assert.match(resources, /Thyme/);
  assert.equal(isIngredientConfirmed("Carrots", resources, brief), true);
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


test("first cooking response asks one batch about primary quantity and relevant cooking stages", () => {
  const brief = buildAhuvaMealBrief({
    meal: "Jollof rice",
    ingredients: ["Rice", "Chicken", "Tomatoes", "Red pepper", "Onion", "Oil"],
    seasonings: ["Curry", "Thyme"],
    peopleEating: 1,
    personalServings: 1,
    requestedHelp: "cook",
  });
  const result = getAhuvaContextClarification(brief, [{ role: "user", content: brief }]);
  assert.equal(result.status, "needs_clarification");
  assert.equal(result.questions.length, 4, JSON.stringify(result.questions));
  assert.match(result.questions[0], /how much rice/i);
  assert.match(result.questions[1], /chicken.*raw.*cooked/i);
  assert.match(result.questions[2], /oil/i);
  assert.match(result.questions[3], /tomato-and-pepper base/i);
});

test("does not ask cooking-stage questions when the user already supplied those details", () => {
  const brief = buildAhuvaMealBrief({
    meal: "Jollof rice. I am using 2 cups of rice, the chicken is already cooked, the oil is not added yet, and the tomato-pepper base has been cooked down.",
    ingredients: ["Rice", "Chicken", "Tomatoes", "Red pepper", "Onion", "Oil"],
    seasonings: ["Curry", "Thyme"],
    peopleEating: 1,
    personalServings: 1,
    requestedHelp: "cook",
  });
  const result = getAhuvaContextClarification(brief, [{ role: "user", content: brief }]);
  assert.equal(result, null);
});

test("does not ask ingredient-stage questions for a meal review", () => {
  const brief = buildAhuvaMealBrief({
    meal: "Jollof rice",
    ingredients: ["Rice", "Chicken", "Tomatoes", "Red pepper", "Oil"],
    seasonings: ["Curry"],
    peopleEating: 1,
    personalServings: 1,
    requestedHelp: "review",
  });
  assert.equal(getAhuvaContextClarification(brief, [{ role: "user", content: brief }]), null);
});

test("does not repeat the deterministic clarification batch after the user answers", () => {
  const brief = buildAhuvaMealBrief({
    meal: "Jollof rice",
    ingredients: ["Rice", "Chicken", "Tomatoes", "Red pepper", "Oil"],
    seasonings: [],
    peopleEating: 1,
    personalServings: 1,
    requestedHelp: "cook",
  });
  const first = getAhuvaContextClarification(brief, [{ role: "user", content: brief }]);
  const turns = [
    { role: "user", content: brief },
    { role: "assistant", content: first.assistantMessage + "\n" + first.questions.join("\n") },
    { role: "user", content: "About 2 cups rice. Chicken is already cooked. I haven't added oil. The base is cooked down." },
  ];
  assert.equal(getAhuvaContextClarification(brief, turns), null);
});
