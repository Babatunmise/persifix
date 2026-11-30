export function normalizeIngredientText(value) {
  return value.toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

export function extractStructuredConfirmedIngredients(details) {
  const lines = details.replace(/\\n/g, "\n").split(/\r?\n/);
  const inventoryLine = lines.find((line) =>
    /^Ingredients the user confirms having:/i.test(line.trim()),
  );
  if (!inventoryLine) return null;
  const ingredients = inventoryLine
    .trim()
    .replace(/^Ingredients the user confirms having:\s*/i, "")
    .replace(/^I have\s+/i, "")
    .trim();
  return ingredients || null;
}

export function extractStructuredConfirmedResources(details) {
  if (typeof details !== "string") return "";
  const lines = details.replace(/\\n/g, "\n").split(/\r?\n/);
  const prefixes = [
    /^Confirmed main ingredients:/i,
    /^Separately confirmed seasonings, sauces, herbs and spices(?: \(if any\))?:/i,
    /^Cooking equipment confirmed available:/i,
  ];
  return lines
    .map((line) => line.trim())
    .filter((line) => prefixes.some((prefix) => prefix.test(line)))
    .map((line) => line.replace(/^[^:]+:\s*/, ""))
    .filter((line) => line && !/^(?:none entered separately|not specified)/i.test(line))
    .join("; ");
}

export function extractConfirmedIngredientText(intent, details, conversation) {
  if (intent === "ingredients") return details;
  const confirmations = conversation
    .filter((turn, index) => turn.role === "user" && index > 0)
    .map((turn) => turn.content)
    .flatMap((content) => {
      const matches = [];
      const pattern = /\b(?:i have|we have|i've got|we've got|i got|we got|available ingredients(?: are)?|ingredients i have(?: are)?|ingredients available(?: are)?)\s*[:\-]?\s*([^.!?\n]+)/gi;
      for (const match of content.matchAll(pattern)) matches.push(match[1].trim());
      return matches;
    });
  return confirmations.join(", ");
}

export function isIngredientConfirmed(ingredient, confirmedText, allUserText = "") {
  const normalizedIngredient = normalizeIngredientText(ingredient);
  if (!normalizedIngredient) return false;
  const normalizedConfirmed = " " + normalizeIngredientText(confirmedText) + " ";
  const normalizedAll = " " + normalizeIngredientText(allUserText) + " ";
  const variants = [...new Set([
    normalizedIngredient,
    normalizedIngredient + "s",
    normalizedIngredient.endsWith("o") ? normalizedIngredient + "es" : "",
    normalizedIngredient.endsWith("y") ? normalizedIngredient.slice(0, -1) + "ies" : "",
  ].filter(Boolean))];
  const negativeMarkers = variants.flatMap((name) => [
    " no " + name + " ", " not " + name + " ", " without " + name + " ",
    " out of " + name + " ", " ran out of " + name + " ",
    " do not have " + name + " ", " don t have " + name + " ",
    " doesn t have " + name + " ", " don t got " + name + " ",
  ]);
  if (negativeMarkers.some((marker) => normalizedAll.includes(marker))) return false;
  return variants.some((name) => normalizedConfirmed.includes(" " + name + " "));
}
