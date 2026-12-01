/**
 * Conservative, ingredient-name-based cardiovascular meal review.
 *
 * This is a qualitative screening aid, not a nutrient database or clinical
 * decision rule. It never calculates nutrient totals or infers ingredients
 * from a dish name. Product variants, preparation, amounts and labels can
 * change the interpretation.
 *
 * Evidence basis:
 * - AHA 2026 Dietary Guidance to Improve Cardiovascular Health,
 *   Circulation 153:e1285-e1295, DOI: 10.1161/CIR.0000000000001435.
 * - AHA Diet and Lifestyle Recommendations:
 *   https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/nutrition-basics/aha-diet-and-lifestyle-recommendations/
 */

const PATTERNS = {
  sodium: /\b(salt|stock|bouillon|seasoning cube|soy sauce|fish sauce|miso|worcestershire sauce|ketchup|teriyaki sauce|cured fish|salted fish)\b/i,
  saturatedFat: /\b(butter|ghee|lard|tallow|palm oil|palm kernel oil|coconut oil|coconut cream|coconut milk|cream|shortening)\b/i,
  processedMeat: /\b(bacon|ham|hot dogs?|frankfurters?|salami|pepperoni|deli meat|luncheon meat|corned beef|smoked sausage|cured sausage|processed sausage)\b/i,
  plantFoods: /\b(vegetables?|spinach|kale|cabbage|broccoli|carrots?|tomatoes?|peppers?|onions?|okra|aubergine|eggplant|courgette|zucchini|fruit|apples?|bananas?|berries|citrus|oranges?|mango|papaya|avocado)\b/i,
  legumes: /\b(beans?|lentils?|peas?|chickpeas?|garbanzo beans?|black[- ]eyed peas?|soybeans?|tofu)\b/i,
  wholeGrains: /\b(oats?|oatmeal|barley|quinoa|brown rice|wild rice|whole[- ]wheat|whole grain|millet|sorghum)\b/i,
  fish: /\b(fish|salmon|sardines?|mackerel|trout|herring|tuna|seafood|shellfish)\b/i,
  unsaturatedOil: /\b(olive oil|canola oil|rapeseed oil|soybean oil|sunflower oil|safflower oil|corn oil|peanut oil|sesame oil)\b/i,
};

function namesFor(preparation) {
  return (preparation.ingredients ?? [])
    .map((ingredient) => String(ingredient.name ?? "").trim())
    .filter(Boolean);
}

function matchingNames(names, pattern) {
  return names.filter((name) => pattern.test(name));
}

/**
 * @param {Array<{id?: string, name: string, ingredients?: Array<{name: string, amount?: string}>, sodiumUse?: string, cookingFat?: string}>} preparations
 */
export function buildMealGuidance(preparations) {
  return (preparations ?? []).map((preparation, index) => {
    const names = namesFor(preparation);
    const sodium = matchingNames(names, PATTERNS.sodium);
    const saturatedFat = matchingNames(names, PATTERNS.saturatedFat);
    const processedMeat = matchingNames(names, PATTERNS.processedMeat);
    const plantFoods = matchingNames(names, PATTERNS.plantFoods);
    const legumes = matchingNames(names, PATTERNS.legumes);
    const wholeGrains = matchingNames(names, PATTERNS.wholeGrains);
    const fish = matchingNames(names, PATTERNS.fish);
    const unsaturatedOil = matchingNames(names, PATTERNS.unsaturatedOil);

    const strengths = [];
    const considerations = [];
    const actions = [];

    const plantSignals = [...plantFoods, ...legumes];
    if (plantSignals.length) {
      strengths.push(`You have included plant foods such as ${[...new Set(plantSignals)].join(", ")}. Keep the variety that works for this dish.`);
    }
    if (wholeGrains.length) {
      strengths.push(`You have included ${[...new Set(wholeGrains)].join(", ")}. These are whole-grain choices worth keeping if they suit the meal.`);
    }
    if (fish.length) {
      strengths.push(`You have included ${[...new Set(fish)].join(", ")}, a useful protein choice within a heart-supportive eating pattern.`);
    }
    if (unsaturatedOil.length) {
      strengths.push(`You named ${[...new Set(unsaturatedOil)].join(", ")}, a source of unsaturated fat. This is generally preferred to fats high in saturated fat.`);
    }

    if (sodium.length) {
      considerations.push(`This preparation includes ${[...new Set(sodium)].join(", ")}. These ingredients can contribute sodium, but the amount cannot be determined from the ingredient name.`);
      actions.push({
        title: "Check the salty ingredients",
        detail: "If these are packaged products, compare their sodium labels and choose a lower-sodium option where practical. You can also use a little less and build flavour with herbs, spices, garlic, citrus or other aromatics.",
        reason: "Reducing sodium is one part of an overall heart-supportive eating pattern.",
      });
    }

    if (saturatedFat.length) {
      considerations.push(`You listed ${[...new Set(saturatedFat)].join(", ")}, which can be important sources of saturated fat. The amount in this meal is not known.`);
      actions.push({
        title: "Consider the cooking fat",
        detail: "If it preserves the dish's flavour, replace some of this fat with a liquid plant oil such as olive, canola, soybean or sunflower oil. You do not need to change the whole dish.",
        reason: "Replacing saturated fats with unsaturated fats can improve LDL cholesterol.",
      });
    }

    if (processedMeat.length) {
      considerations.push(`You listed ${[...new Set(processedMeat)].join(", ")}. Confirm the product type: curing, smoking or added preservatives can make a meat product processed meat.`);
      actions.push({
        title: "Keep processed meat in perspective",
        detail: "If this is a processed product, consider using a smaller amount or replacing some of it with beans, lentils, fish or an unprocessed protein you enjoy.",
        reason: "Heart-health guidance recommends minimising processed meat and choosing varied, less-processed protein sources.",
      });
    }

    if (unsaturatedOil.length && !saturatedFat.length) {
      // The supportive signal is already recorded above; do not invent a problem.
    }

    if (!strengths.length && !considerations.length) {
      strengths.push("There is not enough recognisable ingredient detail here to identify a meaningful heart-health strength yet.");
    }

    if (!actions.length && considerations.length === 0) {
      actions.push({
        title: "No change is justified from what you've entered",
        detail: "The ingredients you listed do not reveal a specific improvement that Ahuva can confidently recommend. Add any missing main ingredients or seasonings if you want a fuller review.",
        reason: "Ahuva should not invent a problem or recommend a change just to produce advice.",
      });
    }

    return {
      id: preparation.id ?? `preparation-${index}`,
      name: preparation.name || `Preparation ${index + 1}`,
      strengths,
      considerations,
      actions,
    };
  });
}
