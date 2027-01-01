import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseCsvRecords } from "../../src/lib/ahuva/cnf-csv-import.mjs";

const [archiveRoot, outputPath, archiveSha256 = "not-provided"] = process.argv.slice(2);
if (!archiveRoot || !outputPath) {
  throw new Error("usage: node discover-cnf-launch-foods.mjs <extracted-archive-dir> <output-json> [archive-sha256]");
}

async function findFile(root, wanted) {
  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      const found = await findFile(full, wanted);
      if (found) return found;
    } else {
      const normalized = entry.name.toLowerCase().replace(/[^a-z]/g, "");
      if (normalized === wanted) return full;
    }
  }
  return null;
}

async function readTable(root, filenameKey, requiredHeaders) {
  const file = await findFile(root, filenameKey);
  if (!file) throw new Error("cnf_archive_file_missing:" + filenameKey);
  const csv = await readFile(file, "utf8");
  return {
    file: path.relative(root, file),
    rows: parseCsvRecords(csv, requiredHeaders),
  };
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const searchTerms = [
  { key: "rice", terms: ["rice"] },
  { key: "beans", terms: ["bean", "beans", "cowpea", "black-eyed pea", "black eye pea", "yardlong"] },
  { key: "chicken", terms: ["chicken"] },
  { key: "tomato", terms: ["tomato", "tomatoes"] },
  { key: "onion", terms: ["onion"] },
  { key: "garlic", terms: ["garlic"] },
  { key: "cooking_oil", terms: ["vegetable oil", "palm oil", "sunflower oil", "canola oil", "soybean oil", "olive oil"] },
  { key: "salt", terms: ["salt"] },
  { key: "pepper", terms: ["pepper"] },
  { key: "leafy_greens", terms: ["spinach", "kale", "collard", "amaranth", "chard"] },
  { key: "potato", terms: ["potato", "yam", "sweet potato"] },
  { key: "eggs", terms: ["egg"] },
  { key: "fish", terms: ["fish", "salmon", "tilapia", "trout", "cod", "mackerel", "sardine"] },
  { key: "beef", terms: ["beef"] },
  { key: "tofu", terms: ["tofu"] },
  { key: "oats", terms: ["oats", "oatmeal"] },
  { key: "corn", terms: ["corn", "maize"] },
  { key: "plantain", terms: ["plantain"] },
  { key: "fruit", terms: ["banana", "orange", "apple", "avocado", "mango", "pineapple"] },
  { key: "vegetables", terms: ["spinach", "kale", "carrot", "cabbage", "broccoli", "okra", "eggplant", "pumpkin"] },
  { key: "dairy", terms: ["milk", "yogurt", "yogourt"] },
  { key: "nuts_seeds", terms: ["peanut", "almond", "walnut", "seed"] },
  { key: "legumes", terms: ["lentil", "chickpea", "black-eyed pea", "cowpea"] },
  { key: "roots_tubers", terms: ["cassava", "yam", "sweet potato", "potato"] },
];

const food = await readTable(archiveRoot, "foodnamecsv", [
  "Food_Code", "Food_Description_EN", "Food_Source_Code", "CNF_Food_Group_Code",
]);
const foodSources = await readTable(archiveRoot, "foodsourcecsv", [
  "Food_Source_Code", "Food_Source_Description_EN",
]);
const nutrientSources = await readTable(archiveRoot, "nutrientsourcecsv", [
  "Nutrient_Source_Code", "Nutrient_Source_Description_EN",
]);
const nutrientNames = await readTable(archiveRoot, "nutrientnamecsv", [
  "Nutrient_Code", "Nutrient_Unit", "Nutrient_Name_EN",
]);
const nutrientAmounts = await readTable(archiveRoot, "nutrientamountcsv", [
  "Food_Code", "Nutrient_Code", "Nutrient_Amount", "Nutrient_Source_Code",
]);
const measures = await readTable(archiveRoot, "measureweightconversioncsv", [
  "Food_Code", "Measure_Type_Code", "Measure_Code", "Measure_Weight_Conversion",
]);
const measureNames = await readTable(archiveRoot, "measurenamecsv", ["Measure_Code"]);
const measureTypes = await readTable(archiveRoot, "measuretypecsv", [
  "Measure_Type_Code", "Measure_Type_Description_EN",
]);

const sourceByCode = new Map(foodSources.rows.map((row) => [row.Food_Source_Code, row.Food_Source_Description_EN]));
const foodCandidates = {};
for (const group of searchTerms) {
  const matches = food.rows.filter((row) => {
    const haystack = normalize([
      row.Food_Description_EN,
      row.Alternate_Description_EN,
      row.Comment_EN,
    ].join(" "));
    return group.terms.some((term) => haystack.includes(normalize(term)));
  });
  const priority = (row) => {
    const name = normalize(row.Food_Description_EN);
    const starts = {
      rice: ["rice ", "grains rice"],
      beans: ["beans kidney", "beans black", "beans black eyed peas", "peas cowpeas", "beans yardlong", "beans pinto", "beans navy", "beans great northern"],
      chicken: ["chicken broiler breast", "chicken broiler thigh", "chicken broiler drumstick", "chicken broiler leg", "chicken broiler meat"],
      tomato: ["tomatoes", "tomato "],
      onion: ["onions", "onion "],
      cooking_oil: ["oil ", "vegetable oil", "palm oil", "canola oil", "sunflower oil"],
      salt: ["salt table", "salt "],
      pepper: ["pepper sweet", "pepper hot", "pepper black"],
      leafy_greens: ["spinach", "amaranth leaves", "kale", "collards", "chard"],
      potato: ["potato "],
    }[group.key] ?? [];
    const index = starts.findIndex((prefix) => name.startsWith(prefix));
    return index === -1 ? starts.length : index;
  };
  foodCandidates[group.key] = {
    count: matches.length,
    candidates: matches
      .sort((a, b) => priority(a) - priority(b)
        || a.Food_Description_EN.localeCompare(b.Food_Description_EN)
        || a.Food_Code.localeCompare(b.Food_Code))
      .map((row) => ({
        foodCode: row.Food_Code,
        description: row.Food_Description_EN,
        alternateDescription: row.Alternate_Description_EN || null,
        comment: row.Comment_EN || null,
        scientificName: row.Scientific_Name || row.ScientificName || null,
        foodSourceCode: row.Food_Source_Code,
        foodSource: sourceByCode.get(row.Food_Source_Code) ?? null,
        foodGroupCode: row.CNF_Food_Group_Code,
      })),
  };
}

const nutrientUnits = [...new Map(nutrientNames.rows.map((row) => [
  row.Nutrient_Unit,
  row.Nutrient_Unit,
])).values()].sort();
const report = {
  generatedAt: new Date().toISOString(),
  dataset: "Canadian Nutrient File 2026",
  publisher: "Health Canada",
  archiveSha256,
  files: {
    foodName: { path: food.file, rows: food.rows.length },
    foodSource: { path: foodSources.file, rows: foodSources.rows.length },
    nutrientSource: { path: nutrientSources.file, rows: nutrientSources.rows.length },
    nutrientName: { path: nutrientNames.file, rows: nutrientNames.rows.length },
    nutrientAmount: { path: nutrientAmounts.file, rows: nutrientAmounts.rows.length },
    measureWeightConversion: { path: measures.file, rows: measures.rows.length },
    measureName: {
      path: measureNames.file,
      rows: measureNames.rows.length,
      headers: Object.keys(measureNames.rows[0] ?? {}),
      sample: measureNames.rows.slice(0, 12),
    },
    measureType: { path: measureTypes.file, rows: measureTypes.rows.length },
  },
  nutrientSourceDescriptions: nutrientSources.rows.map((row) => ({
    code: row.Nutrient_Source_Code,
    description: row.Nutrient_Source_Description_EN,
  })),
  nutrientUnits,
  measureTypes: measureTypes.rows.map((row) => ({
    code: row.Measure_Type_Code,
    description: row.Measure_Type_Description_EN,
  })),
  foodCandidates,
  safeguards: [
    "Candidate matches are discovery results, not approved canonical mappings.",
    "No food identity or preparation state is inferred.",
    "CNF nutrient values must be preserved exactly; missing values are not zero.",
    "CNF values are reference values per 100 g edible portion and are not product labels or an individual meal calculation.",
  ],
};

await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
const summary = Object.entries(foodCandidates)
  .map(([key, value]) => key + "=" + value.count)
  .join(", ");
process.stdout.write("CNF archive inspected. Foods=" + food.rows.length + "; candidates: " + summary + "\n");
