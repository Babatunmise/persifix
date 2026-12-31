import assert from "node:assert/strict";
import test from "node:test";
import { parseCsvRecords, prepareCnf2026CsvImport, prepareCnf2026Import } from "./cnf-csv-import.mjs";
import { adaptCnfNutrientAmount, mapCnfNutrientSource } from "./food-composition-adapter.mjs";

const sourceManifest = {
  id: "health-canada-cnf",
  name: "Canadian Nutrient File",
  version: "2026",
  license: "Health Canada CNF 2026 copyright guidelines",
  attribution: "Canadian Nutrient File, Health Canada, 2026.",
  commercialUseApproved: true,
};

const foodRows = [{
  Food_Code: "1001",
  Food_Description_EN: "Rice, white, long-grain, cooked",
  Food_Source_Code: "1",
}];
const nutrientRows = [{
  Food_Code: "1001",
  Nutrient_Code: "203",
  Nutrient_Amount: "2.69",
  STD_Error: "0.12",
  Observations: "4",
  Nutrient_Source_Code: "1",
  Nutrient_Last_Updated_Date: "2026-05-08",
}, {
  Food_Code: "1001",
  Nutrient_Code: "307",
  Nutrient_Amount: "1",
  STD_Error: "",
  Observations: "",
  Nutrient_Source_Code: "1",
  Nutrient_Last_Updated_Date: "2026-05-08",
}];
const nutrientNameRows = [
  { Nutrient_Code: "203", Nutrient_Unit: "g", Nutrient_Name_EN: "Protein" },
  { Nutrient_Code: "307", Nutrient_Unit: "mg", Nutrient_Name_EN: "Sodium" },
];
const nutrientSourceRows = [{
  Nutrient_Source_Code: "1",
  Nutrient_Source_Description_EN: "Nutrient analyzed in a Canadian government lab",
}];
const foodSourceRows = [{
  Food_Source_Code: "1",
  Food_Source_Description_EN: "Canadian food source",
}];

test("parses quoted commas, escaped quotes, UTF-8 BOM and CRLF CSV", () => {
  const rows = parseCsvRecords(
    '\ufeffCode,Description,Note\r\n1,"Rice, long grain","said ""hello"""\r\n',
    ["Code", "Description"],
  );
  assert.deepEqual(rows, [{
    Code: "1",
    Description: "Rice, long grain",
    Note: 'said "hello"',
  }]);
});

test("rejects malformed CSV rather than shifting columns silently", () => {
  assert.throws(
    () => parseCsvRecords("Code,Name\n1,Food,Extra\n"),
    /csv_column_count_mismatch/,
  );
  assert.throws(
    () => parseCsvRecords('Code,Name\n1,"unfinished\n'),
    /csv_unclosed_quoted_field/,
  );
  assert.throws(
    () => parseCsvRecords("Code,Name\n1,Food\n", ["Code", "Food_Code"]),
    /csv_required_headers_missing/,
  );
});

test("prepares only explicitly verified CNF food mappings and preserves original values", () => {
  const result = prepareCnf2026Import({
    foodRows,
    nutrientRows,
    nutrientNameRows,
    nutrientSourceRows,
    foodSourceRows,
    verifiedMappings: {
      "1001": {
        canonicalName: "White rice",
        preparationState: "cooked",
        verified: true,
      },
    },
    sourceManifest,
  });

  assert.equal(result.records.length, 1);
  assert.equal(result.records[0].foodName, "White rice");
  assert.equal(result.records[0].sourceFoodId, "1001");
  assert.equal(result.records[0].sourceFoodName, "Rice, white, long-grain, cooked");
  assert.equal(result.records[0].sourceFoodSourceDescription, "Canadian food source");
  assert.equal(result.records[0].preparationState, "cooked");
  assert.deepEqual(
    result.records[0].nutrients.map(({ nutrientId, value, unit, basis }) => ({
      nutrientId, value, unit, basis,
    })),
    [
      { nutrientId: "203", value: 2.69, unit: "g", basis: "per_100g_edible" },
      { nutrientId: "307", value: 1, unit: "mg", basis: "per_100g_edible" },
    ],
  );
});

test("does not infer canonical identity or preparation state", () => {
  const result = prepareCnf2026Import({
    foodRows,
    nutrientRows,
    nutrientNameRows,
    nutrientSourceRows,
    verifiedMappings: {},
    sourceManifest,
  });
  assert.equal(result.records.length, 0);
  assert.deepEqual(result.rejected, []);
});

test("rejects unverified mappings and keeps unknown nutrient sources out", () => {
  const invalidSourceRows = [{
    Nutrient_Source_Code: "1",
    Nutrient_Source_Description_EN: "Unrecognised source description",
  }];
  const result = prepareCnf2026Import({
    foodRows,
    nutrientRows,
    nutrientNameRows,
    nutrientSourceRows: invalidSourceRows,
    foodSourceRows,
    verifiedMappings: {
      "1001": {
        canonicalName: "White rice",
        preparationState: "cooked",
        verified: true,
      },
    },
    sourceManifest,
  });
  assert.equal(result.records.length, 0);
  assert.ok(result.rejected.some((item) => item.reason === "cnf_nutrient_source_type_unknown"));
});

