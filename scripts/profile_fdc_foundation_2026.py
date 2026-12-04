#!/usr/bin/env python3
"""Read-only profile of USDA FoodData Central Foundation Foods, April 2026."""
from __future__ import annotations

import csv
import hashlib
import io
import json
import urllib.request
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

URL = "https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_foundation_food_csv_2026-04-30.zip"
OUTPUT = Path("/tmp/fdc-foundation-2026-profile.json")
NUTRIENTS = {
    "sodium": "307",
    "potassium": "306",
    "total_fat": "204",
    "saturated_fat": "606",
    "dietary_fibre": "291",
    "energy_kcal": "208",
    "energy_kj": "268",
    "protein": "203",
}


def download() -> tuple[bytes, str]:
    req = urllib.request.Request(URL, headers={"User-Agent": "Sanctos-FDC-Foundation-Profile/1.0"})
    with urllib.request.urlopen(req, timeout=180) as response:
        data = response.read()
    return data, hashlib.sha256(data).hexdigest()


def find_csv(zf: zipfile.ZipFile, required: set[str]) -> str:
    for path in zf.namelist():
        if not path.lower().endswith(".csv"):
            continue
        with zf.open(path) as raw:
            text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
            header = {cell.strip().lower() for cell in next(csv.reader(text), [])}
        if {x.lower() for x in required}.issubset(header):
            return path
    raise RuntimeError(f"CSV table not found: {required}")


def read_rows(zf: zipfile.ZipFile, path: str) -> list[dict[str, str]]:
    with zf.open(path) as raw:
        text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
        return list(csv.DictReader(text))


def main() -> None:
    started = datetime.now(timezone.utc).isoformat()
    archive, sha = download()
    with zipfile.ZipFile(io.BytesIO(archive)) as zf:
        files = {
            "food": find_csv(zf, {"fdc_id", "description", "data_type"}),
            "nutrient": find_csv(zf, {"id", "name", "unit_name", "nutrient_nbr"}),
            "food_nutrient": find_csv(zf, {"fdc_id", "nutrient_id", "amount"}),
        }
        foods = read_rows(zf, files["food"])
        nutrients = read_rows(zf, files["nutrient"])
        nutrient_id_to_key = {
            row["id"].strip(): key
            for row in nutrients
            for key, number in NUTRIENTS.items()
            if row.get("nutrient_nbr", "").strip() == number
        }
        food_ids = {row.get("fdc_id", "").strip() for row in foods if row.get("fdc_id", "").strip()}
        data_type_by_food_id = {row.get("fdc_id", "").strip(): row.get("data_type", "").strip() or "not_recorded" for row in foods if row.get("fdc_id", "").strip()}
        data_type_counts = Counter(data_type_by_food_id.values())
        unique_descriptions = {row.get("description", "").strip() for row in foods if row.get("description", "").strip()}
        covered: dict[str, set[str]] = defaultdict(set)
        row_counts: Counter[str] = Counter()
        data_points: dict[str, Counter[str]] = {key: Counter() for key in NUTRIENTS}
        derivations: dict[str, Counter[str]] = {key: Counter() for key in NUTRIENTS}
        covered_by_type: dict[str, dict[str, set[str]]] = {key: defaultdict(set) for key in NUTRIENTS}
        with zf.open(files["food_nutrient"]) as raw:
            text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
            for row in csv.DictReader(text):
                key = nutrient_id_to_key.get(row.get("nutrient_id", "").strip())
                food_id = row.get("fdc_id", "").strip()
                amount = row.get("amount", "").strip()
                if key and food_id and amount:
                    covered[key].add(food_id)
                    covered_by_type[key][data_type_by_food_id.get(food_id, "not_recorded")].add(food_id)
                    row_counts[key] += 1
                    points = row.get("data_points", "").strip() or "not_recorded"
                    data_points[key][points] += 1
                    derivation = row.get("derivation_id", "").strip() or "not_recorded"
                    derivations[key][derivation] += 1

        coverage = {}
        for key in NUTRIENTS:
            count = len(covered[key])
            coverage[key] = {
                "foods_with_value": count,
                "foods_without_value_or_record": max(0, len(food_ids) - count),
                "coverage_percent": round(count / len(food_ids) * 100, 2) if food_ids else 0,
                "nutrient_rows_with_value": row_counts[key],
                "data_points_distribution": dict(data_points[key]),
                "derivation_id_distribution": dict(derivations[key]),
                "coverage_by_data_type": {
                    data_type: {
                        "food_records": data_type_counts.get(data_type, 0),
                        "foods_with_value": len(type_food_ids),
                        "coverage_percent": round(len(type_food_ids) / data_type_counts[data_type] * 100, 2) if data_type_counts.get(data_type) else 0,
                    }
                    for data_type, type_food_ids in covered_by_type[key].items()
                },
            }

        report = {
            "dataset": "USDA FoodData Central Foundation Foods April 2026",
            "publisher": "USDA Agricultural Research Service",
            "download_url": URL,
            "sha256": sha,
            "archive_bytes": len(archive),
            "profiled_at_utc": datetime.now(timezone.utc).isoformat(),
            "profile_started_at_utc": started,
            "csv_tables": files,
            "food_records": len(food_ids),
            "unique_food_descriptions": len(unique_descriptions),
            "data_type_distribution": dict(data_type_counts),
            "nutrient_definitions": len(nutrients),
            "nutrient_amount_rows": sum(row_counts.values()),
            "required_nutrient_coverage": coverage,
            "warnings": [
                "Foundation Foods is an analytical data type but this profile does not establish clinical validation.",
                "Coverage is measured by unique FDC food records with a non-empty nutrient amount.",
                "Do not treat Foundation Foods as globally exhaustive.",
                "Do not merge records without food identity, preparation-state and source-provenance review.",
            ],
        }
    OUTPUT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    print(f"FDC_FOUNDATION_PROFILE_OUTPUT={OUTPUT}")


if __name__ == "__main__":
    main()
