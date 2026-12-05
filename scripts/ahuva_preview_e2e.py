#!/usr/bin/env python3
"""Authenticated, synthetic end-to-end validation of the non-production Ahuva Preview."""

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

OIDC_AUDIENCE = "sanctos-ahuva-e2e"
PREVIEW_BASE_URL = os.environ["PREVIEW_BASE_URL"].rstrip("/")
SUPABASE_E2E_AUTH_URL = os.environ["SUPABASE_E2E_AUTH_URL"]


class ApiError(RuntimeError):
    def __init__(self, status, payload):
        self.status = status
        self.payload = payload
        message = payload.get("error") if isinstance(payload, dict) else str(payload)
        super().__init__(f"HTTP {status}: {message or 'request failed'}")


def json_request(url, method="GET", payload=None, bearer=None, timeout=60):
    data = None if payload is None else json.dumps(payload).encode("utf-8")
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    if bearer:
        headers["Authorization"] = "Bearer " + bearer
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
            payload_out = {"error": raw[:300]}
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
        raise RuntimeError("The non-production test identity could not be created.")
    token = result["accessToken"]
    print("::add-mask::" + token)
    return result["userId"], token


def cleanup_test_user(oidc, user_id):
    json_request(SUPABASE_E2E_AUTH_URL, "POST", {"stage": "cleanup", "userId": user_id}, oidc, timeout=30)


def wait_for_preview(access_token):
    url = PREVIEW_BASE_URL + "/api/kitchen/session"
    last_error = None
    for attempt in range(1, 61):
        try:
            result = json_request(url, bearer=access_token, timeout=20)
            if "session" in result:
                print("Preview is responding with the Gate B authenticated session.")
                return
        except ApiError as error:
            last_error = error
            if error.status in (401, 403):
                raise RuntimeError("Preview authentication was rejected. Check deployment protection and Gate B environment alignment.") from error
            if error.status not in (404, 429, 500, 502, 503, 504):
                raise
        except Exception as error:  # network/build warm-up
            last_error = error
        if attempt % 6 == 0:
            print(f"Waiting for the branch Preview to become ready ({attempt}/60).")
        time.sleep(10)
    raise RuntimeError(f"Preview did not become ready within ten minutes: {last_error}")


