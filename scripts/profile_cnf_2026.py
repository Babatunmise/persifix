#!/usr/bin/env python3
"""Download and profile Health Canada's public CNF 2026 snapshot.

This is a read-only source-quality assessment. It does not import data into
Sanctos, modify source values, write to Supabase, or commit the dataset.
"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import math
import re
import sys
import tempfile
import urllib.request
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

DATA_URL = (
    "https://open.canada.ca/data/dataset/"
    "1b6139bd-ed7e-4043-bc28-ff00e10f3109/resource/"
    "019f2a90-e3a9-489d-b6e1-f74f4ba1d006/download/"
    "cnf_fcen_all-files-data_2026.zip"
)
OUTPUT = Path("/tmp/cnf-2026-profile.json")

REQUIRED_TAGS = {
    "sodium": ["NA"],
    "potassium": ["K"],
    "total_fat": ["FAT"],
    "saturated_fat": ["FASAT"],
    "dietary_fibre": ["FIBTG"],
    "energy_kcal": ["ENERC_KCAL"],
    "protein": ["PROCNT"],
}

TABLE_SIGNATURES = {
    "food_name": {"Food_Code", "Food_Description_EN"},
    "nutrient_amount": {"Food_Code", "Nutrient_Code", "Nutrient_Amount", "Nutrient_Source_Code"},
    "nutrient_name": {"Nutrient_Code", "Nutrient_Unit", "Nutrient_Name_EN", "Tagname"},
    "nutrient_source": {"Nutrient_Source_Code", "Nutrient_Source_Description_EN"},
    "food_group": {"CNF_Food_Group_Code", "CNF_Food_Group_Description_EN"},
    "food_source": {"Food_Source_Code", "Food_Source_Description_EN"},
    "measure_weight": {"Food_Code", "Measure_Weight_Conversion"},
    "measure_type": {"Measure_Type_Code", "Measure_Type_Description_EN"},
    "measure_name": {"Measure_Code"},
}


CNF_SOURCE_CLASS = {
    "nutrient analyzed in a canadian government lab": "analytical",
    "nutrient analyzed in canadian product (non-government lab). documentation complete.": "analytical",
    "nutrient imputed from a similar usda food": "imputed",
    "nutrient value imputed from data other than usda": "imputed",
    "nutrient calculated from usda data": "calculated",
    "nutrient calculated from data other than usda": "calculated",
    "calculated from analytical canadian data": "calculated",
    "calculated field": "calculated",
    "nutrient value is an assumed zero": "assumed_zero",
    "calculated using a recipe": "calculated_from_recipe",
    "provisional data": "provisional",
    "no change from usda": "external_reference",
    "nutrient from the label declaration": "label_declared",
    "nutrient from canadian industry. documentation incomplete.": "industry_unverified",
    "nutrient value of food created for the nutrition canada survey": "survey_legacy",
    "calculated from literature for surveys only": "survey_legacy",
    "nutrient levels changed to meet the canadian regulations": "regulatory_adjusted",
    "nutrient derived from scientific literature": "literature_derived",
    "danish food composition databank (revision 5.0) danish institute for food and veterinary research (revision 5)": "external_reference",
    "fineli. finnish food composition database. national public health institute.": "external_reference",
    "international database": "external_reference",
}
BLOCKED_SOURCE_CLASSES = {"assumed_zero", "provisional", "industry_unverified", "survey_legacy"}


def canonical_source_class(description: str) -> str | None:
    normalized = re.sub(r"\s+", " ", description.strip().lower())
    return CNF_SOURCE_CLASS.get(normalized)


def download_snapshot() -> tuple[bytes, str]:
    request = urllib.request.Request(
        DATA_URL,
        headers={"User-Agent": "Sanctos-CNF-Source-Profile/1.0"},
    )
    with urllib.request.urlopen(request, timeout=120) as response:
        payload = response.read()
    return payload, hashlib.sha256(payload).hexdigest()


def csv_header(zf: zipfile.ZipFile, name: str) -> set[str]:
    with zf.open(name) as raw:
        text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
        reader = csv.reader(text)
        try:
            return {cell.strip() for cell in next(reader)}
        except StopIteration:
            return set()


def discover_tables(zf: zipfile.ZipFile) -> dict[str, str]:
    csv_files = [name for name in zf.namelist() if name.lower().endswith(".csv")]
    found: dict[str, str] = {}
    for name in csv_files:
        header = csv_header(zf, name)
        for table, signature in TABLE_SIGNATURES.items():
            matches_table = signature.issubset(header)
            if table == "measure_name":
                matches_table = "Measure_Code" in header and any(
                    "DESCRIPTION" in column.upper() and "UNIT" in column.upper()
                    for column in header
                )
            if matches_table:
                if table in found:
                    raise RuntimeError(f"Multiple CSVs match table {table}: {found[table]}, {name}")
                found[table] = name
    missing = sorted(set(TABLE_SIGNATURES) - set(found))
    if missing:
        raise RuntimeError(f"Required CNF tables not found: {missing}; CSV files={csv_files}")
    return found


def read_small_table(zf: zipfile.ZipFile, name: str) -> list[dict[str, str]]:
    with zf.open(name) as raw:
        text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
        return list(csv.DictReader(text))


def clean(value: str | None) -> str:
    return (value or "").strip()


def main() -> int:
    started = datetime.now(timezone.utc).isoformat()
    payload, sha256 = download_snapshot()

    with zipfile.ZipFile(io.BytesIO(payload)) as zf:
        tables = discover_tables(zf)
        foods = read_small_table(zf, tables["food_name"])
        nutrient_names = read_small_table(zf, tables["nutrient_name"])
        nutrient_sources = read_small_table(zf, tables["nutrient_source"])
        food_groups = read_small_table(zf, tables["food_group"])
        food_sources = read_small_table(zf, tables["food_source"])
        measures = read_small_table(zf, tables["measure_weight"])
        measure_types = read_small_table(zf, tables["measure_type"])
        measure_names = read_small_table(zf, tables["measure_name"])

        food_ids = {clean(row.get("Food_Code")) for row in foods if clean(row.get("Food_Code"))}
        group_counts = Counter(clean(row.get("CNF_Food_Group_Code")) for row in foods)
        source_counts = Counter(clean(row.get("Food_Source_Code")) for row in foods)
        usda_ndb_codes = {clean(row.get("USDA_NDB_Code")) for row in foods if clean(row.get("USDA_NDB_Code"))}
        usda_ndb_by_source = Counter(clean(row.get("Food_Source_Code")) for row in foods if clean(row.get("USDA_NDB_Code")))
        food_group_names = {
            clean(row.get("CNF_Food_Group_Code")): clean(row.get("CNF_Food_Group_Description_EN"))
            for row in food_groups
        }
        food_source_names = {
            clean(row.get("Food_Source_Code")): clean(row.get("Food_Source_Description_EN"))
            for row in food_sources
        }

        nutrient_by_code = {
            clean(row.get("Nutrient_Code")): {
                "name": clean(row.get("Nutrient_Name_EN")),
                "unit": clean(row.get("Nutrient_Unit")),
                "tagname": clean(row.get("Tagname")).upper(),
            }
            for row in nutrient_names
        }
        source_by_code = {
            clean(row.get("Nutrient_Source_Code")): clean(row.get("Nutrient_Source_Description_EN"))
            for row in nutrient_sources
        }

        measure_type_by_code = {
            clean(row.get("Measure_Type_Code")): clean(row.get("Measure_Type_Description_EN"))
            for row in measure_types
        }
        measure_name_code_key = next((key for key in measure_names[0] if key.strip().lower() == "measure_code"), None) if measure_names else None
        measure_name_description_key = next(
            (key for key in measure_names[0] if "measure" in key.lower() and "description" in key.lower() and key.lower().endswith("_en")),
            None,
        ) if measure_names else None
        if not measure_name_code_key or not measure_name_description_key:
            raise RuntimeError(f"Measure Name field mapping not recognised: {list(measure_names[0].keys()) if measure_names else []}")
        measure_name_by_code = {
            clean(row.get(measure_name_code_key)): clean(row.get(measure_name_description_key))
            for row in measure_names
        }
        measure_type_distribution: Counter[str] = Counter()
        measure_rejections: Counter[str] = Counter()
        measure_key_counts: Counter[tuple[str, str, str]] = Counter()
        eligible_measure_rows: list[dict[str, object]] = []
        for row in measures:
            food_code = clean(row.get("Food_Code"))
            type_code = clean(row.get("Measure_Type_Code"))
            measure_code = clean(row.get("Measure_Code"))
            type_description = measure_type_by_code.get(type_code, "")
            measure_label = measure_name_by_code.get(measure_code, "")
            measure_type_distribution[type_description or "UNKNOWN"] += 1
            if not food_code:
                measure_rejections["missing_food_code"] += 1
                continue
            if food_code not in food_ids:
                measure_rejections["unknown_food_code"] += 1
                continue
            if not type_code or not type_description:
                measure_rejections["unknown_measure_type"] += 1
                continue
            if type_description.strip().lower().replace(" ", "-") != "user-defined":
                measure_rejections["non_user_defined_type_excluded"] += 1
                continue
            if not measure_code or not measure_label:
                measure_rejections["missing_or_unknown_measure_name"] += 1
                continue
            weight_raw = clean(row.get("Measure_Weight_Conversion"))
            try:
                weight_g = float(weight_raw)
            except (TypeError, ValueError):
                measure_rejections["invalid_weight"] += 1
                continue
            if not math.isfinite(weight_g) or weight_g <= 0:
                measure_rejections["invalid_weight"] += 1
                continue
            key = (food_code, type_code, measure_code)
            measure_key_counts[key] += 1
            eligible_measure_rows.append({
                "food_code": food_code,
                "measure_type_code": type_code,
                "measure_code": measure_code,
                "measure_label_en": measure_label,
                "weight_g": weight_g,
                "last_updated_date": clean(row.get("Measure_Weight_Conversion_Last_Updated_Date")) or None,
            })

        duplicate_measure_groups = {key for key, count in measure_key_counts.items() if count > 1}
        eligible_measure_rows = [
            row for row in eligible_measure_rows
            if (str(row["food_code"]), str(row["measure_type_code"]), str(row["measure_code"])) not in duplicate_measure_groups
        ]
        measure_weights = [float(row["weight_g"]) for row in eligible_measure_rows]
        measure_quality = {
            "measure_type_distribution": dict(measure_type_distribution),
            "measure_name_fields": list(measure_names[0].keys()) if measure_names else [],
            "measure_weight_fields": list(measures[0].keys()) if measures else [],
            "measure_type_fields": list(measure_types[0].keys()) if measure_types else [],
            "measure_name_description_field": measure_name_description_key,
            "measure_name_samples": measure_names[:10],
            "measure_weight_samples": measures[:10],
            "eligible_user_defined_rows_after_duplicate_exclusion": len(eligible_measure_rows),
            "eligible_foods": len({str(row["food_code"]) for row in eligible_measure_rows}),
            "eligible_measure_codes": len({str(row["measure_code"]) for row in eligible_measure_rows}),
            "duplicate_key_groups_excluded": len(duplicate_measure_groups),
            "rejections_by_reason": dict(measure_rejections),
            "weight_range_g": {
                "minimum": min(measure_weights) if measure_weights else None,
                "maximum": max(measure_weights) if measure_weights else None,
            },
            "eligible_samples": eligible_measure_rows[:20],
        }
        alternate_description_quality = {
            "english_records": sum(1 for row in foods if clean(row.get("Alternate_Description_EN"))),
            "french_records": sum(1 for row in foods if clean(row.get("Alternate_Description_FR"))),
            "english_samples": [
                {"food_code": clean(row.get("Food_Code")), "canonical_name": clean(row.get("Food_Description_EN")), "alternate": clean(row.get("Alternate_Description_EN"))}
                for row in foods if clean(row.get("Alternate_Description_EN"))
            ][:10],
            "french_samples": [
                {"food_code": clean(row.get("Food_Code")), "canonical_name": clean(row.get("Food_Description_EN")), "alternate": clean(row.get("Alternate_Description_FR"))}
                for row in foods if clean(row.get("Alternate_Description_FR"))
            ][:10],
        }

        selected_codes: dict[str, set[str]] = {}
        selected_tags: dict[str, str | None] = {}
        for nutrient, candidates in REQUIRED_TAGS.items():
            matches = [
                code for code, record in nutrient_by_code.items()
                if record["tagname"] in candidates
            ]
            if nutrient == "energy_kcal" and not matches:
                matches = [
                    code for code, record in nutrient_by_code.items()
                    if record["tagname"] in {"ENERC", "ENERC_KJ"}
                ]
            selected_codes[nutrient] = set(matches)
            selected_tags[nutrient] = (
                nutrient_by_code[matches[0]]["tagname"] if matches else None
            )

        covered: dict[str, set[str]] = defaultdict(set)
        source_distribution: dict[str, Counter[str]] = {
            nutrient: Counter() for nutrient in REQUIRED_TAGS
        }
        quality_distribution: dict[str, Counter[str]] = {
            nutrient: Counter() for nutrient in REQUIRED_TAGS
        }
        eligible_covered: dict[str, set[str]] = defaultdict(set)
        all_source_distribution: Counter[str] = Counter()
        all_quality_distribution: Counter[str] = Counter()
        nutrient_row_counts: Counter[str] = Counter()
        missing_amount_rows = 0
        unknown_source_rows = 0
        total_nutrient_rows = 0
        date_values: list[str] = []

        with zf.open(tables["nutrient_amount"]) as raw:
            text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
            reader = csv.DictReader(text)
            for row in reader:
                total_nutrient_rows += 1
                food_code = clean(row.get("Food_Code"))
                nutrient_code = clean(row.get("Nutrient_Code"))
                amount = clean(row.get("Nutrient_Amount"))
                source_code = clean(row.get("Nutrient_Source_Code"))
                source_type = source_by_code.get(source_code, "")
                canonical_type = canonical_source_class(source_type) if source_type else None
                if not source_type or canonical_type is None:
                    unknown_source_rows += 1
                else:
                    all_source_distribution[source_type] += 1
                    all_quality_distribution[canonical_type] += 1
                updated = clean(row.get("Nutrient_Last_Updated_Date"))
                if updated:
                    date_values.append(updated)
                if not amount:
                    missing_amount_rows += 1
                    continue
                nutrient_meta = nutrient_by_code.get(nutrient_code, {})
                tag = nutrient_meta.get("tagname", "")
                for nutrient, codes in selected_codes.items():
                    if nutrient_code in codes:
                        covered[nutrient].add(food_code)
                        source_distribution[nutrient][source_type or "UNKNOWN"] += 1
                        quality_distribution[nutrient][canonical_type or "UNKNOWN"] += 1
                        if canonical_type and canonical_type not in BLOCKED_SOURCE_CLASSES:
                            eligible_covered[nutrient].add(food_code)
                        nutrient_row_counts[nutrient] += 1

        coverage = {}
        for nutrient, codes in selected_codes.items():
            food_count = len(covered[nutrient])
            eligible_count = len(eligible_covered[nutrient])
            coverage[nutrient] = {
                "matched_tagname": selected_tags[nutrient],
                "matched_nutrient_codes": sorted(codes),
                "foods_with_value": food_count,
                "foods_without_value_or_record": max(0, len(food_ids) - food_count),
                "coverage_percent_all_nonempty_values": round((food_count / len(food_ids)) * 100, 2) if food_ids else 0,
                "foods_with_nonblocked_source_value": eligible_count,
                "foods_without_nonblocked_source_value": max(0, len(food_ids) - eligible_count),
                "coverage_percent_excluding_blocked_source_classes": round((eligible_count / len(food_ids)) * 100, 2) if food_ids else 0,
                "nutrient_rows_with_value": nutrient_row_counts[nutrient],
                "source_type_distribution": dict(source_distribution[nutrient]),
                "canonical_quality_distribution": dict(quality_distribution[nutrient]),
            }

        report = {
            "dataset": "Canadian Nutrient File 2026",
            "publisher": "Health Canada",
            "dataset_url": "https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109",
            "download_url": DATA_URL,
            "license": "Open Government Licence - Canada; CNF copyright guidance applies",
            "download_sha256": sha256,
            "profiled_at_utc": datetime.now(timezone.utc).isoformat(),
            "profile_started_at_utc": started,
            "archive_bytes": len(payload),
            "csv_tables": tables,
            "archive_csv_files": [name for name in zf.namelist() if name.lower().endswith(".csv")],
            "counts": {
                "food_records": len(food_ids),
                "nutrient_definitions": len(nutrient_names),
                "nutrient_amount_rows": total_nutrient_rows,
                "measure_weight_rows": len(measures),
                "measure_type_records": len(measure_types),
                "measure_name_records": len(measure_names),
                "food_records_with_usda_ndb_code": sum(1 for row in foods if clean(row.get("USDA_NDB_Code"))),
                "distinct_usda_ndb_codes": len(usda_ndb_codes),
                "food_records_with_usda_ndb_code_by_food_source": {
                    food_source_names.get(code, code): count for code, count in usda_ndb_by_source.items()
                },
                "food_group_records": len(food_groups),
                "food_source_records": len(food_sources),
                "food_groups_used": {
                    food_group_names.get(code, code): count
                    for code, count in group_counts.items()
                },
                "food_sources_used": {
                    food_source_names.get(code, code): count
                    for code, count in source_counts.items()
                },
                "english_alternate_description_coverage": sum(
                    1 for row in foods if clean(row.get("Alternate_Description_EN"))
                ),
                "french_alternate_description_coverage": sum(
                    1 for row in foods if clean(row.get("Alternate_Description_FR"))
                ),
                "food_records_with_french_name": sum(
                    1 for row in foods if clean(row.get("Food_Description_FR"))
                ),
                "food_records_with_scientific_name": sum(
                    1 for row in foods if clean(row.get("Scientific_Name"))
                ),
            },
            "required_nutrient_coverage": coverage,
            "measure_quality": measure_quality,
            "alternate_description_quality": alternate_description_quality,
            "nutrient_source_distribution_all_rows": dict(all_source_distribution),
            "canonical_nutrient_quality_distribution_all_rows": dict(all_quality_distribution),
            "distinct_nutrient_source_descriptions": len(all_source_distribution),
            "unknown_nutrient_source_rows": unknown_source_rows,
            "rows_with_missing_nutrient_amount": missing_amount_rows,
            "nutrient_record_update_date_range": {
                "earliest": min(date_values) if date_values else None,
                "latest": max(date_values) if date_values else None,
            },
            "warnings": [
                "Coverage is measured by unique food records with a non-empty nutrient amount.",
                "A missing value is not treated as zero.",
                "This profile does not establish global coverage or clinical suitability.",
                "Energy tag fallback must be reviewed if ENERC_KCAL is absent.",
                "Source-type counts preserve the dataset's published descriptions.",
                "Only User-defined measure weights are eligible for household portion conversion; Refuse and Yield rows are excluded.",
                "CNF 2026 measure weights are direct gram weights; do not multiply them by 100.",
                "Alternate descriptions are source-provided search candidates and must remain region/language tagged and user-confirmed.",
            ],
        }

    OUTPUT.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))
    print(f"CNF_PROFILE_OUTPUT={OUTPUT}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print(f"CNF 2026 profile failed: {error}", file=sys.stderr)
        raise
