#!/usr/bin/env python3
"""Import the profiled CNF 2026 food and nutrient records through a GitHub OIDC-gated Edge Function."""

from __future__ import annotations

import base64
import csv
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from typing import Any

from profile_cnf_2026 import (
    BLOCKED_SOURCE_CLASSES,
    CNF_SOURCE_CLASS,
    DATA_URL,
    REQUIRED_TAGS,
    canonical_source_class,
    clean,
    discover_tables,
    download_snapshot,
    read_small_table,
)

IMPORT_URL = "https://ebozlidprmsvbcsepzpz.supabase.co/functions/v1/cnf-2026-import"
EXPECTED_SHA256 = "f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd"
INTERNAL_BY_TAG = {
    "NA": "307", "K": "306", "FAT": "204", "FASAT": "606",
    "FIBTG": "291", "ENERC_KCAL": "208", "ENERC": "208",
    "ENERC_KJ": "208", "PROCNT": "203",
}
SOURCE_RANK = {
    "analytical": 1, "external_reference": 2, "calculated": 3,
    "regulatory_adjusted": 4, "label_declared": 5, "imputed": 6,
    "literature_derived": 7, "calculated_from_recipe": 8,
}


def optional_float(value: Any) -> float | None:
    try:
        return float(clean(value)) if clean(value) else None
    except (TypeError, ValueError):
        return None


def infer_preparation_state(description: str) -> str | None:
    value = description.lower()
    states = [
        bool(re.search(r"\braw\b", value)),
        bool(re.search(r"\b(cooked|boiled|baked|roasted|fried|steamed|grilled|broiled|poached|microwaved|stewed|simmered)\b", value)),
        bool(re.search(r"\b(canned|dried|frozen|pickled|smoked|fermented|dehydrated|powdered|salted|preserved)\b", value)),
        bool(re.search(r"\b(prepared|ready[- ]to[- ]eat|mashed|pureed)\b", value)),
    ]
    if sum(states) != 1:
        return None
    return ("raw", "cooked", "processed", "prepared")[states.index(True)]


class OidcClient:
    def __init__(self) -> None:
        self.token = ""
        self.expires_at = 0

    def get_token(self) -> str:
        if self.token and self.expires_at - time.time() > 90:
            return self.token
        request_url = os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"]
        request_url += ("&" if "?" in request_url else "?") + urllib.parse.urlencode({"audience": "sanctos-cnf-import"})
        request = urllib.request.Request(
            request_url,
            headers={"Authorization": f"Bearer {os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN']}"},
        )
        with urllib.request.urlopen(request, timeout=20) as response:
            token = json.loads(response.read().decode("utf-8"))["value"]
        payload_part = token.split(".")[1]
        payload_part += "=" * (-len(payload_part) % 4)
        payload = json.loads(base64.urlsafe_b64decode(payload_part.encode("ascii")))
        self.token = token
        self.expires_at = int(payload["exp"])
        return token


OIDC = OidcClient()


def post_stage(stage: str, **payload: Any) -> dict[str, Any]:
    body = json.dumps({"stage": stage, **payload}, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    request = urllib.request.Request(
        IMPORT_URL,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {OIDC.get_token()}",
            "Content-Type": "application/json",
        },
    )
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                result = json.loads(response.read().decode("utf-8"))
                if not result.get("ok"):
                    raise RuntimeError(f"CNF import stage {stage} rejected: {result}")
                return result
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")[:500]
            if error.code >= 500 and attempt < 2:
                time.sleep(2 ** attempt)
                continue
            raise RuntimeError(f"CNF import stage {stage} failed ({error.code}): {detail}") from error
    raise RuntimeError(f"CNF import stage {stage} failed after retries")


def batched(items: list[dict[str, Any]], size: int = 400):
    for index in range(0, len(items), size):
        yield items[index:index + size]


