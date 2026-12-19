const INGREDIENT_GROUPS = [
  {
    category: "Staple",
    aliases: ["rice", "white rice", "long grain rice", "parboiled rice", "basmati rice", "brown rice", "jollof rice", "macaroni", "spaghetti", "pasta", "noodles", "yam", "white yam", "plantain", "cassava", "garri", "eba", "semolina", "fufu", "pounded yam", "potato", "sweet potato", "bread", "flour", "wheat flour", "corn flour", "maize flour", "oats"],
  },
  {
    category: "Vegetable & aromatic",
    aliases: ["tomato", "tomatoes", "fresh tomato", "fresh tomatoes", "plum tomato", "onion", "onions", "red onion", "spring onion", "scallion", "pepper", "fresh pepper", "scotch bonnet", "ata rodo", "tatashe", "bell pepper", "red bell pepper", "green bell pepper", "carrot", "carrots", "cabbage", "spinach", "ugu", "fluted pumpkin leaves", "waterleaf", "efo tete", "amaranth", "okra", "garden egg", "eggplant", "aubergine", "green beans", "broccoli", "lettuce", "cucumber", "garlic", "ginger", "leek", "celery"],
  },
  {
    category: "Protein",
    aliases: ["chicken", "chicken breast", "chicken thigh", "turkey", "beef", "goat meat", "goat", "lamb", "pork", "fish", "mackerel", "titus", "sardine", "salmon", "tilapia", "catfish", "stockfish", "dried fish", "egg", "eggs", "prawns", "shrimp"],
  },
  {
    category: "Legume & nut",
    aliases: ["beans", "brown beans", "honey beans", "oloyin", "black eyed peas", "black-eyed peas", "cowpeas", "lentils", "chickpeas", "groundnuts", "peanuts", "cashew nuts", "almonds", "soybeans", "soya beans"],
  },
  {
    category: "Cooking fat",
    aliases: ["palm oil", "red palm oil", "groundnut oil", "peanut oil", "vegetable oil", "sunflower oil", "olive oil", "canola oil", "rapeseed oil", "coconut oil", "butter", "margarine", "ghee"],
  },
  {
    category: "Seasoning & flavour",
    aliases: ["salt", "table salt", "sea salt", "stock cube", "seasoning cube", "bouillon cube", "maggi", "knorr", "crayfish", "ground crayfish", "dried shrimp", "curry powder", "thyme", "bay leaf", "black pepper", "white pepper", "paprika", "nutmeg", "cumin", "cinnamon", "rosemary", "parsley", "basil", "coriander", "soy sauce", "fish sauce", "vinegar", "lemon juice", "lime juice"],
  },
  {
    category: "Liquid",
    aliases: ["water", "broth", "stock", "chicken stock", "beef stock", "vegetable stock", "coconut milk", "milk", "evaporated milk", "cream"],
  },
  {
    category: "Sweetener",
    aliases: ["sugar", "brown sugar", "honey", "maple syrup", "syrup", "date syrup"],
  },
];

function normaliseIngredientName(value) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Conservatively recognises common ingredient names and aliases.
 * It never changes the user's entered name or infers an amount, nutrient value,
 * preparation role, or clinical effect. Unknown names remain valid custom items.
 * @param {string} name
 * @returns {{ recognised: boolean, category: string | null, canonicalName: string | null }}
 */
export function understandIngredient(name) {
  const normalised = normaliseIngredientName(name);
  if (!normalised) {
    return { recognised: false, category: null, canonicalName: null };
  }

  for (const group of INGREDIENT_GROUPS) {
    for (const alias of group.aliases) {
      if (normaliseIngredientName(alias) === normalised) {
        return {
          recognised: true,
          category: group.category,
          canonicalName: alias,
        };
      }
    }
  }

  return { recognised: false, category: null, canonicalName: null };
}


const AMBIGUOUS_INGREDIENT_PROMPTS = new Map([
  ["fish", "Which fish are you using, and is it fresh, smoked, dried or stockfish?"],
  ["meat", "Which type of meat are you using?"],
  ["stock", "What kind of stock is it, and how is it prepared?"],
  ["flour", "What type of flour are you using?"],
  ["milk", "Which milk or milk alternative are you using?"],
  ["beans", "What type of beans are you using?"],
  ["seasoning", "Which seasoning or seasoning blend do you mean?"],
  ["vegetables", "Which vegetables are you planning to use?"],
  ["greens", "Which leafy greens are you using?"],
  ["spices", "Which spices or seasoning blend do you mean?"],
  ["sauce", "What sauce are you using, and what is in it?"],
]);

/**
 * Returns focused follow-up prompts only for generic ingredient labels.
 * @param {Array<{name: string}>} ingredients
 * @returns {Array<{name: string, prompt: string}>}
 */
export function getIngredientClarifications(ingredients) {
  const seen = new Set();
  return ingredients.flatMap((ingredient) => {
    const name = typeof ingredient?.name === "string" ? ingredient.name.trim() : "";
    const key = normaliseIngredientName(name);
    const prompt = AMBIGUOUS_INGREDIENT_PROMPTS.get(key);
    if (!prompt || seen.has(key)) return [];
    seen.add(key);
    return [{ name, prompt }];
  });
}