def run_e2e(access_token):
    meal_description = "Rice with vegetable soup and grilled chicken"
    meal = json_request(
        PREVIEW_BASE_URL + "/api/kitchen",
        "POST",
        {"description": meal_description, "consent": True},
        access_token,
        timeout=45,
    )
    if meal.get("status") != "ready" or not isinstance(meal.get("preparations"), list) or not meal["preparations"]:
        raise RuntimeError("DeepSeek meal understanding did not return a usable preparation breakdown.")
    print(f"DeepSeek meal understanding: ready; {len(meal['preparations'])} preparation(s).")

    assistant_request = {
        "consent": True,
        "description": meal_description,
        "mode": "ahuvas-way",
        "servings": "2",
        "action": "meal_review",
        "preparations": [
            {
                "name": "Rice",
                "intendedUse": "single_occasion",
                "portionContext": "Two servings",
                "sodiumUse": "Not specified",
                "cookingFat": "Not specified",
                "ingredients": [{"name": "rice", "amount": "200 g", "preparationState": "raw"}],
            },
            {
                "name": "Vegetable soup",
                "intendedUse": "single_occasion",
                "portionContext": "Two servings",
                "sodiumUse": "Not specified",
                "cookingFat": "Not specified",
                "ingredients": [
                    {"name": "spinach", "amount": "100 g", "preparationState": "raw"},
                    {"name": "tomato", "amount": "100 g", "preparationState": "raw"},
                    {"name": "onion", "amount": "50 g", "preparationState": "raw"},
                ],
            },
            {
                "name": "Grilled chicken",
                "intendedUse": "single_occasion",
                "portionContext": "Two servings",
                "sodiumUse": "Not specified",
                "cookingFat": "Not specified",
                "ingredients": [{"name": "chicken breast", "amount": "200 g", "preparationState": "raw"}],
            },
        ],
        "conversation": [],
    }
    assistant = json_request(
        PREVIEW_BASE_URL + "/api/kitchen/assist",
        "POST",
        assistant_request,
        access_token,
        timeout=60,
    )
    if assistant.get("status") not in ("ready", "needs_clarification") or not isinstance(assistant.get("assistantMessage"), str):
        raise RuntimeError("DeepSeek Cooking assistance did not return a valid response.")
    if assistant["status"] == "ready" and not isinstance(assistant.get("plan"), dict):
        raise RuntimeError("A ready Ahuva Cooking response did not include its validated plan.")
    if assistant["status"] == "needs_clarification" and len(assistant.get("questions", [])) != 1:
        raise RuntimeError("Ahuva did not return exactly one clarification question.")
    print(f"DeepSeek Cooking assistance: {assistant['status']}.")

    food_query = urllib.parse.urlencode({
        "name": "Chicken breast tenders, breaded",
        "preparationState": "cooked",
    })
    candidates = json_request(
        PREVIEW_BASE_URL + "/api/kitchen/food-search?" + food_query,
        bearer=access_token,
        timeout=30,
    ).get("candidates", [])
    candidate = next(
        (item for item in candidates if item.get("canonicalName") == "Chicken breast tenders, breaded, cooked"),
        None,
    )
    if candidate is None:
        raise RuntimeError("The expected verified CNF food record was not available in the Preview search.")

    nutrition = json_request(
        PREVIEW_BASE_URL + "/api/kitchen/nutrition/calculate",
        "POST",
        {
            "servings": "2",
            "ingredientUses": [{
                "id": "ahuva-e2e-ingredient-1",
                "foodRecordId": candidate["id"],
                "amount": "100 g",
                "preparationState": "cooked",
            }],
        },
        access_token,
        timeout=30,
    ).get("assessment")
    if not nutrition or nutrition.get("status") != "complete" or len(nutrition.get("nutrients", [])) != 7:
        raise RuntimeError("Deterministic nutrition did not return all seven verified nutrient totals.")
    print("Pot Math: complete; seven source-backed nutrient totals and per-serving calculation.")

    grocery = json_request(
        PREVIEW_BASE_URL + "/api/kitchen/grocery",
        "POST",
        {"displayName": "Ahuva E2E pantry handoff", "quantity": None, "unitCode": None},
        access_token,
        timeout=30,
    )
    grocery_id = grocery.get("itemId")
    if not grocery_id:
        raise RuntimeError("The grocery list did not create a test item.")

    completed = json_request(
        PREVIEW_BASE_URL + "/api/kitchen/grocery",
        "PATCH",
        {"itemId": grocery_id},
        access_token,
        timeout=30,
    )
    if completed.get("ok") is not True or not completed.get("pantryItemId"):
        raise RuntimeError("Marking a grocery item purchased did not add it to Pantry.")

    grocery_list = json_request(PREVIEW_BASE_URL + "/api/kitchen/grocery", bearer=access_token, timeout=30)
    purchased = next((item for item in grocery_list.get("items", []) if item.get("id") == grocery_id), None)
    if not purchased or purchased.get("is_purchased") is not True:
        raise RuntimeError("The purchased grocery item was not persisted.")

    pantry = json_request(PREVIEW_BASE_URL + "/api/kitchen/pantry", bearer=access_token, timeout=30)
    if not any(item.get("id") == completed["pantryItemId"] for item in pantry.get("items", [])):
        raise RuntimeError("The purchased grocery item was not found in Pantry.")
    print("Grocery list: persisted; marking purchased created the Pantry entry.")

    session_payload = {
        "mealDescription": meal_description,
        "mealName": "Ahuva E2E sample meal",
        "servings": 2,
        "activeScreen": "plan",
        "planSnapshot": {
            "schemaVersion": 1,
            "mealDescription": meal_description,
            "servings": "2",
            "preparations": [
                {
                    "id": "ahuva-e2e-preparation-rice",
                    "name": "Rice",
                    "intendedUse": "single_occasion",
                    "ingredients": [{"id": "ahuva-e2e-rice", "identityId": "ahuva-e2e-rice", "name": "rice", "amount": "200 g", "preparationState": "raw"}],
                    "ingredientDraft": "",
                    "amountDraft": "",
                    "sodiumUse": "Not specified",
                    "cookingFat": "Not specified",
                    "portionContext": "Two servings",
                },
                {
                    "id": "ahuva-e2e-preparation-soup",
                    "name": "Vegetable soup",
                    "intendedUse": "single_occasion",
                    "ingredients": [{"id": "ahuva-e2e-spinach", "identityId": "ahuva-e2e-spinach", "name": "spinach", "amount": "100 g", "preparationState": "raw"}],
                    "ingredientDraft": "",
                    "amountDraft": "",
                    "sodiumUse": "Not specified",
                    "cookingFat": "Not specified",
                    "portionContext": "Two servings",
                },
            ],
            "stage": "review",
            "reviewedInSession": True,
            "aiMessage": "",
            "aiAmbiguities": [],
            "assistantMode": "ahuvas-way",
            "assistantResponse": None,
        },
        "contextPayload": {"testRun": "synthetic-non-production"},
        "sessionId": None,
        "expectedRevision": None,
        "saveRecipe": True,
        "recipeTitle": "Ahuva E2E sample meal",
    }
    saved = json_request(
        PREVIEW_BASE_URL + "/api/kitchen/session",
        "POST",
        session_payload,
        access_token,
        timeout=30,
    )
    if saved.get("ok") is not True or not saved.get("session_id") or not saved.get("saved_recipe_id"):
        raise RuntimeError("The Cooking session or Saved Meal could not be saved.")

    restored = json_request(PREVIEW_BASE_URL + "/api/kitchen/session", bearer=access_token, timeout=30)
    if not restored.get("session") or restored["session"].get("id") != saved["session_id"]:
        raise RuntimeError("The saved Cooking session could not be restored.")
    saved_recipe = json_request(
        PREVIEW_BASE_URL + "/api/kitchen/session?recipeId=" + urllib.parse.quote(saved["saved_recipe_id"]),
        bearer=access_token,
        timeout=30,
    )
    if saved_recipe.get("savedRecipe", {}).get("id") != saved["saved_recipe_id"]:
        raise RuntimeError("The Saved Meal could not be reopened.")
    print("Cooking session: saved and restored; Saved Meal: created and reopened.")
    print("Ahuva Preview end-to-end validation passed.")


def main():
    oidc = github_oidc_token()
    user_id = None
    try:
        user_id, access_token = create_test_user(oidc)
        wait_for_preview(access_token)
        run_e2e(access_token)
    finally:
        if user_id:
            cleanup_test_user(oidc, user_id)
            print("Synthetic Gate B test account removed.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Ahuva Preview end-to-end validation failed: {error}", file=sys.stderr)
        sys.exit(1)
