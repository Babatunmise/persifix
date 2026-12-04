#!/usr/bin/env python3
"""Read-only lineage and nutrient-coverage comparison: CNF 2026 ↔ USDA SR Legacy."""
from __future__ import annotations

import csv
import hashlib
import io
import json
import re
import sys
import urllib.request
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

CNF_URL = (
    "https://open.canada.ca/data/dataset/"
    "1b6139bd-ed7e-4043-bc28-ff00e10f3109/resource/"
    "019f2a90-e3a9-489d-b6e1-f74f4ba1d006/download/"
    "cnf_fcen_all-files-data_2026.zip"
)
FDC_URL = "https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip"
OUTPUT = Path("/tmp/cnf-fdc-sr-legacy-lineage.json")

CNF_TAGS = {
    "sodium": ["NA"],
    "potassium": ["K"],
    "total_fat": ["FAT"],
    "saturated_fat": ["FASAT"],
    "dietary_fibre": ["FIBTG"],
    "energy_kcal": ["ENERC_KCAL"],
    "protein": ["PROCNT"],
}
FDC_NUTRIENT_NUMBERS = {
    "sodium": "307",
    "potassium": "306",
    "total_fat": "204",
    "saturated_fat": "606",
    "dietary_fibre": "291",
    "energy_kcal": "208",
    "protein": "203",
}
CNF_BLOCKED_SOURCE_DESCRIPTIONS = {
    "nutrient value is an assumed zero",
    "provisional data",
    "nutrient from canadian industry. documentation incomplete.",
    "nutrient value of food created for the nutrition canada survey",
    "calculated from literature for surveys only",
}


def download(url: str) -> tuple[bytes, str]:
    req = urllib.request.Request(url, headers={"User-Agent": "Sanctos-FoodData-Lineage-Profile/1.0"})
    with urllib.request.urlopen(req, timeout=180) as response:
        data = response.read()
    return data, hashlib.sha256(data).hexdigest()


def norm(value: object) -> str:
    return str(value or "").strip()


def ndb_code(value: object) -> str:
    raw = norm(value)
    if re.fullmatch(r"\d+\.0+", raw):
        raw = raw.split(".", 1)[0]
    if not raw.isdigit():
        return ""
    return raw.zfill(5)


def read_rows_lower(zf: zipfile.ZipFile, path: str) -> list[dict[str, str]]:
    with zf.open(path) as raw:
        text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
        return [{key.lower(): value for key, value in row.items()} for row in csv.DictReader(text)]


def read_rows(zf: zipfile.ZipFile, path: str) -> list[dict[str, str]]:
    with zf.open(path) as raw:
        text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
        return list(csv.DictReader(text))


def find_csv(zf: zipfile.ZipFile, required: set[str], any_of: set[str] | None = None) -> str:
    for path in zf.namelist():
        if not path.lower().endswith(".csv"):
            continue
        with zf.open(path) as raw:
            text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
            header = {cell.strip().lower() for cell in next(csv.reader(text), [])}
        if {x.lower() for x in required}.issubset(header) and (
            any_of is None or any(x.lower() in header for x in any_of)
        ):
            return path
    raise RuntimeError(f"CSV not found for required fields: {required}, any_of={any_of}")


def find_cnf_tables(zf: zipfile.ZipFile) -> dict[str, str]:
    return {
        "food_name": find_csv(zf, {"Food_Code", "Food_Description_EN"}),
        "nutrient_amount": find_csv(zf, {"Food_Code", "Nutrient_Code", "Nutrient_Amount", "Nutrient_Source_Code"}),
        "nutrient_name": find_csv(zf, {"Nutrient_Code", "Nutrient_Unit", "Nutrient_Name_EN", "Tagname"}),
        "nutrient_source": find_csv(zf, {"Nutrient_Source_Code", "Nutrient_Source_Description_EN"}),
    }


