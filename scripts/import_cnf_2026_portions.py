#!/usr/bin/env python3
"""Prepare/import CNF 2026 user-defined food portions.

Dry-run is the default. Writes require --execute, a manual workflow_dispatch
on the approved branch, CONFIRM_IMPORT=yes, GitHub OIDC, and an enabled
cnf-portion-import Edge Function.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import os
import re
import sys
import urllib.parse
import urllib.request
import zipfile
from collections import Counter
from datetime import date
from typing import Any

DATA_URL = (
    "https://open.canada.ca/data/dataset/"
    "1b6139bd-ed7e-4043-bc28-ff00e10f3109/resource/"
    "019f2a90-e3a9-489d-b6e1-f74f4ba1d006/download/"
    "cnf_fcen_all-files-data_2026.zip"
)
EXPECTED_ARCHIVE_SHA256 = "f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd"
EXPECTED_REF = "refs/heads/feature/ahuva-intelligence-experience-v1"
OIDC_AUDIENCE = "sanctos-cnf-portions-import"
METHOD = "cnf_user_defined_measure_weight"

TABLE_SIGNATURES = {
    "food": {"Food_Code", "Food_Description_EN"},
    "measure_weight": {"Food_Code", "Measure_Weight_Conversion", "Measure_Type_Code", "Measure_Code"},
    "measure_type": {"Measure_Type_Code", "Measure_Type_Description_EN"},
    "measure_name": {"Measure_Code"},
}

UNIT_ALIASES = [
    (("us cup", "us cups"), "cup_us"),
    (("metric cup", "metric cups", "cup", "cups"), "cup_metric"),
    (("us tablespoon", "us tablespoons", "tbsp us"), "tbsp_us"),
    (("tablespoon", "tablespoons", "tbsp"), "tbsp_metric"),
    (("us teaspoon", "us teaspoons", "tsp us"), "tsp_us"),
    (("teaspoon", "teaspoons", "tsp"), "tsp_metric"),
    (("millilitres", "millilitre", "milliliters", "milliliter", "ml"), "ml"),
    (("litres", "litre", "liters", "liter", "l"), "l"),
    (("pieces", "piece"), "piece"),
    (("slices", "slice", "cloves", "clove", "stalks", "stalk", "sprigs", "sprig",
      "fillets", "fillet", "segments", "segment", "wedges", "wedge", "leaves", "leaf",
      "heads", "head", "bulbs", "bulb", "ears", "ear", "strips", "strip", "patties",
      "patty", "links", "link", "legs", "leg", "breasts", "breast", "thighs", "thigh",
      "drumsticks", "drumstick", "eggs", "egg", "cans", "can", "tins", "tin",
      "packets", "packet", "sachets", "sachet", "bags", "bag", "jars", "jar",
      "containers", "container", "bunches", "bunch"), "piece"),
    (("each", "units", "unit", "small", "medium", "large"), "each"),
]
NUMBER_WORDS = {"one": 1.0, "two": 2.0, "three": 3.0, "four": 4.0, "half": 0.5, "quarter": 0.25,
                "½": 0.5, "¼": 0.25, "¾": 0.75}
UNIT_NAMES = {
    "cup_metric": "metric cup (250 mL)", "cup_us": "US cup",
    "tbsp_metric": "metric tablespoon (15 mL)", "tbsp_us": "US tablespoon",
    "tsp_metric": "metric teaspoon (5 mL)", "tsp_us": "US teaspoon",
    "ml": "millilitre", "l": "litre", "piece": "piece", "each": "each",
}


def clean(value: Any) -> str:
    return str(value or "").strip()


def normalise(value: str) -> str:
    value = value.lower()
    value = re.sub(r"[(),.;:]", " ", value)
    return re.sub(r"\s+", " ", value).strip()


def parse_amount(raw: str) -> float | None:
    value = raw.strip().lower()
    if value in NUMBER_WORDS:
        return NUMBER_WORDS[value]
    if re.fullmatch(r"\d+\s*/\s*\d+", value):
        numerator, denominator = [int(part.strip()) for part in value.split("/")]
        return numerator / denominator if denominator else None
    try:
        amount = float(value)
    except ValueError:
        return None
    return amount if math.isfinite(amount) and amount > 0 else None


def parse_measure_label(label: str) -> dict[str, Any] | None:
    match = re.match(
        r"^(\d+(?:\.\d+)?|\d+\s*/\s*\d+|½|¼|¾|one|two|three|four|half|quarter)\s+(.+)$",
        clean(label),
        flags=re.IGNORECASE,
    )
    if not match:
        return None
    amount = parse_amount(match.group(1))
    if amount is None:
        return None
    remainder = normalise(match.group(2))
    aliases = sorted(
        ((normalise(alias), unit_code) for alias_group, unit_code in UNIT_ALIASES for alias in alias_group),
        key=lambda item: len(item[0]),
        reverse=True,
    )
    for alias, unit_code in aliases:
        if remainder == alias or remainder.startswith(alias + " "):
            return {"quantity": amount, "unitCode": unit_code, "unitName": UNIT_NAMES[unit_code]}
    return None


def discover_tables(zf: zipfile.ZipFile) -> dict[str, str]:
    found: dict[str, str] = {}
    for name in [item for item in zf.namelist() if item.lower().endswith(".csv")]:
        with zf.open(name) as raw:
            reader = csv.reader(io.TextIOWrapper(raw, encoding="utf-8-sig", newline=""))
            try:
                header = {cell.strip() for cell in next(reader)}
            except StopIteration:
                continue
        for table, signature in TABLE_SIGNATURES.items():
            matches = signature.issubset(header)
            if table == "measure_name":
                matches = "Measure_Code" in header and any(
                    "measure" in column.lower() and "description" in column.lower() and column.lower().endswith("_en")
                    for column in header
                )
            if matches:
                if table in found:
                    raise RuntimeError(f"Multiple CSV files match {table}: {found[table]} and {name}")
                found[table] = name
    missing = sorted(set(TABLE_SIGNATURES) - set(found))
    if missing:
        raise RuntimeError(f"Required CNF tables missing: {missing}")
    return found


def read_table(zf: zipfile.ZipFile, name: str) -> list[dict[str, str]]:
    with zf.open(name) as raw:
        return list(csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")))


def adapt_measure(row: dict[str, str], measure_type: str, measure_label: str, food_ids: set[str]) -> tuple[dict[str, Any] | None, str | None]:
    food_code = clean(row.get("Food_Code"))
    measure_code = clean(row.get("Measure_Code"))
    if not food_code or not food_code.isdigit() or food_code not in food_ids:
        return None, "food_code_missing_or_unknown"
    if measure_type.strip().lower().replace(" ", "-") != "user-defined":
        return None, "non_user_defined_measure"
    if not measure_code or not measure_code.isdigit() or not measure_label or len(measure_label) > 160:
        return None, "measure_identity_missing_or_too_long"
    try:
        weight = float(clean(row.get("Measure_Weight_Conversion")))
    except ValueError:
        return None, "invalid_weight"
    if not math.isfinite(weight) or weight <= 0:
        return None, "invalid_weight"
    parsed = parse_measure_label(measure_label)
    if not parsed:
        return None, "unsupported_measure_label"
    updated = clean(row.get("Measure_Weight_Conversion_Last_Updated_Date")) or None
    if updated:
        try:
            date.fromisoformat(updated)
        except ValueError:
            updated = None
    return {
        "foodCode": food_code,
        "measureCode": measure_code,
        "measureTypeDescription": "User-defined",
        "sourceRecordId": f"{food_code}:{measure_code}",
        "portionLabel": measure_label.strip(),
        "quantity": parsed["quantity"],
        "unitCode": parsed["unitCode"],
        "massGrams": weight,
        "confidenceClass": "moderate",
        "method": METHOD,
        "sourceUpdatedAt": updated,
    }, None


def build_portion_rows(zf: zipfile.ZipFile) -> tuple[list[dict[str, Any]], dict[str, int]]:
    tables = discover_tables(zf)
    foods = read_table(zf, tables["food"])
    measures = read_table(zf, tables["measure_weight"])
    measure_types = read_table(zf, tables["measure_type"])
    measure_names = read_table(zf, tables["measure_name"])
    food_ids = {clean(row.get("Food_Code")) for row in foods if clean(row.get("Food_Code"))}
    type_by_code = {clean(row.get("Measure_Type_Code")): clean(row.get("Measure_Type_Description_EN")) for row in measure_types}
    name_key = next((key for key in measure_names[0] if key.strip().lower() == "measure_code"), None) if measure_names else None
    description_key = next((key for key in measure_names[0] if "measure" in key.lower() and "description" in key.lower() and key.lower().endswith("_en")), None) if measure_names else None
    if not name_key or not description_key:
        raise RuntimeError("CNF measure-name columns could not be identified")
    label_by_code = {clean(row.get(name_key)): clean(row.get(description_key)) for row in measure_names}

    output: list[dict[str, Any]] = []
    rejected: Counter[str] = Counter()
    seen: Counter[tuple[str, str, str]] = Counter()
    staged: list[tuple[tuple[str, str, str], dict[str, Any]]] = []
    for row in measures:
        food_code = clean(row.get("Food_Code"))
        type_code = clean(row.get("Measure_Type_Code"))
        measure_code = clean(row.get("Measure_Code"))
        measure_type = type_by_code.get(type_code, "")
        label = label_by_code.get(measure_code, "")
        if not food_code or food_code not in food_ids:
            rejected["food_code_missing_or_unknown"] += 1
            continue
        if measure_type.strip().lower().replace(" ", "-") != "user-defined":
            rejected["non_user_defined_measure"] += 1
            continue
        adapted, reason = adapt_measure(row, measure_type, label, food_ids)
        if reason:
            rejected[reason] += 1
            continue
        key = (food_code, type_code, measure_code)
        seen[key] += 1
        staged.append((key, adapted))

    duplicate_keys = {key for key, count in seen.items() if count > 1}
    rejected["duplicate_measure_keys"] += len(duplicate_keys)
    output = [row for key, row in staged if key not in duplicate_keys]
    summary = {
        "foods_in_archive": len(food_ids),
        "measure_rows_in_archive": len(measures),
        "eligible_unique_portions": len(output),
        "eligible_foods": len({row["foodCode"] for row in output}),
        "rejections": dict(rejected),
    }
    return output, summary


def get_oidc_token() -> str:
    request_url = os.environ.get("ACTIONS_ID_TOKEN_REQUEST_URL", "")
    request_token = os.environ.get("ACTIONS_ID_TOKEN_REQUEST_TOKEN", "")
    if not request_url or not request_token:
        raise RuntimeError("GitHub Actions OIDC token request is unavailable")
    separator = "&" if "?" in request_url else "?"
    url = request_url + separator + urllib.parse.urlencode({"audience": OIDC_AUDIENCE})
    request = urllib.request.Request(url, headers={"Authorization": f"bearer {request_token}"})
    with urllib.request.urlopen(request, timeout=30) as response:
        payload = json.loads(response.read().decode("utf-8"))
    token = clean(payload.get("value"))
    if not token:
        raise RuntimeError("GitHub Actions OIDC token was empty")
    return token


def execute_import(rows: list[dict[str, Any]]) -> dict[str, int]:
    if os.environ.get("GITHUB_ACTIONS") != "true":
        raise RuntimeError("Imports are only allowed from GitHub Actions")
    if os.environ.get("GITHUB_REF") != EXPECTED_REF or os.environ.get("GITHUB_EVENT_NAME") != "workflow_dispatch":
        raise RuntimeError("Import must be manually dispatched from the approved branch")
    if os.environ.get("CONFIRM_IMPORT") != "yes":
        raise RuntimeError("Set confirm_import=yes to execute the import")
    supabase_url = clean(os.environ.get("SUPABASE_URL"))
    if not supabase_url.startswith("https://"):
        raise RuntimeError("SUPABASE_URL secret is missing or invalid")
    token = get_oidc_token()
    endpoint = supabase_url.rstrip("/") + "/functions/v1/cnf-portion-import"
    imported = 0
    skipped = 0
    total_source_portions = 0
    for offset in range(0, len(rows), 500):
        batch = rows[offset:offset + 500]
        payload = json.dumps({"stage": "portions", "confirmImport": "yes", "archiveSha256": EXPECTED_ARCHIVE_SHA256, "rows": batch}).encode("utf-8")
        request = urllib.request.Request(
            endpoint,
            data=payload,
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(request, timeout=90) as response:
            result = json.loads(response.read().decode("utf-8"))
        if not result.get("ok"):
            raise RuntimeError("CNF portion import batch failed")
        imported += int(result.get("count", 0))
        skipped += int(result.get("skippedExisting", 0))
        total_source_portions = int(result.get("totalSourcePortions", total_source_portions))
    return {
        "inserted": imported,
        "skippedExisting": skipped,
        "totalSourcePortions": total_source_portions,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--execute", action="store_true", help="perform the import; otherwise dry-run only")
    args = parser.parse_args()
    request = urllib.request.Request(DATA_URL, headers={"User-Agent": "Sanctos-CNF-Portion-Import/1.0"})
    with urllib.request.urlopen(request, timeout=120) as response:
        archive = response.read()
    archive_hash = hashlib.sha256(archive).hexdigest()
    if archive_hash != EXPECTED_ARCHIVE_SHA256:
        raise RuntimeError("CNF archive SHA-256 does not match the approved source snapshot")
    with zipfile.ZipFile(io.BytesIO(archive)) as zf:
        rows, summary = build_portion_rows(zf)
    print(json.dumps({"archiveSha256": archive_hash, **summary}, indent=2))
    if args.execute:
        import_result = execute_import(rows)
        print(json.dumps({"importResult": import_result}))
    else:
        print("Dry run only. No database write performed.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(1)
