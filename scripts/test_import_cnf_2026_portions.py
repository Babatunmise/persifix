import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("import_cnf_2026_portions.py")
SPEC = importlib.util.spec_from_file_location("cnf_portion_import", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(MODULE)


class CnfPortionImportTests(unittest.TestCase):
    def test_parses_metric_measure_labels_and_descriptors(self):
        parsed = MODULE.parse_measure_label("1 cup, cooked")
        self.assertEqual(parsed["quantity"], 1)
        self.assertEqual(parsed["unitCode"], "cup_metric")

    def test_parses_fractional_and_count_measures(self):
        self.assertEqual(MODULE.parse_measure_label("1/2 tbsp")["quantity"], 0.5)
        self.assertEqual(MODULE.parse_measure_label("2 slices")["unitCode"], "piece")
        self.assertEqual(MODULE.parse_measure_label("1 medium")["unitCode"], "each")

    def test_explicit_us_units_remain_distinct(self):
        self.assertEqual(MODULE.parse_measure_label("1 US cup")["unitCode"], "cup_us")

    def test_unsupported_measures_are_excluded(self):
        self.assertIsNone(MODULE.parse_measure_label("1 handful"))

    def test_adapts_only_user_defined_positive_weight_measures(self):
        row = {
            "Food_Code": "4497",
            "Measure_Code": "100",
            "Measure_Weight_Conversion": "185",
            "Measure_Weight_Conversion_Last_Updated_Date": "2026-05-08",
        }
        adapted, reason = MODULE.adapt_measure(row, "User-defined", "1 cup, cooked", {"4497"})
        self.assertIsNone(reason)
        self.assertEqual(adapted["sourceRecordId"], "4497:100")
        self.assertEqual(adapted["unitCode"], "cup_metric")
        self.assertEqual(adapted["confidenceClass"], "moderate")

    def test_rejects_non_user_defined_or_unknown_foods(self):
        row = {
            "Food_Code": "4497",
            "Measure_Code": "100",
            "Measure_Weight_Conversion": "185",
        }
        _, reason = MODULE.adapt_measure(row, "Household", "1 cup", {"4497"})
        self.assertEqual(reason, "non_user_defined_measure")
        _, reason = MODULE.adapt_measure(row, "User-defined", "1 cup", {"1234"})
        self.assertEqual(reason, "food_code_missing_or_unknown")


if __name__ == "__main__":
    unittest.main()
