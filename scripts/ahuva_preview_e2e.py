#!/usr/bin/env python3
"""One-request, synthetic-user validation of the non-production Ahuva Preview."""

import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

OIDC_AUDIENCE = "sanctos-ahuva-e2e"
PREVIEW_BASE_URL = os.environ["PREVIEW_BASE_URL"].rstrip("/")
SUPABASE_E2E_AUTH_URL = os.environ["SUPABASE_E2E_AUTH_URL"]
VERCEL_BYPASS_SECRET = os.environ.get("VERCEL_AUTOMATION_BYPASS_SECRET", "").strip()
MEAL_DESCRIPTION = "Jollof rice and tomato chicken soup"


class ApiError(RuntimeError):
    def __init__(self, status, payload):
        self.status = status
        message = payload.get("error") if isinstance(payload, dict) else "request failed"
        super().__init__(f"HTTP {status}: {message or 'request failed'}")


def json_request(url, method="GET", payload=None, bearer=None, timeout=60, preview=False):
    data = None if payload is None else json.dumps(payload).encode("utf-8")
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    if bearer:
        headers["Authorization"] = "Bearer " + bearer
    if preview:
        if not VERCEL_BYPASS_SECRET:
            raise RuntimeError("The temporary Preview access secret is not configured.")
        headers["x-vercel-protection-bypass"] = VERCEL_BYPASS_SECRET
    request = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", errors="replace")
        try:
            payload_out = json.loads(raw)
        except json.JSONDecodeError:
            payload_out = {"error": f"non-JSON response ({error.code})"}
        raise ApiError(error.code, payload_out) from error


def github_oidc_token():
    request_url = os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"]
    request_token = os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]
    separator = "&" if "?" in request_url else "?"
    url = request_url + separator + urllib.parse.urlencode({"audience": OIDC_AUDIENCE})
    request = urllib.request.Request(url, headers={"Authorization": "Bearer " + request_token})
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.loads(response.read().decode("utf-8"))["value"]


def create_test_user(oidc):
    result = json_request(SUPABASE_E2E_AUTH_URL, "POST", {"stage": "create"}, oidc, timeout=30)
    if result.get("ok") is not True or not result.get("accessToken") or not result.get("userId"):
        raise RuntimeError("The isolated Preview test identity could not be created.")
    token = result["accessToken"]
    print("::add-mask::" + token)
    return result["userId"], token


def cleanup_test_user(oidc, user_id):
    result = json_request(
        SUPABASE_E2E_AUTH_URL,
        "POST",
        {"stage": "cleanup", "userId": user_id},
        oidc,
        timeout=30,
    )
    if result.get("ok") is not True or result.get("verifiedNoAhuvaRows") is not True:
        raise RuntimeError("Synthetic test-user cleanup was not verified.")
    print("Synthetic Gate B identity removed; zero remaining Ahuva rows verified.")


def wait_for_preview(access_token):
    url = PREVIEW_BASE_URL + "/api/kitchen/session"
    last_error = None
    for attempt in range(1, 19):
        try:
            result = json_request(url, bearer=access_token, timeout=20, preview=True)
            if "session" in result:
                print("Protected Preview is responding with the isolated authenticated session.")
                return
        except ApiError as error:
            last_error = error
            if error.status in (401, 403):
                raise RuntimeError("Preview access or Gate B authentication was rejected.") from error
            if error.status not in (404, 429, 500, 502, 503, 504):
                raise
        except Exception as error:
            last_error = error
        if attempt % 3 == 0:
            print(f"Waiting for Preview readiness ({attempt}/18).")
        time.sleep(5)
    raise RuntimeError(f"Preview did not become ready within 90 seconds: {last_error}")


def run_one_deepseek_request(access_token):
    result = json_request(
        PREVIEW_BASE_URL + "/api/kitchen",
        "POST",
        {"description": MEAL_DESCRIPTION, "consent": True},
        access_token,
        timeout=45,
        preview=True,
    )

    preparations = result.get("preparations")
    if result.get("status") != "ready" or not isinstance(preparations, list):
        raise RuntimeError("Ahuva did not return a validated meal-understanding result.")
    if len(preparations) != 2:
        raise RuntimeError("Ahuva did not identify exactly two distinct preparations.")

    names = [item.get("name", "") for item in preparations if isinstance(item, dict)]
    if len(names) != 2:
        raise RuntimeError("Ahuva returned a malformed preparation list.")

    normalised = [re.sub(r"[^a-z]+", " ", name.casefold()).strip() for name in names]
    jollof_ok = any("jollof" in name and "rice" in name for name in normalised)
    soup_ok = any("tomato" in name and "chicken" in name and "soup" in name for name in normalised)
    if not (jollof_ok and soup_ok):
        raise RuntimeError("Ahuva did not preserve Jollof rice and tomato chicken soup as the two separate dishes.")

    ambiguities = result.get("ambiguities", [])
    if ambiguities:
        raise RuntimeError("Ahuva raised an unexpected preparation-boundary ambiguity for this clear sample.")

    print("DeepSeek request: successful; response passed the application's validation.")
    print("Meal-boundary check: Jollof rice and tomato chicken soup were returned as two preparations.")
    return names


def main():
    if not VERCEL_BYPASS_SECRET:
        raise RuntimeError("The temporary Preview access secret is not configured.")

    oidc = github_oidc_token()
    user_id = None
    try:
        user_id, access_token = create_test_user(oidc)
        wait_for_preview(access_token)
        names = run_one_deepseek_request(access_token)
        print("Validated preparations: " + " | ".join(names))
        print("Single-request Ahuva Preview validation passed.")
    finally:
        if user_id:
            cleanup_test_user(oidc, user_id)


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Ahuva Preview validation failed: {error}", file=sys.stderr)
        sys.exit(1)
