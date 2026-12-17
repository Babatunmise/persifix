export const RECIPE_TEMPLATE_REGISTRY = [
  {
    id: "jollof-rice-nhs-easy-v1",
    name: "Easy Jollof Rice",
    aliases: ["jollof rice", "jollof", "nigerian jollof"],
    variantNote: "A simple NHS reference using easy-cook long-grain white rice and reduced-salt stock. It is one published version, not a universal jollof ratio.",
    reviewStatus: "source_checked",
    baseBatch: { amount: 500, unit: "g", ingredient: "easy-cook long-grain white rice" },
    source: { kind: "published_recipe", title: "Jollof rice recipe", publisher: "NHS Healthier Families", author: "", url: "https://www.nhs.uk/healthier-families/recipes/jollof-rice/", checkedAt: "2026-12-17", commercialUse: "not_cleared", derivativeUse: "not_cleared" },
    ingredients: [
      { name: "Plum tomatoes", amount: "400", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Onion", amount: "1 medium", unit: "", category: "Vegetable & aromatic", scalingPolicy: "manual" },
      { name: "Red pepper", amount: "1", unit: "piece", category: "Vegetable & aromatic", scalingPolicy: "manual" },
      { name: "Tomato purée", amount: "100", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Bay leaf", amount: "1", unit: "leaf", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Garlic", amount: "2", unit: "cloves", category: "Vegetable & aromatic", scalingPolicy: "manual" },
      { name: "Curry powder", amount: "0.5", unit: "tsp", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Dried thyme", amount: "0.5", unit: "tsp", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Reduced-salt vegetable or chicken stock", amount: "700", unit: "ml", category: "Liquid", scalingPolicy: "linear" },
      { name: "Easy-cook long-grain white rice", amount: "500", unit: "g", category: "Staple", scalingPolicy: "linear" },
      { name: "Ground black pepper", amount: "1 pinch", unit: "", category: "Seasoning & flavour", scalingPolicy: "manual" }
    ],
    steps: [
      { instruction: "Blend or finely chop the tomatoes, onion and pepper. Put the mixture in a covered saucepan over medium-high heat.", duration: "6–8 minutes" },
      { instruction: "Stir in tomato purée, bay leaf, garlic, curry powder and thyme. Simmer briefly, then add the stock and bring to a boil.", duration: "A couple of minutes before adding stock" },
      { instruction: "Add the rice, stir, cover and reduce the heat. Cook until the rice is tender.", duration: "15–20 minutes" },
      { instruction: "Check the liquid during cooking and add a little water if needed to prevent sticking or burning.", duration: "" },
      { instruction: "Turn off the heat and let the rice rest briefly before serving.", duration: "1–2 minutes" }
    ]
  },
  {
    id: "jollof-rice-ayo-adeyemi-v1",
    name: "Jollof Rice — Ayo Adeyemi",
    aliases: ["jollof rice", "jollof", "nigerian jollof"],
    variantNote: "A Nigerian-inspired BBC Good Food version by Ayo Adeyemi, executive chef at Akoko. This version uses olive oil and butter; treat it as one chef's approach.",
    reviewStatus: "source_checked",
    baseBatch: { amount: 300, unit: "g", ingredient: "long-grain rice" },
    source: { kind: "published_recipe", title: "Jollof rice", publisher: "BBC Good Food", author: "Ayo Adeyemi", url: "https://www.bbcgoodfood.com/recipes/jollof-rice-2", checkedAt: "2026-12-17", commercialUse: "not_cleared", derivativeUse: "not_cleared" },
    ingredients: [
      { name: "Red peppers", amount: "275", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Plum tomatoes", amount: "100", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Scotch bonnet", amount: "1", unit: "piece", category: "Vegetable & aromatic", scalingPolicy: "manual" },
      { name: "Onion for pepper base", amount: "50", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Garlic", amount: "25", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Ginger", amount: "25", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Olive oil", amount: "70", unit: "ml", category: "Cooking fat", scalingPolicy: "manual" },
      { name: "Red onion", amount: "120", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "White peppercorns", amount: "5", unit: "g", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Curry powder", amount: "3", unit: "g", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Dried thyme", amount: "3", unit: "g", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Curry leaves", amount: "3", unit: "leaves", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Tomato purée", amount: "30", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Chicken stock", amount: "300", unit: "g", category: "Liquid", scalingPolicy: "linear" },
      { name: "Bay leaves", amount: "3", unit: "leaves", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Long-grain rice", amount: "300", unit: "g", category: "Staple", scalingPolicy: "linear" },
      { name: "Butter", amount: "10", unit: "g", category: "Cooking fat", scalingPolicy: "manual" },
      { name: "Fine salt", amount: "10", unit: "g", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Chives, optional", amount: "to serve", unit: "", category: "Vegetable & aromatic", scalingPolicy: "manual" }
    ],
    steps: [
      { instruction: "Blend the red peppers, tomatoes, scotch bonnet and onion until smooth. Simmer the mixture until it thickens.", duration: "About 15 minutes" },
      { instruction: "Make a garlic-ginger paste. Soften the sliced red onion in the oil over low heat.", duration: "10–15 minutes" },
      { instruction: "Add the garlic-ginger paste and dry seasonings; cook briefly while stirring.", duration: "5 minutes" },
      { instruction: "Stir in tomato purée and the pepper base; cook gently.", duration: "5 minutes" },
      { instruction: "Add stock and bay leaves; cook gently before adding the rice.", duration: "5–10 minutes" },
      { instruction: "Add the washed rice, cover and steam over low heat.", duration: "10–15 minutes" },
      { instruction: "Stir in the butter, cover and continue cooking.", duration: "10 minutes" },
      { instruction: "Remove from the heat and leave covered to rest.", duration: "10 minutes" }
    ]
  },
  {
    id: "efo-riro-unesco-ref-v1",
    name: "Efo Riro — South-West reference",
    aliases: ["efo riro", "efo", "yoruba vegetable soup"],
    variantNote: "A South-West household version recorded by the Flavours and Voices culinary heritage archive. Greens, pepper and protein types vary by household.",
    reviewStatus: "source_checked",
    baseBatch: { amount: 800, unit: "g", ingredient: "spinach or efo tete" },
    source: { kind: "published_recipe", title: "Efo Riro", publisher: "UNESCO REF Media Centre — Flavours and Voices", author: "", url: "https://unescoref.org/flavour-and-voices/recipes/efo-riro/", checkedAt: "2026-12-17", commercialUse: "not_cleared", derivativeUse: "not_cleared" },
    ingredients: [
      { name: "Spinach or efo tete", amount: "800", unit: "g", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Red bell peppers (tatashe)", amount: "4", unit: "pieces", category: "Vegetable & aromatic", scalingPolicy: "manual" },
      { name: "Scotch bonnets", amount: "2", unit: "pieces", category: "Vegetable & aromatic", scalingPolicy: "manual" },
      { name: "Onion", amount: "1", unit: "piece", category: "Vegetable & aromatic", scalingPolicy: "manual" },
      { name: "Palm oil", amount: "150", unit: "ml", category: "Cooking fat", scalingPolicy: "manual" },
      { name: "Iru (locust beans)", amount: "2", unit: "tbsp", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Assorted meat", amount: "500", unit: "g", category: "Protein", scalingPolicy: "linear" },
      { name: "Smoked fish", amount: "1", unit: "piece", category: "Protein", scalingPolicy: "manual" },
      { name: "Ground crayfish", amount: "2", unit: "tbsp", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Seasoning cubes", amount: "to taste", unit: "", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Salt", amount: "to taste", unit: "", category: "Seasoning & flavour", scalingPolicy: "manual" }
    ],
    steps: [
      { instruction: "Heat the palm oil gently until clear, then fry the sliced onion.", duration: "2 minutes" },
      { instruction: "Add iru, then stir in the blended peppers and cook until the oil rises to the surface.", duration: "1 minute for iru; 20–25 minutes for pepper base" },
      { instruction: "Add the boiled meat, stock, smoked fish and crayfish; season and simmer.", duration: "10 minutes" },
      { instruction: "Fold in the prepared leafy vegetables and cook briefly without overcooking.", duration: "3–5 minutes" }
    ]
  },
  {
    id: "egusi-soup-unesco-ref-v1",
    name: "Egusi Soup — Nigerian household reference",
    aliases: ["egusi soup", "egusi", "ofe egusi", "miyan agushi"],
    variantNote: "A widely practised household version recorded by the Flavours and Voices culinary heritage archive. Regional greens, proteins and cooking styles vary.",
    reviewStatus: "source_checked",
    baseBatch: { amount: 2, unit: "cup", ingredient: "ground egusi" },
    source: { kind: "published_recipe", title: "Egusi Soup", publisher: "UNESCO REF Media Centre — Flavours and Voices", author: "", url: "https://unescoref.org/flavour-and-voices/recipes/egusi/", checkedAt: "2026-12-17", commercialUse: "not_cleared", derivativeUse: "not_cleared" },
    ingredients: [
      { name: "Ground egusi", amount: "2", unit: "cups", category: "Legume & nut", scalingPolicy: "linear" },
      { name: "Palm oil", amount: "150", unit: "ml", category: "Cooking fat", scalingPolicy: "manual" },
      { name: "Assorted meat, stockfish and dried fish", amount: "1", unit: "kg", category: "Protein", scalingPolicy: "linear" },
      { name: "Ugu or spinach", amount: "2", unit: "cups", category: "Vegetable & aromatic", scalingPolicy: "linear" },
      { name: "Ground crayfish", amount: "2", unit: "tbsp", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Iru or ogiri (optional)", amount: "1", unit: "tsp", category: "Seasoning & flavour", scalingPolicy: "manual" },
      { name: "Pepper and seasoning", amount: "to taste", unit: "", category: "Seasoning & flavour", scalingPolicy: "manual" }
    ],
    steps: [
      { instruction: "Cook the meat and fish with seasoning; retain some stock for the soup.", duration: "" },
      { instruction: "Heat the palm oil and fry the ground egusi, or add it as a paste in lumps according to the texture you prefer.", duration: "" },
      { instruction: "Add stock, pepper and crayfish; simmer.", duration: "15 minutes" },
      { instruction: "Add the leafy greens and cook briefly.", duration: "" }
    ]
  }
];