def main() -> int:
    started = datetime.now(timezone.utc).isoformat()
    cnf_bytes, cnf_sha = download(CNF_URL)
    fdc_bytes, fdc_sha = download(FDC_URL)

    with zipfile.ZipFile(io.BytesIO(cnf_bytes)) as cnf_zip, zipfile.ZipFile(io.BytesIO(fdc_bytes)) as fdc_zip:
        cnf_tables = find_cnf_tables(cnf_zip)
        cnf_foods = read_rows(cnf_zip, cnf_tables["food_name"])
        cnf_nutrients = read_rows(cnf_zip, cnf_tables["nutrient_name"])
        cnf_sources = read_rows(cnf_zip, cnf_tables["nutrient_source"])
        cnf_source_by_code = {
            norm(row.get("Nutrient_Source_Code")): norm(row.get("Nutrient_Source_Description_EN"))
            for row in cnf_sources
        }
        cnf_food_by_code = {
            norm(row.get("Food_Code")): row for row in cnf_foods if norm(row.get("Food_Code"))
        }
        cnf_ndb_by_food = {
            food_code: ndb_code(row.get("USDA_NDB_Code"))
            for food_code, row in cnf_food_by_code.items()
        }
        cnf_ndb_codes = {code for code in cnf_ndb_by_food.values() if code}
        cnf_tag_to_code = {}
        for row in cnf_nutrients:
            tag = norm(row.get("Tagname")).upper()
            for key, tags in CNF_TAGS.items():
                if tag in tags:
                    cnf_tag_to_code[key] = norm(row.get("Nutrient_Code"))

        cnf_values: dict[str, set[str]] = {key: set() for key in CNF_TAGS}
        cnf_blocked: dict[str, set[str]] = {key: set() for key in CNF_TAGS}
        with cnf_zip.open(cnf_tables["nutrient_amount"]) as raw:
            text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
            for row in csv.DictReader(text):
                food_code = norm(row.get("Food_Code"))
                amount = norm(row.get("Nutrient_Amount"))
                nutrient_code = norm(row.get("Nutrient_Code"))
                source_code = norm(row.get("Nutrient_Source_Code"))
                source_description = cnf_source_by_code.get(source_code, "").strip().lower()
                for nutrient, code in cnf_tag_to_code.items():
                    if nutrient_code == code and amount:
                        cnf_values[nutrient].add(food_code)
                        if source_description in CNF_BLOCKED_SOURCE_DESCRIPTIONS:
                            cnf_blocked[nutrient].add(food_code)

        fdc_files = {
            "sr_legacy_food": find_csv(fdc_zip, {"fdc_id", "ndb_number"}),
            "nutrient": find_csv(fdc_zip, {"id", "name", "unit_name", "nutrient_nbr"}),
            "food_nutrient": find_csv(fdc_zip, {"fdc_id", "nutrient_id", "amount"}),
        }
        sr_foods = read_rows_lower(fdc_zip, fdc_files["sr_legacy_food"])
        fdc_nutrients = read_rows_lower(fdc_zip, fdc_files["nutrient"])
        ndb_by_fdc = {
            norm(row.get("fdc_id")): ndb_code(row.get("ndb_number"))
            for row in sr_foods if ndb_code(row.get("ndb_number"))
        }
        fdc_id_by_ndb = {ndb: fdc_id for fdc_id, ndb in ndb_by_fdc.items()}
        fdc_nutrient_id_to_key = {
            norm(row.get("id")): key
            for row in fdc_nutrients
            for key, nutrient_number in FDC_NUTRIENT_NUMBERS.items()
            if norm(row.get("nutrient_nbr")) == nutrient_number
        }
        fdc_values_by_ndb: dict[str, set[str]] = defaultdict(set)
        fdc_row_counts: Counter[str] = Counter()
        with fdc_zip.open(fdc_files["food_nutrient"]) as raw:
            text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
            for row in csv.DictReader(text):
                fdc_id = norm(row.get("fdc_id"))
                nutrient_key = fdc_nutrient_id_to_key.get(norm(row.get("nutrient_id")))
                amount = norm(row.get("amount"))
                ndb = ndb_by_fdc.get(fdc_id, "")
                if nutrient_key and ndb and amount:
                    fdc_values_by_ndb[ndb].add(nutrient_key)
                    fdc_row_counts[nutrient_key] += 1

        matched_ndb_codes = cnf_ndb_codes & set(fdc_id_by_ndb)
        matched_foods = {
            food_code: ndb for food_code, ndb in cnf_ndb_by_food.items()
            if ndb and ndb in fdc_id_by_ndb
        }

        nutrient_comparison = {}
        for nutrient in CNF_TAGS:
            cnf_has = cnf_values[nutrient]
            cnf_needs_review = cnf_blocked[nutrient]
            missing_or_blocked = {
                food_code for food_code in cnf_food_by_code
                if food_code not in cnf_has or food_code in cnf_needs_review
            }
            matched_needing_review = [
                food_code for food_code in missing_or_blocked
                if cnf_ndb_by_food.get(food_code) in fdc_id_by_ndb
            ]
            fdc_can_supply = [
                food_code for food_code in matched_needing_review
                if nutrient in fdc_values_by_ndb.get(cnf_ndb_by_food.get(food_code, ""), set())
            ]
            nutrient_comparison[nutrient] = {
                "cnf_foods_with_any_value": len(cnf_has),
                "cnf_foods_with_blocked_value": len(cnf_needs_review),
                "cnf_foods_missing_or_blocked": len(missing_or_blocked),
                "cnf_missing_or_blocked_with_fdc_match": len(matched_needing_review),
                "cnf_missing_or_blocked_with_fdc_nutrient_value": len(fdc_can_supply),
                "fdc_sr_legacy_nutrient_rows_with_value": fdc_row_counts[nutrient],
            }

        report = {
            "profiled_at_utc": datetime.now(timezone.utc).isoformat(),
            "profile_started_at_utc": started,
            "sources": {
                "cnf_2026": {
                    "url": CNF_URL,
                    "sha256": cnf_sha,
                    "archive_bytes": len(cnf_bytes),
                    "food_records": len(cnf_food_by_code),
                    "foods_with_usda_ndb_code": len(cnf_ndb_codes),
                    "distinct_usda_ndb_codes": len(cnf_ndb_codes),
                    "sample_usda_ndb_codes": sorted(cnf_ndb_codes)[:10],
                    "matched_ndb_codes_in_sr_legacy": len(matched_ndb_codes),
                    "matched_cnf_food_records": len(matched_foods),
                    "tables": cnf_tables,
                },
                "usda_sr_legacy_2018": {
                    "url": FDC_URL,
                    "sha256": fdc_sha,
                    "archive_bytes": len(fdc_bytes),
                    "food_records_with_ndb_number": len(ndb_by_fdc),
                    "distinct_ndb_numbers": len(set(ndb_by_fdc.values())),
                    "sample_ndb_numbers": sorted(set(ndb_by_fdc.values()))[:10],
                    "tables": fdc_files,
                    "release_status": "final release April 2018; no longer updated",
                    "license": "CC0 1.0 Universal / public domain",
                },
            },
            "nutrient_comparison": nutrient_comparison,
            "warnings": [
                "A matching NDB number is a lineage candidate, not proof that all source versions or food states are identical.",
                "SR Legacy is the final April 2018 release and is not updated.",
                "This comparison does not automatically replace CNF values or approve nutrient calculations.",
                "Missing nutrient values are not treated as zero.",
            ],
        }

    OUTPUT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    print(f"FDC_LINEAGE_PROFILE_OUTPUT={OUTPUT}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print(f"CNF/FDC lineage profile failed: {error}", file=sys.stderr)
        raise