def main() -> int:
    archive, archive_hash = download_snapshot()
    if archive_hash != EXPECTED_SHA256:
        raise RuntimeError("CNF archive hash differs from the already-profiled 2026 snapshot")

    with zipfile.ZipFile(io.BytesIO(archive)) as source_zip:
        tables = discover_tables(source_zip)
        foods = read_small_table(source_zip, tables["food_name"])
        nutrient_names = read_small_table(source_zip, tables["nutrient_name"])
        nutrient_sources = read_small_table(source_zip, tables["nutrient_source"])
        food_groups = read_small_table(source_zip, tables["food_group"])

        food_group_names = {
            clean(row.get("CNF_Food_Group_Code")): clean(row.get("CNF_Food_Group_Description_EN"))
            for row in food_groups
        }
        nutrient_by_code = {
            clean(row.get("Nutrient_Code")): {
                "unit": clean(row.get("Nutrient_Unit")),
                "tag": clean(row.get("Tagname")).upper(),
            }
            for row in nutrient_names
        }
        source_by_code = {
            clean(row.get("Nutrient_Source_Code")): clean(row.get("Nutrient_Source_Description_EN"))
            for row in nutrient_sources
        }

        selected_codes: dict[str, str] = {}
        for _, candidates in REQUIRED_TAGS.items():
            matches = [
                (code, meta["tag"])
                for code, meta in nutrient_by_code.items()
                if meta["tag"] in candidates
            ]
            if not matches and "energy_kcal" in REQUIRED_TAGS and candidates == ["ENERC_KCAL"]:
                matches = [
                    (code, meta["tag"])
                    for code, meta in nutrient_by_code.items()
                    if meta["tag"] in {"ENERC", "ENERC_KJ"}
                ]
            for code, tag in matches:
                selected_codes[code] = INTERNAL_BY_TAG[tag]

        food_by_code: dict[str, dict[str, Any]] = {}
        food_payload: list[dict[str, Any]] = []
        for row in foods:
            code = clean(row.get("Food_Code"))
            name = clean(row.get("Food_Description_EN"))
            if not code or not name:
                continue
            food_by_code[code] = {
                "foodCode": code,
                "canonicalName": name,
                "scientificName": clean(row.get("Scientific_Name")) or None,
                "foodGroup": food_group_names.get(clean(row.get("CNF_Food_Group_Code"))) or None,
                "preparationState": infer_preparation_state(name),
            }
            food_payload.append(food_by_code[code])

        selected: dict[tuple[str, str], dict[str, Any]] = {}
        with source_zip.open(tables["nutrient_amount"]) as raw:
            reader = csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig", newline=""))
            for row in reader:
                food_code = clean(row.get("Food_Code"))
                internal_code = selected_codes.get(clean(row.get("Nutrient_Code")))
                if not food_code or food_code not in food_by_code or not internal_code:
                    continue
                amount_text = clean(row.get("Nutrient_Amount"))
                if not amount_text:
                    continue
                try:
                    amount = float(amount_text)
                except ValueError:
                    continue
                if amount < 0:
                    continue
                source_code = clean(row.get("Nutrient_Source_Code"))
                source_description = source_by_code.get(source_code, "")
                quality = canonical_source_class(source_description) if source_description else None
                if quality is None or quality in BLOCKED_SOURCE_CLASSES:
                    continue
                nutrient_meta = nutrient_by_code[clean(row.get("Nutrient_Code"))]
                key = (food_code, internal_code)
                candidate = {
                    "foodCode": food_code,
                    "internalNutrientCode": internal_code,
                    "sourceNutrientCode": clean(row.get("Nutrient_Code")),
                    "value": amount,
                    "unit": {"gram":"g","grams":"g","milligram":"mg","milligrams":"mg","microgram":"ug","micrograms":"ug","kilocalorie":"kcal","kilocalories":"kcal","kilojoule":"kJ","kilojoules":"kJ"}.get(str(nutrient_meta["unit"]).strip().lower(), str(nutrient_meta["unit"]).strip()),
                    "sourceCode": source_code,
                    "sourceDescription": source_description,
                    "qualityClass": quality,
                    "preparationState": food_by_code[food_code]["preparationState"],
                    "observations": int(row["Observations"]) if clean(row.get("Observations")).isdigit() else None,
                    "standardError": optional_float(row.get("STD_Error")),
                    "lastUpdatedAt": clean(row.get("Nutrient_Last_Updated_Date"))[:10] or None,
                }
                previous = selected.get(key)
                if previous is None or SOURCE_RANK[quality] < SOURCE_RANK[previous["qualityClass"]]:
                    selected[key] = candidate

        nutrient_payload = list(selected.values())

    if not food_payload or not nutrient_payload:
        raise RuntimeError("CNF source produced no eligible food or nutrient records")

    start_result = post_stage("start", archiveSha256=archive_hash)
    if start_result.get("alreadyImported"):
        print(json.dumps({"dataset": "Canadian Nutrient File 2026", "status": "already_imported"}, indent=2))
        return 0
    try:
        for batch in batched(food_payload):
            post_stage("foods", rows=batch)
        for batch in batched(nutrient_payload):
            post_stage("nutrients", rows=batch)
        result = post_stage("finish")
    except Exception:
        try:
            post_stage("fail", errorCode="github_import_batch_failed")
        except Exception:
            pass
        raise

    print(json.dumps({
        "dataset": "Canadian Nutrient File 2026",
        "archiveSha256": archive_hash,
        "foodRecordsSubmitted": len(food_payload),
        "eligibleNutrientRecordsSubmitted": len(nutrient_payload),
        "blockedSourceClassesExcluded": sorted(BLOCKED_SOURCE_CLASSES),
        "sourceRows": "best non-blocked provenance class selected per food and nutrient",
        "foodAliases": "not imported; exact canonical names only",
        "preparationState": "ambiguous states remain null; no inferred cooking state",
        "databaseResult": result,
    }, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print(f"CNF 2026 import failed: {error}", file=sys.stderr)
        raise
