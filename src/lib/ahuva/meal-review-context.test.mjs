import test from "node:test";
import assert from "node:assert/strict";
import { buildMealReviewContext } from "./meal-review-context.mjs";

test("uses selected goals to guide the assessment without turning them into diagnoses", () => {
  const context = buildMealReviewContext({
    goals: ["weight_management", "blood_pressure"],
    meal: "Rice and beans",
    ingredients: "Rice, beans, seasoning",
  });
  assert.match(context, /Weight management is a stated interest/);
  assert.match(context, /Blood pressure is a stated interest/);
  assert.match(context, /not diagnoses or clinical instructions/);
  assert.doesNotMatch(context, /user selected high blood pressure/);
});

test("uses a selected condition only alongside the cardiovascular-health goal", () => {
  const withoutGoal = buildMealReviewContext({
    goals: ["cv_condition:hypertension"],
    meal: "Rice",
    ingredients: "Rice",
  });
  assert.doesNotMatch(withoutGoal, /hypertension/);

  const withGoal = buildMealReviewContext({
    goals: ["cardiovascular_health", "cv_condition:hypertension"],
    meal: "Rice",
    ingredients: "Rice, stock cube",
  });
  assert.match(withGoal, /self-reported, not independently verified/);
  assert.match(withGoal, /sodium-related food context/);
  assert.match(withGoal, /do not set individual clinical targets/);
});

test("prevention context does not imply an existing cardiovascular diagnosis", () => {
  const context = buildMealReviewContext({
    goals: ["cardiovascular_health"],
    meal: "Vegetable stew",
    ingredients: "Tomatoes, beans, spinach",
  });
  assert.match(context, /If no condition is selected, frame observations as general cardiovascular-health education and prevention context/);
  assert.doesNotMatch(context, /selected condition context/);
});

test("does not infer BMI, body size, calorie needs or mandatory weight loss", () => {
  const context = buildMealReviewContext({
    goals: ["weight_management"],
    meal: "Chicken and vegetables",
    ingredients: "Chicken, carrots, broccoli",
  });
  assert.match(context, /Do not infer BMI, body size, calorie needs or a need to lose weight/);
});

test("preserves meal, ingredients, name and clarification answers", () => {
  const context = buildMealReviewContext({
    profileName: "Alex",
    goals: ["blood_pressure"],
    meal: "Bean stew",
    ingredients: "Beans, stock",
    clarifications: [{ question: "Which stock?", answer: "Vegetable stock" }],
  });
  assert.match(context, /Preferred name: Alex/);
  assert.match(context, /Meal: Bean stew/);
  assert.match(context, /Ingredients: Beans, stock/);
  assert.match(context, /Which stock\?: Vegetable stock/);
});