test("blocks the import when commercial-use approval is absent", () => {
  const result = prepareCnf2026Import({
    foodRows,
    nutrientRows,
    nutrientNameRows,
    nutrientSourceRows,
    verifiedMappings: {
      "1001": {
        canonicalName: "White rice",
        preparationState: "cooked",
        verified: true,
      },
    },
    sourceManifest: { ...sourceManifest, commercialUseApproved: false },
  });
  assert.equal(result.records.length, 0);
  assert.equal(result.rejected[0].reason, "source_manifest_not_approved");
});

test("imports the official five-file CNF relational CSV shape", () => {
  const result = prepareCnf2026CsvImport({
    foodNameCsv: "Food_Code,Food_Description_EN,Food_Source_Code\n1001,Rice white,1\n",
    nutrientAmountCsv: [
      "Food_Code,Nutrient_Code,Nutrient_Amount,STD_Error,Observations,Nutrient_Source_Code,Nutrient_Last_Updated_Date",
      "1001,203,2.69,0.12,4,1,2026-05-08",
      "",
    ].join("\n"),
    nutrientNameCsv: "Nutrient_Code,Nutrient_Unit,Nutrient_Name_EN\n203,g,Protein\n",
    nutrientSourceCsv: "Nutrient_Source_Code,Nutrient_Source_Description_EN\n1,Nutrient analyzed in a Canadian government lab\n",
    foodSourceCsv: "Food_Source_Code,Food_Source_Description_EN\n1,Canadian food source\n",
    verifiedMappings: {
      "1001": {
        canonicalName: "White rice",
        preparationState: "cooked",
        verified: true,
      },
    },
    sourceManifest,
  });
  assert.equal(result.records.length, 1);
  assert.equal(result.records[0].nutrients[0].value, 2.69);
});

test("requires the official CNF relational join columns", () => {
  assert.throws(() => prepareCnf2026CsvImport({
    foodNameCsv: "Food_Code,Food_Description_EN\n1001,Rice\n",
    nutrientAmountCsv: "Food_Code,Nutrient_Code,Nutrient_Amount,STD_Error,Observations,Nutrient_Source_Code,Nutrient_Last_Updated_Date\n",
    nutrientNameCsv: "Nutrient_Code,Nutrient_Unit,Nutrient_Name_EN\n",
    nutrientSourceCsv: "Nutrient_Source_Code,Nutrient_Source_Description_EN\n",
    foodSourceCsv: "Food_Source_Code,Food_Source_Description_EN\n",
    verifiedMappings: {},
    sourceManifest,
  }), /csv_required_headers_missing/);
});

test("accepts the official CNF 2026 unit labels and preserves source labels and values", () => {
  const result = adaptCnfNutrientAmount({
    Nutrient_Code: "203",
    Nutrient_Amount: "29.810000000",
    STD_Error: "0.120000000",
    Observations: "4",
    Nutrient_Source_Code: "3",
    Nutrient_Unit: "Gram",
    Nutrient_Source_Description_EN: "Nutrient analyzed in a Canadian government lab",
    Nutrient_Last_Updated_Date: "2026-05-08",
  });
  assert.equal(result.status, "adapted");
  assert.equal(result.nutrient.value, 29.81);
  assert.equal(result.nutrient.unit, "g");
  assert.equal(result.nutrient.sourceUnit, "Gram");
  assert.equal(result.nutrient.confidenceClass, "unrated");
  assert.equal(result.nutrient.standardError, 0.12);
});

test("recognises every nutrient-source description in the official CNF 2026 file", () => {
  const descriptions = [
    "No change from USDA",
    "Nutrient levels changed to meet the canadian regulations",
    "Nutrient calculated from data other than USDA",
    "Nutrient analyzed in a Canadian government lab",
    "Nutrient calculated from USDA data",
    "Nutrient imputed from a similar USDA food",
    "Nutrient from canadian industry. Documentation incomplete.",
    "Nutrient analyzed in Canadian product (non-government lab). Documentation complete.",
    "Nutrient value of food created for the Nutrition Canada Survey",
    "Nutrient from the label declaration",
    "Nutrient derived from scientific literature",
    "Nutrient value is an assumed zero",
    "Provisional data",
    "Nutrient value imputed from data other than USDA",
    "Calculated field",
    "Calculated from analytical Canadian data",
    "Calculated from literature for surveys only",
    "Calculated using a recipe",
    "International database",
    "Danish Food Composition Databank (revision 5.0)   Danish Institute for Food and Veterinary Research (revision 5)",
    "Fineli.  Finnish food composition database.  National Public Health Institute.",
  ];
  assert.equal(descriptions.length, 21);
  for (const description of descriptions) {
    assert.ok(mapCnfNutrientSource(description), "unmapped CNF source: " + description);
  }
});
