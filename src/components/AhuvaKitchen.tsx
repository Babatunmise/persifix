"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  createSharedIngredientAssignments,
  splitPreparationName,
} from "@/lib/ahuva/meal-understanding.mjs";
import { validateCookingSession } from "@/lib/ahuva/cooking-session.mjs";
import { supabase } from "@/supabase";
import { restoreSavedMealSnapshot } from "@/lib/ahuva/saved-meal.mjs";
import { normalizePreparationUseIntent } from "@/lib/ahuva/preparation-lifecycle.mjs";
import { identifyExplicitPreparationUse } from "@/lib/ahuva/preparation-lifecycle-understanding.mjs";
import { answerAmbiguity, areAmbiguitiesResolved, createAmbiguityReview, MANUAL_AMBIGUITY_REVIEW } from "@/lib/ahuva/ambiguity-review.mjs";
import { mealUnderstandingErrorMessage } from "@/lib/ahuva/meal-understanding-errors.mjs";
import { createManualPreparationDraft } from "@/lib/ahuva/meal-decomposition.mjs";
import {
  hasGenericCookingFat,
  hasUnquantifiedSodiumSource,
} from "@/lib/ahuva/clinical-clarification.mjs";

type Ingredient = {
  id: string;
  identityId: string;
  name: string;
  amount: string;
  preparationState?: "raw" | "cooked" | "processed" | "prepared";
  foodRecordId?: string;
  foodRecordName?: string;
};

type Preparation = {
  id: string;
  intendedUse: "single_occasion" | "extended_use" | "undecided" | null;
  name: string;
  ingredients: Ingredient[];
  ingredientDraft: string;
  amountDraft: string;
  sodiumUse: string;
  cookingFat: string;
  portionContext: string;
};

type AiAmbiguity = { id: string; description: string; question: string; options: string[]; answer: string | null };
type CookingAction = "meal_review" | "improve" | "guided_cooking" | "follow_up";
type AssistantTurn = { role: "user" | "assistant"; content: string };
type AssistantResponse = {
  status: "ready" | "needs_clarification";
  assistantMessage: string;
  interpretation: string;
  questions: string[];
  recommendations: { title: string; detail: string }[];
  plan: null | { servings: string; preparation: string[]; ingredients: { name: string; amount: string; availability: "available" | "missing" | "optional" }[] };
  preparationGuidance: Array<{ preparationId: string; preparationName: string; intendedUse: "single_occasion" | "extended_use" | "undecided"; status: "ready" | "needs_clarification"; assistantMessage: string; questions: string[]; recommendations: { title: string; detail: string }[]; plan: null | { servings: string; preparation: string[]; ingredients: { name: string; amount: string; availability: "available" | "missing" | "optional" }[] } }>;
};
type FoodCandidate = { id: string; canonicalName: string; preparationState: "raw" | "cooked" | "processed" | "prepared"; foodGroup: string | null; sourceRecordId: string };
type NutritionAssessment = {
  status: string;
  servings: number | null;
  source: { name: string; version: string; attribution: string };
  nutrients: Array<{ nutrientName: string; total: number | null; unit: string | null; perServing: number | null; status: string; issue?: string }>;
  matchedFoods: Array<{ ingredientId: string; canonicalName: string; preparationState: string }>;
};
type Stage = "entry" | "review" | "ingredients" | "proportions" | "clarification" | "assistant";

function makePreparation(name: string, id: string, intendedUse: Preparation["intendedUse"] = null): Preparation {
  return {
    id,
    name,
    intendedUse,
    ingredients: [],
    ingredientDraft: "",
    amountDraft: "",
    sodiumUse: "",
    cookingFat: "",
    portionContext: "",
  };
}

export default function AhuvaKitchen() {
  const [mealDescription, setMealDescription] = useState("");
  const [servings, setServings] = useState("");
  const [aiConsent, setAiConsent] = useState(false);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiMessage, setAiMessage] = useState("");
  const [aiAmbiguities, setAiAmbiguities] = useState<AiAmbiguity[]>([]);
  const [preparations, setPreparations] = useState<Preparation[]>([]);
  const [stage, setStage] = useState<Stage>("entry");
  const [reviewedInSession, setReviewedInSession] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [assistantMode, setAssistantMode] = useState<"your-way" | "ahuvas-way">("your-way");
  const [assistantConsent, setAssistantConsent] = useState(false);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [assistantResponse, setAssistantResponse] = useState<AssistantResponse | null>(null);
  const [assistantConversation, setAssistantConversation] = useState<AssistantTurn[]>([]);
  const [assistantFollowUp, setAssistantFollowUp] = useState("");
  const assistantEnabled = process.env.NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED === "true";
  const [sharedIngredientDraft, setSharedIngredientDraft] = useState("");
  const [sharedPreparationIds, setSharedPreparationIds] = useState<string[]>([]);
  const [splitDraft, setSplitDraft] = useState<{ preparationId: string; first: string; second: string } | null>(null);
  const idCounter = useRef(0);
  const nutritionRequestVersion = useRef(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionRevision, setSessionRevision] = useState<number | null>(null);
  const [isSavingSession, setIsSavingSession] = useState(false);
  const [sessionSaveMessage, setSessionSaveMessage] = useState<string | null>(null);
  const [sessionSaveError, setSessionSaveError] = useState<string | null>(null);
  const [pendingResume, setPendingResume] = useState<{
    id: string;
    revision: number;
    plan_snapshot: Record<string, unknown>;
  } | null>(null);
  const [foodSearchResults, setFoodSearchResults] = useState<Record<string, FoodCandidate[]>>({});
  const [foodSearchErrors, setFoodSearchErrors] = useState<Record<string, string>>({});
  const [foodSearchLoadingId, setFoodSearchLoadingId] = useState<string | null>(null);
  const [nutritionAssessment, setNutritionAssessment] = useState<NutritionAssessment | null>(null);
  const [nutritionLoading, setNutritionLoading] = useState(false);
  const [nutritionError, setNutritionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function findResumableSession() {
      const savedRecipeId = new URLSearchParams(window.location.search).get("recipeId");
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session?.access_token) return;

        const endpoint = savedRecipeId
          ? "/api/kitchen/session?recipeId=" + encodeURIComponent(savedRecipeId)
          : "/api/kitchen/session";
        const response = await fetch(endpoint, {
          headers: { Authorization: "Bearer " + data.session.access_token },
        });
        if (!response.ok) {
          if (active && savedRecipeId) setSessionSaveError("This saved meal could not be loaded. It may have been removed.");
          return;
        }
        const payload = await response.json();

        if (savedRecipeId) {
          const snapshot = payload?.savedRecipe?.recipe_snapshot;
          const preparationsToRestore = snapshot?.preparations;
          if (
            !snapshot ||
            snapshot.schemaVersion !== 1 ||
            typeof snapshot.mealDescription !== "string" ||
            !Array.isArray(preparationsToRestore) ||
            !validateCookingSession(preparationsToRestore).valid
          ) {
            if (active) setSessionSaveError("This saved meal needs review before it can be reused.");
            return;
          }
          const restored = restoreSavedMealSnapshot(snapshot, payload.savedRecipe.title);
          if (!restored || !active) {
            if (active) setSessionSaveError("This saved meal could not be restored safely.");
            return;
          }

          setMealDescription(restored.mealDescription);
          setServings(restored.servings);
          setPreparations(restored.preparations as Preparation[]);
          setStage("review");
          setReviewedInSession(false);
          setPendingResume(null);
          setSessionId(null);
          setSessionRevision(null);
          setAiConsent(false);
          setAssistantConsent(false);
          setAiError(null);
          setAiMessage("");
          setAiAmbiguities([]);
          setAssistantMode("your-way");
          setAssistantResponse(null);
          setAssistantConversation([]);
          setAssistantFollowUp("");
          setAssistantError(null);
          setNutritionLoading(false);
          setNutritionAssessment(null);
          setNutritionError(null);
          setFoodSearchResults({});
          setFoodSearchErrors({});
          setFoodSearchLoadingId(null);
          setReviewError(null);
          setSessionSaveError(null);
          setSessionSaveMessage("Saved meal loaded as a new Cooking session. Review the ingredients and amounts before continuing.");
          window.history.replaceState({}, "", window.location.pathname);
          idCounter.current = 1000;
          return;
        }

        const saved = payload?.session;
        if (
          active &&
          saved &&
          typeof saved.id === "string" &&
          Number.isInteger(saved.revision) &&
          saved.plan_snapshot &&
          typeof saved.plan_snapshot === "object" &&
          saved.plan_snapshot.schemaVersion === 1 &&
          typeof saved.plan_snapshot.mealDescription === "string" &&
          Array.isArray(saved.plan_snapshot.preparations)
        ) {
          setPendingResume({
            id: saved.id,
            revision: saved.revision,
            plan_snapshot: saved.plan_snapshot as Record<string, unknown>,
          });
        }
      } catch {
        if (active && savedRecipeId) {
          setSessionSaveError("This saved meal could not be loaded. Please try again.");
        }
        // Session recovery is optional; never block a new cooking session.
      }
    }
    void findResumableSession();
    return () => { active = false; };
  }, []);

  function restoreCookingSession() {
    if (!pendingResume) return;
    const snapshot = pendingResume.plan_snapshot;
    const restoredPreparations = snapshot.preparations;
    if (!Array.isArray(restoredPreparations) || restoredPreparations.length === 0) return;
    setMealDescription(String(snapshot.mealDescription ?? ""));
    setServings(String(snapshot.servings ?? ""));
    setPreparations(restoredPreparations as Preparation[]);
    setAiMessage(typeof snapshot.aiMessage === "string" ? snapshot.aiMessage : "");
    setAiAmbiguities(Array.isArray(snapshot.aiAmbiguities) ? snapshot.aiAmbiguities as AiAmbiguity[] : []);
    setAssistantMode(snapshot.assistantMode === "ahuvas-way" ? "ahuvas-way" : "your-way");
    setAssistantResponse(snapshot.assistantResponse && typeof snapshot.assistantResponse === "object"
      ? snapshot.assistantResponse as AssistantResponse
      : null);
    const restoredStage = snapshot.stage;
    setStage(["review", "ingredients", "proportions", "clarification", "assistant"].includes(String(restoredStage))
      ? restoredStage as Stage
      : "review");
    setReviewedInSession(snapshot.reviewedInSession === true);
    setSessionId(pendingResume.id);
    setSessionRevision(pendingResume.revision);
    setPendingResume(null);
    setSessionSaveMessage("Your previous Cooking session has been restored.");
    idCounter.current = 1000;
  }

  async function saveCookingSession(saveRecipe: boolean) {
    if (!mealDescription.trim() || preparations.length === 0 || isSavingSession) return;
    setIsSavingSession(true);
    setSessionSaveError(null);
    setSessionSaveMessage(null);
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session?.access_token) {
        throw new Error("Please sign in again before saving this Cooking session.");
      }
      const activeScreen = stage === "assistant"
        ? "cook"
        : stage === "entry"
          ? "home"
          : stage === "review"
            ? "conversation"
            : "plan";
      const planSnapshot = {
        schemaVersion: 1,
        mealDescription: mealDescription.trim(),
        servings: servings.trim(),
        preparations: preparations.map(({ ingredientDraft, amountDraft, ...preparation }) => ({
          ...preparation,
          ingredientDraft: "",
          amountDraft: "",
        })),
        stage,
        reviewedInSession,
        aiMessage,
        aiAmbiguities,
        assistantMode,
        assistantResponse,
      };
      const response = await fetch("/api/kitchen/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({
          sessionId,
          expectedRevision: sessionRevision,
          mealDescription: mealDescription.trim(),
          mealName: preparations.length === 1 ? preparations[0].name : mealDescription.trim().slice(0, 160),
          servings: /^(?:[1-9]|1[0-9]|20)$/.test(servings.trim()) ? Number(servings.trim()) : null,
          activeScreen,
          planSnapshot,
          contextPayload: { schemaVersion: 1, stage },
          saveRecipe,
          recipeTitle: saveRecipe
            ? (preparations.length === 1 ? preparations[0].name : mealDescription.trim().slice(0, 120))
            : null,
        }),
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true || typeof result.session_id !== "string") {
        throw new Error(typeof result?.error === "string" ? result.error : "Ahuva could not save this session. Your work remains on screen.");
      }
      setSessionId(result.session_id);
      setSessionRevision(Number.isInteger(result.revision) ? result.revision : null);
      setSessionSaveMessage(saveRecipe ? "Your meal is saved in Saved Meals." : "Your Cooking session is saved. You can resume it later.");
    } catch (error) {
      setSessionSaveError(error instanceof Error ? error.message : "Ahuva could not save this session.");
    } finally {
      setIsSavingSession(false);
    }
  }

  const newId = () => {
    idCounter.current += 1;
    return `ahuva-item-${idCounter.current}`;
  };

  function invalidateReview() {
    setReviewedInSession(false);
    setReviewError(null);
    setAssistantConsent(false);
    setAssistantResponse(null);
    setAssistantConversation([]);
    setAssistantFollowUp("");
    setAssistantError(null);
    nutritionRequestVersion.current += 1;
    setNutritionLoading(false);
    setNutritionAssessment(null);
    setNutritionError(null);
  }

  function reviewMealDetails() {
    if (!allAmbiguitiesResolved) {
      invalidateReview();
      setReviewError("Please answer each Ahuva clarification or choose to review the preparation list yourself.");
      return;
    }
    const validation = validateCookingSession(preparations);
    if (!validation.valid) {
      invalidateReview();
      setReviewError("Ahuva could not validate these meal details. Please check the preparation and ingredient names.");
      return;
    }
    setReviewError(null);
    setReviewedInSession(true);
  }

  const canContinue = mealDescription.trim().length > 0;
  const ingredientCount = useMemo(
    () =>
      preparations.reduce(
        (total, preparation) => total + preparation.ingredients.length,
        0,
      ),
    [preparations],
  );

  const allPreparationsNamed =
    preparations.length > 0 &&
    preparations.every((preparation) => preparation.name.trim().length > 0);

  const preparationsNeedingUseClarification = preparations.filter((preparation) => preparation.intendedUse === null);
  const allAmbiguitiesResolved = areAmbiguitiesResolved(aiAmbiguities);

  const preparationsNeedingClarification = preparations.filter(
    (preparation) =>
      hasUnquantifiedSodiumSource(preparation) ||
      hasGenericCookingFat(preparation),
  );

  async function beginMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue || !aiConsent || isInterpreting) return;
    setIsInterpreting(true);
    setAiError(null);
    setAiConsent(false);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !data.session?.access_token) {
        throw new Error("Please sign in again before asking Ahuva to understand your meal.");
      }

      const response = await fetch("/api/kitchen", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ description: mealDescription.trim(), consent: true }),
      });
      let result: unknown;
      try {
        result = await response.json();
      } catch {
        throw new Error("Ahuva received an unreadable response. Your meal description is still here; please try again.");
      }
      if (!response.ok || !result || typeof result !== "object") {
        const message = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "Ahuva could not understand the meal just now. Please try again.";
        throw new Error(message);
      }

      const payload = result as {
        status?: string;
        message?: string;
        preparations?: Array<{ name?: string }>;
        ambiguities?: Array<{ description?: string; question?: string; options?: string[] }>;
      };
      if (
        payload.status !== "ready" ||
        !Array.isArray(payload.preparations) ||
        payload.preparations.length < 1 ||
        payload.preparations.length > 8 ||
        payload.preparations.some((item) => !item || typeof item.name !== "string" || !item.name.trim())
      ) {
        throw new Error("Ahuva could not validate its interpretation. Please try describing the meal another way.");
      }

      setPreparations(payload.preparations.map((item) => {
        const name = item.name!.trim();
        const intendedUse = identifyExplicitPreparationUse(mealDescription, name);
        return makePreparation(name, newId(), intendedUse);
      }));
      setAiMessage(typeof payload.message === "string" ? payload.message : "Here is how I understood your meal.");
      setAiAmbiguities(createAmbiguityReview(payload.ambiguities));
      setSharedIngredientDraft("");
      setSharedPreparationIds([]);
      invalidateReview();
      setStage("review");
    } catch (error) {
      setAiError(mealUnderstandingErrorMessage(error));
    } finally {
      setIsInterpreting(false);
    }
  }

  function continueManually() {
    const draft = createManualPreparationDraft(mealDescription);
    const manualPreparations = draft.value?.preparations;
    if (!draft.ok || !manualPreparations) return;

    setPreparations(manualPreparations.map(({ name }) => makePreparation(name, newId())));
    setAiMessage("Let's organise your meal together. You can split this description into separate preparations or add them yourself.");
    setAiAmbiguities([]);
    setSharedIngredientDraft("");
    setSharedPreparationIds([]);
    setAiError(null);
    invalidateReview();
    setStage("review");
  }

  async function askCookingAssistant(action: CookingAction, followUpText = "") {
    if (!assistantEnabled || !assistantConsent || assistantLoading || !reviewedInSession) return;
    if (servings.trim() && !/^(?:[1-9]|1[0-9]|20|8\+)$/.test(servings.trim())) {
      setAssistantError("Enter a serving count from 1 to 20, or 8+, or leave it blank.");
      return;
    }
    if (action === "follow_up" && !followUpText.trim()) return;

    if (preparations.length > 8 || preparations.some((preparation) => preparation.ingredients.length > 30)) {
      setAssistantError("This meal contains more preparation or ingredient detail than Ahuva can send in one request. Reduce the list or split the work.");
      return;
    }

    const nextConversation: AssistantTurn[] = action === "follow_up"
      ? [...assistantConversation, { role: "user" as const, content: followUpText.trim() }]
      : assistantConversation;

    if (nextConversation.length > 8) {
      setAssistantError("This conversation has reached its context limit. Start a new Cooking session to continue.");
      return;
    }

    setAssistantLoading(true);
    setAssistantError(null);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !data.session?.access_token) {
        throw new Error("Please sign in again before continuing with Ahuva. Your meal details are still here.");
      }

      const response = await fetch("/api/kitchen/assist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({
          consent: true,
          description: mealDescription.trim(),
          mode: assistantMode,
          servings: servings.trim() || null,
          action,
          preparations: preparations.map((preparation) => ({
            id: preparation.id,
            name: preparation.name,
            intendedUse: preparation.intendedUse,
            portionContext: preparation.portionContext,
            sodiumUse: preparation.sodiumUse,
            cookingFat: preparation.cookingFat,
            ingredients: preparation.ingredients.map((ingredient) => ({
              name: ingredient.name,
              amount: ingredient.amount,
              preparationState: ingredient.preparationState,
            })),
          })),
          conversation: nextConversation,
        }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error("Ahuva returned an unreadable response. Your meal is still here; please try again.");
      }

      if (!response.ok) {
        const message = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "Ahuva could not complete that cooking response. Please try again.";
        throw new Error(message);
      }

      if (
        !payload ||
        typeof payload !== "object" ||
        !("status" in payload) ||
        (payload.status !== "ready" && payload.status !== "needs_clarification") ||
        !("assistantMessage" in payload) ||
        typeof payload.assistantMessage !== "string" ||
        !("questions" in payload) ||
        !Array.isArray(payload.questions) ||
        !("recommendations" in payload) ||
        !Array.isArray(payload.recommendations)
      ) {
        throw new Error("Ahuva could not validate the cooking response. Please try again.");
      }

      const result = payload as AssistantResponse;
      setAssistantResponse(result);
      setAssistantConversation([...nextConversation, { role: "assistant" as const, content: result.assistantMessage }].slice(-8));
      if (action === "follow_up") setAssistantFollowUp("");
    } catch (error) {
      setAssistantError(error instanceof Error ? error.message : "Ahuva is temporarily unavailable. Your meal details are still here.");
    } finally {
      setAssistantConsent(false);
      setAssistantLoading(false);
    }
  }

  function updatePreparation(id: string, name: string) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === id ? { ...preparation, name } : preparation,
      ),
    );
    invalidateReview();
  }

  function addPreparation() {
    const preparationId = newId();
    setPreparations((current) => [
      ...current,
      makePreparation("", preparationId),
    ]);
    invalidateReview();
  }

  function removePreparation(id: string) {
    setPreparations((current) =>
      current.filter((preparation) => preparation.id !== id),
    );
    setSharedPreparationIds((current) => current.filter((item) => item !== id));
    invalidateReview();
  }

  function beginSplitPreparation(id: string) {
    const preparation = preparations.find((item) => item.id === id);
    if (!preparation) return;
    const splitNames = splitPreparationName(preparation.name);
    if (!splitNames) return;
    setSplitDraft({
      preparationId: id,
      first: splitNames[0],
      second: splitNames[1],
    });
  }

  function confirmSplitPreparation() {
    if (!splitDraft || !splitDraft.first.trim() || !splitDraft.second.trim()) return;
    const secondPreparationId = newId();
    setPreparations((current) => {
      const index = current.findIndex((item) => item.id === splitDraft.preparationId);
      if (index < 0) return current;
      const preparation = current[index];
      const first = { ...preparation, name: splitDraft.first.trim() };
      const second = makePreparation(splitDraft.second.trim(), secondPreparationId);
      const next = [...current];
      next.splice(index, 1, first, second);
      return next;
    });
    setSplitDraft(null);
    invalidateReview();
  }

  function addIngredient(preparationId: string) {
    const newIngredientId = newId();
    setPreparations((current) =>
      current.map((preparation) => {
        if (preparation.id !== preparationId) return preparation;
        const name = preparation.ingredientDraft.trim();
        const amount = preparation.amountDraft.trim();
        if (!name) return preparation;

        const existingIndex = preparation.ingredients.findIndex(
          (ingredient) =>
            ingredient.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
        );

        let ingredients = preparation.ingredients;
        if (existingIndex >= 0) {
          ingredients = ingredients.map((ingredient, index) =>
            index === existingIndex && !ingredient.amount && amount
              ? { ...ingredient, amount }
              : ingredient,
          );
        } else {
          ingredients = [...ingredients, { id: newIngredientId, identityId: newIngredientId, name, amount }];
        }

        return {
          ...preparation,
          ingredients,
          ingredientDraft: "",
          amountDraft: "",
        };
      }),
    );
    invalidateReview();
  }

  function addSharedIngredient() {
    const assignments = createSharedIngredientAssignments(
      sharedIngredientDraft,
      sharedPreparationIds,
    );
    if (assignments.length === 0) return;

    const sharedIdentityId = newId();
    const assignmentsWithIds = assignments.map((assignment) => ({
      ...assignment,
      id: newId(),
      identityId: sharedIdentityId,
    }));

    setPreparations((current) =>
      current.map((preparation) => {
        const assignment = assignmentsWithIds.find(
          (item) => item.preparationId === preparation.id,
        );
        if (!assignment) return preparation;

        const alreadyPresent = preparation.ingredients.some(
          (ingredient) =>
            ingredient.name.trim().toLocaleLowerCase() ===
            assignment.name.toLocaleLowerCase(),
        );
        if (alreadyPresent) {
          return {
            ...preparation,
            ingredients: preparation.ingredients.map((ingredient) =>
              ingredient.name.trim().toLocaleLowerCase() === assignment.name.toLocaleLowerCase()
                ? { ...ingredient, identityId: assignment.identityId }
                : ingredient,
            ),
          };
        }

        return {
          ...preparation,
          ingredients: [
            ...preparation.ingredients,
            { id: assignment.id, identityId: assignment.identityId, name: assignment.name, amount: "" },
          ],
        };
      }),
    );
    setSharedIngredientDraft("");
    setSharedPreparationIds([]);
    invalidateReview();
  }

  function updateIngredientName(preparationId: string, ingredientId: string, name: string) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId
          ? {
              ...preparation,
              ingredients: preparation.ingredients.map((ingredient) =>
                ingredient.id === ingredientId
                  ? { ...ingredient, name, foodRecordId: undefined, foodRecordName: undefined }
                  : ingredient,
              ),
            }
          : preparation,
      ),
    );
    setFoodSearchResults((current) => {
      const next = { ...current };
      delete next[ingredientId];
      return next;
    });
    invalidateReview();
  }

  function updateIngredientAmount(
    preparationId: string,
    ingredientId: string,
    amount: string,
  ) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId
          ? {
              ...preparation,
              ingredients: preparation.ingredients.map((ingredient) =>
                ingredient.id === ingredientId ? { ...ingredient, amount } : ingredient,
              ),
            }
          : preparation,
      ),
    );
    invalidateReview();
  }

  function updateIngredientPreparationState(
    preparationId: string,
    ingredientId: string,
    preparationState: Ingredient["preparationState"],
  ) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId
          ? {
              ...preparation,
              ingredients: preparation.ingredients.map((ingredient) =>
                ingredient.id === ingredientId
                  ? { ...ingredient, preparationState, foodRecordId: undefined, foodRecordName: undefined }
                  : ingredient,
              ),
            }
          : preparation,
      ),
    );
    setFoodSearchResults((current) => { const next = { ...current }; delete next[ingredientId]; return next; });
    setFoodSearchErrors((current) => { const next = { ...current }; delete next[ingredientId]; return next; });
    invalidateReview();
  }

  function removeIngredient(preparationId: string, ingredientId: string) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId
          ? {
              ...preparation,
              ingredients: preparation.ingredients.filter(
                (ingredient) => ingredient.id !== ingredientId,
              ),
            }
          : preparation,
      ),
    );
    invalidateReview();
  }

  function updateClarification(
    preparationId: string,
    field: "sodiumUse" | "cookingFat",
    value: string,
  ) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId
          ? { ...preparation, [field]: value }
          : preparation,
      ),
    );
    invalidateReview();
  }

  function updateAmbiguityAnswer(ambiguityId: string, answer: string) {
    setAiAmbiguities((current) => answerAmbiguity(current, ambiguityId, answer));
    invalidateReview();
  }

  function updatePreparationUseIntent(preparationId: string, value: string) {
    const intendedUse = normalizePreparationUseIntent(value);
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId ? { ...preparation, intendedUse } : preparation,
      ),
    );
    invalidateReview();
  }

  function updatePortionContext(preparationId: string, value: string) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId
          ? { ...preparation, portionContext: value }
          : preparation,
      ),
    );
    invalidateReview();
  }

  async function findFoodMatches(preparationId: string, ingredientId: string) {
    const preparation = preparations.find((item) => item.id === preparationId);
    const ingredient = preparation?.ingredients.find((item) => item.id === ingredientId);
    if (!ingredient) return;
    if (!ingredient.preparationState) {
      setFoodSearchErrors((current) => ({ ...current, [ingredientId]: "Choose a preparation state before matching this ingredient." }));
      return;
    }
    if (ingredient.name.trim().length < 2) {
      setFoodSearchErrors((current) => ({ ...current, [ingredientId]: "Enter a more specific ingredient name." }));
      return;
    }

    setFoodSearchLoadingId(ingredientId);
    setFoodSearchErrors((current) => ({ ...current, [ingredientId]: "" }));
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session?.access_token) throw new Error("Please sign in again to search verified food records.");
      const params = new URLSearchParams({ name: ingredient.name.trim(), preparationState: ingredient.preparationState });
      const response = await fetch("/api/kitchen/food-search?" + params.toString(), {
        headers: { Authorization: "Bearer " + data.session.access_token },
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(typeof payload?.error === "string" ? payload.error : "Verified food records could not be searched.");
      const candidates = Array.isArray(payload?.candidates) ? payload.candidates as FoodCandidate[] : [];
      setFoodSearchResults((current) => ({ ...current, [ingredientId]: candidates }));
      if (candidates.length === 0) {
        setFoodSearchErrors((current) => ({ ...current, [ingredientId]: "No matching verified food record was found. Try a more specific ingredient name." }));
      }
    } catch (error) {
      setFoodSearchErrors((current) => ({
        ...current,
        [ingredientId]: error instanceof Error ? error.message : "Food search is temporarily unavailable.",
      }));
    } finally {
      setFoodSearchLoadingId(null);
    }
  }

  function selectFoodMatch(preparationId: string, ingredientId: string, candidate: FoodCandidate) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId
          ? {
              ...preparation,
              ingredients: preparation.ingredients.map((ingredient) =>
                ingredient.id === ingredientId
                  ? { ...ingredient, foodRecordId: candidate.id, foodRecordName: candidate.canonicalName }
                  : ingredient,
              ),
            }
          : preparation,
      ),
    );
    setFoodSearchResults((current) => {
      const next = { ...current };
      delete next[ingredientId];
      return next;
    });
    setFoodSearchErrors((current) => {
      const next = { ...current };
      delete next[ingredientId];
      return next;
    });
    nutritionRequestVersion.current += 1;
    setNutritionLoading(false);
    setNutritionAssessment(null);
    setNutritionError(null);
  }

  async function calculateNutrition() {
    const ingredients = preparations.flatMap((preparation) =>
      preparation.ingredients.map((ingredient) => ({ ...ingredient, preparationName: preparation.name })),
    );
    if (ingredients.length === 0) {
      setNutritionError("Add ingredients before calculating nutrition.");
      return;
    }
    if (ingredients.some((ingredient) => !ingredient.foodRecordId || !ingredient.preparationState)) {
      setNutritionError("Select a verified food record and preparation state for every ingredient first.");
      return;
    }
    if (ingredients.some((ingredient) => !ingredient.amount.trim())) {
      setNutritionError("Add an edible weight for every ingredient, such as 120 g.");
      return;
    }

    const requestVersion = nutritionRequestVersion.current + 1;
    nutritionRequestVersion.current = requestVersion;
    setNutritionLoading(true);
    setNutritionError(null);
    setNutritionAssessment(null);
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session?.access_token) throw new Error("Please sign in again before calculating nutrition.");
      const response = await fetch("/api/kitchen/nutrition/calculate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + data.session.access_token,
        },
        body: JSON.stringify({
          servings: servings.trim(),
          ingredientUses: ingredients.map((ingredient) => ({
            id: ingredient.id,
            foodRecordId: ingredient.foodRecordId,
            amount: ingredient.amount,
            preparationState: ingredient.preparationState,
          })),
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload?.assessment) {
        throw new Error(typeof payload?.error === "string" ? payload.error : "Nutrition could not be calculated from the selected records.");
      }
      if (requestVersion === nutritionRequestVersion.current) setNutritionAssessment(payload.assessment as NutritionAssessment);
    } catch (error) {
      if (requestVersion === nutritionRequestVersion.current) {
        setNutritionError(error instanceof Error ? error.message : "Nutrition calculation is temporarily unavailable.");
      }
    } finally {
      if (requestVersion === nutritionRequestVersion.current) setNutritionLoading(false);
    }
  }

  function reset() {
    setSessionId(null);
    setSessionRevision(null);
    setSessionSaveMessage(null);
    setSessionSaveError(null);
    setPendingResume(null);
    setMealDescription("");
    setServings("");
    setAiMessage("");
    setAiAmbiguities([]);
    setAiError(null);
    setAiConsent(false);
    setAssistantConsent(false);
    setAssistantError(null);
    setAssistantResponse(null);
    setAssistantConversation([]);
    setAssistantFollowUp("");
    setAssistantMode("your-way");
    setPreparations([]);
    setStage("entry");
    invalidateReview();
    setSharedIngredientDraft("");
    setSharedPreparationIds([]);
    setFoodSearchResults({});
    setFoodSearchErrors({});
    setFoodSearchLoadingId(null);
    nutritionRequestVersion.current += 1;
    setNutritionLoading(false);
    setNutritionAssessment(null);
    setNutritionError(null);
    idCounter.current = 0;
  }

  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 pb-20 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">
            Kitchen Studio · Cooking
          </p>
          <h1 className="mt-1 font-serif text-3xl leading-none">Cooking</h1>
        </div>
        <span className="text-xs font-medium text-[#718477]">Ahuva</span>
      </header>

      <div className="mx-auto max-w-3xl pt-10 sm:pt-14">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718477]">
          Your meal, made better.
        </p>
        <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          Let’s start with what you want to prepare.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#68796E]">
          Tell Ahuva about the whole meal. If it includes several dishes, you can
          review each one separately. You stay in control.
        </p>

        {stage === "entry" && pendingResume && (
          <section className="mt-6 rounded-2xl border border-[#DCE4DA] bg-white p-4" aria-label="Resume previous Cooking session">
            <p className="text-sm font-semibold">You have a saved Cooking session.</p>
            <p className="mt-1 text-xs leading-5 text-[#718477]">Continue where you left off, or start a new meal.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={restoreCookingSession} className="rounded-full bg-[#183D30] px-4 py-2.5 text-xs font-semibold text-white">Resume session</button>
              <button type="button" onClick={() => setPendingResume(null)} className="rounded-full border border-[#DCE4DA] px-4 py-2.5 text-xs font-semibold text-[#526B5A]">Start fresh</button>
            </div>
          </section>
        )}

        {sessionSaveMessage && <p className="mt-4 text-sm text-[#315B49]" role="status">{sessionSaveMessage}</p>}
        {sessionSaveError && <p className="mt-4 text-sm text-red-700" role="alert">{sessionSaveError}</p>}

        {stage === "entry" && (
          <form
            onSubmit={beginMeal}
            className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7"
          >
            <label htmlFor="ahuva-meal" className="block text-sm font-semibold">
              What would you like to prepare?
            </label>
            <p className="mt-1 text-sm leading-6 text-[#718477]">
              Describe the complete meal in your own words. You don’t need to
              list every ingredient yet.
            </p>
            <textarea
              id="ahuva-meal"
              autoFocus
              rows={4}
              maxLength={1_200}
              value={mealDescription}
              onChange={(event) => setMealDescription(event.target.value)}
              placeholder="For example: Jollof rice, vegetable soup and grilled chicken."
              className="mt-4 w-full resize-y rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-4 text-[15px] leading-7 outline-none transition placeholder:text-[#9AA89D] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10"
            />
            <label className="mt-4 flex items-start gap-3 rounded-xl border border-[#E5EAE2] bg-[#F7F9F5] p-3 text-xs leading-5 text-[#68796E]">
              <input
                type="checkbox"
                checked={aiConsent}
                onChange={(event) => setAiConsent(event.target.checked)}
                className="mt-1"
              />
              <span>
                I agree to send only this meal description and a temporary random request ID to DeepSeek for meal understanding. The ID is not linked to my Sanctos account and is used to isolate this request’s provider cache. DeepSeek may process requests in China and its API documentation describes temporary disk caching. Its API-specific retention and training terms are not fully clear. No Sanctos profile or health records are sent. Do not include personal, medical, allergy or medication details.
              </span>
            </label>
            {aiError && <p role="alert" className="mt-3 text-sm text-red-700">{aiError}</p>}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={continueManually}
                disabled={!canContinue || isInterpreting}
                className="rounded-full border border-[#183D30]/20 px-5 py-3 text-sm font-semibold text-[#183D30] transition hover:bg-[#F1F5EF] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Set up preparations manually
              </button>
              <button
                type="submit"
                disabled={!canContinue || !aiConsent || isInterpreting}
                className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isInterpreting ? "Ahuva is understanding…" : "Understand my meal"} <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        )}

        {stage === "review" && (
          <section
            className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7"
            aria-labelledby="preparation-review-title"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">
                  Step 1 · Check the meal
                </p>
                <h3
                  id="preparation-review-title"
                  className="mt-2 font-serif text-2xl"
                >
                  Does this look right?
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#718477]">
                  {aiMessage || "Ahuva has interpreted your meal. Check the preparations below and correct anything that is not right."}
                </p>
                <p className="mt-2 text-xs leading-5 text-[#87958A]">
                  This is Ahuva’s proposed interpretation, not a confirmed record. You can rename, add, remove or split preparations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStage("entry")}
                className="text-sm font-semibold text-[#315B49] underline underline-offset-4"
              >
                Edit meal description
              </button>
            </div>
            {aiAmbiguities.length > 0 && (
              <div className="mt-5 space-y-4 rounded-2xl border border-[#E8DCC5] bg-[#FFFBF3] p-4">
                <div>
                  <p className="text-sm font-semibold text-[#6E5632]">Ahuva needs your help with a detail</p>
                  <p className="mt-1 text-xs leading-5 text-[#79694F]">Choose the interpretation that best matches what you mean, or review the preparation list yourself. Your answer does not automatically merge, split or rename dishes.</p>
                </div>
                {aiAmbiguities.map((item, index) => (
                  <fieldset key={item.id} className="rounded-xl border border-[#E8DCC5] bg-white p-3">
                    <legend className="px-1 text-xs font-semibold text-[#6E5632]">Question {index + 1}</legend>
                    <p className="text-sm leading-5 text-[#79694F]">{item.description}</p>
                    <p className="mt-2 text-sm font-medium text-[#6E5632]">{item.question}</p>
                    <div className="mt-3 space-y-2">
                      {item.options.map((option) => (
                        <label key={option} className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#E8ECE5] px-3 py-2 text-sm text-[#526B5A]">
                          <input
                            type="radio"
                            name={item.id}
                            value={option}
                            checked={item.answer === option}
                            onChange={() => updateAmbiguityAnswer(item.id, option)}
                            className="mt-1"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                      <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-dashed border-[#C9D5C8] px-3 py-2 text-sm text-[#526B5A]">
                        <input
                          type="radio"
                          name={item.id}
                          value={MANUAL_AMBIGUITY_REVIEW}
                          checked={item.answer === MANUAL_AMBIGUITY_REVIEW}
                          onChange={() => updateAmbiguityAnswer(item.id, MANUAL_AMBIGUITY_REVIEW)}
                          className="mt-1"
                        />
                        <span>I’ll correct the preparation list myself</span>
                      </label>
                    </div>
                    {item.answer && (
                      <p className="mt-3 text-xs leading-5 text-[#526B5A]" role="status">
                        {item.answer === MANUAL_AMBIGUITY_REVIEW
                          ? "Manual review selected. Check and correct the preparation list below."
                          : "Your interpretation is recorded for this review. Check the preparation list below and make any needed corrections."}
                      </p>
                    )}
                  </fieldset>
                ))}
                {!allAmbiguitiesResolved && (
                  <p className="text-xs font-medium text-[#8A6540]" role="status">Answer each question or choose manual review before continuing.</p>
                )}
              </div>
            )}
            <div className="mt-5 space-y-3">
              {preparations.map((preparation, index) => (
                <div
                  key={preparation.id}
                  className="rounded-2xl border border-[#E5EAE2] bg-[#FBFCF9] p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8EFE5] text-xs font-semibold text-[#315B49]">
                      {index + 1}
                    </span>
                    <input
                      aria-label={`Preparation ${index + 1} name`}
                      value={preparation.name}
                      onChange={(event) =>
                        updatePreparation(preparation.id, event.target.value)
                      }
                      placeholder="Name this preparation"
                      className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm font-medium outline-none placeholder:text-[#A0AAA1]"
                    />
                    <button
                      type="button"
                      onClick={() => removePreparation(preparation.id)}
                      aria-label={`Remove preparation ${index + 1}`}
                      className="rounded-full px-2 py-1 text-lg text-[#87958A] hover:bg-[#F0F3ED] hover:text-[#8A4B3B]"
                    >
                      ×
                    </button>
                  </div>
                  {splitDraft?.preparationId === preparation.id ? (
                    <div className="ml-11 mt-3 rounded-xl border border-[#DCE4DA] bg-white p-3">
                      <p className="text-xs leading-5 text-[#718477]">
                        Check where the dish boundary belongs. Nothing will be separated until you confirm.
                      </p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <label className="text-xs font-medium text-[#526B5A]">
                          First preparation
                          <input
                            value={splitDraft.first}
                            onChange={(event) => setSplitDraft((current) => current ? { ...current, first: event.target.value } : current)}
                            className="mt-1 w-full rounded-lg border border-[#DCE4DA] px-3 py-2 text-sm text-[#183D30]"
                          />
                        </label>
                        <label className="text-xs font-medium text-[#526B5A]">
                          Second preparation
                          <input
                            value={splitDraft.second}
                            onChange={(event) => setSplitDraft((current) => current ? { ...current, second: event.target.value } : current)}
                            className="mt-1 w-full rounded-lg border border-[#DCE4DA] px-3 py-2 text-sm text-[#183D30]"
                          />
                        </label>
                      </div>
                      <div className="mt-3 flex gap-3">
                        <button type="button" onClick={confirmSplitPreparation} disabled={!splitDraft.first.trim() || !splitDraft.second.trim()} className="rounded-full bg-[#183D30] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Confirm split</button>
                        <button type="button" onClick={() => setSplitDraft(null)} className="px-2 py-2 text-xs font-semibold text-[#718477]">Cancel</button>
                      </div>
                    </div>
                  ) : preparation.name.toLocaleLowerCase().includes(" and ") ? (
                    <button
                      type="button"
                      onClick={() => beginSplitPreparation(preparation.id)}
                      className="ml-11 mt-1 text-xs font-semibold text-[#315B49] underline underline-offset-4"
                    >
                      Review a possible dish split
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addPreparation}
              className="mt-4 rounded-full border border-dashed border-[#AABBAA] px-4 py-2.5 text-sm font-semibold text-[#315B49] hover:bg-[#F5F8F2]"
            >
              + Add another preparation
            </button>
            <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-[#E8ECE5] pt-5">
              <button
                type="button"
                onClick={reset}
                className="text-sm font-semibold text-[#718477]"
              >
                Start over
              </button>
              <button
                type="button"
                disabled={!allPreparationsNamed || !allAmbiguitiesResolved}
                onClick={() => setStage("ingredients")}
                className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue to ingredients →
              </button>
            </div>
          </section>
        )}

        {stage === "ingredients" && (
          <section
            className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7"
            aria-labelledby="ingredients-title"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">
              Step 2 · Ingredients and seasonings
            </p>
            <h3 id="ingredients-title" className="mt-2 font-serif text-2xl">
              What goes into each preparation?
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#718477]">
              Add what you intend to use under the dish it belongs to. The same
              ingredient can be added separately to more than one dish. Amounts
              are optional.
            </p>
            <div className="mt-5 space-y-5">
              {preparations.map((preparation) => (
                <div
                  key={preparation.id}
                  className="rounded-2xl border border-[#E5EAE2] bg-[#FBFCF9] p-4"
                >
                  <h4 className="font-semibold">{preparation.name}</h4>
                  <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,0.65fr)_auto]">
                    <input
                      aria-label={`Ingredient for ${preparation.name}`}
                      value={preparation.ingredientDraft}
                      onChange={(event) =>
                        setPreparations((current) =>
                          current.map((item) =>
                            item.id === preparation.id
                              ? { ...item, ingredientDraft: event.target.value }
                              : item,
                          ),
                        )
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addIngredient(preparation.id);
                        }
                      }}
                      placeholder="Ingredient or seasoning"
                      className="min-w-0 rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780]"
                    />
                    <input
                      aria-label={`Optional amount for ${preparation.name}`}
                      value={preparation.amountDraft}
                      onChange={(event) =>
                        setPreparations((current) =>
                          current.map((item) =>
                            item.id === preparation.id
                              ? { ...item, amountDraft: event.target.value }
                              : item,
                          ),
                        )
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addIngredient(preparation.id);
                        }
                      }}
                      placeholder="Amount (optional)"
                      className="min-w-0 rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780]"
                    />
                    <button
                      type="button"
                      onClick={() => addIngredient(preparation.id)}
                      className="rounded-xl bg-[#E8EFE5] px-4 py-3 text-sm font-semibold text-[#315B49] hover:bg-[#DCE9D8]"
                    >
                      Add
                    </button>
                  </div>
                  {preparation.ingredients.length > 0 ? (
                    <ul className="mt-3 space-y-2">
                      {preparation.ingredients.map((ingredient) => (
                        <li key={ingredient.id} className="rounded-xl bg-[#E8EFE5] px-3 py-3 text-xs text-[#315B49]">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <input
                                aria-label={"Ingredient name in " + preparation.name}
                                value={ingredient.name}
                                onChange={(event) => updateIngredientName(preparation.id, ingredient.id, event.target.value)}
                                className="w-full rounded-lg border border-[#DCE4DA] bg-white px-2 py-2 text-xs font-medium text-[#315B49] outline-none focus:border-[#789780]"
                              />
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <input
                                  aria-label={"Amount of " + ingredient.name + " in " + preparation.name}
                                  value={ingredient.amount}
                                  onChange={(event) => updateIngredientAmount(preparation.id, ingredient.id, event.target.value)}
                                  placeholder="Weight (e.g. 120 g or 4 oz)"
                                  className="w-44 rounded-lg border border-[#DCE4DA] bg-white px-2 py-2 text-xs text-[#64796C] outline-none focus:border-[#789780]"
                                />
                                <select
                                  aria-label={"Preparation state of " + ingredient.name + " in " + preparation.name}
                                  value={ingredient.preparationState ?? ""}
                                  onChange={(event) => updateIngredientPreparationState(
                                    preparation.id,
                                    ingredient.id,
                                    event.target.value === "" ? undefined : event.target.value as Ingredient["preparationState"],
                                  )}
                                  className="max-w-full rounded-lg border border-[#DCE4DA] bg-white px-2 py-2 text-xs text-[#64796C] outline-none focus:border-[#789780]"
                                >
                                  <option value="">Preparation state (not specified)</option>
                                  <option value="raw">Raw</option>
                                  <option value="cooked">Cooked</option>
                                  <option value="processed">Processed</option>
                                  <option value="prepared">Prepared</option>
                                </select>
                              </div>
                              <div className="mt-3 rounded-lg border border-white/80 bg-white/70 p-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-[11px] font-semibold text-[#315B49]">
                                    {ingredient.foodRecordName ? "Matched: " + ingredient.foodRecordName : "Verified food record not selected"}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => void findFoodMatches(preparation.id, ingredient.id)}
                                    disabled={foodSearchLoadingId === ingredient.id}
                                    className="rounded-full border border-[#A9BBA8] px-3 py-1.5 text-[11px] font-semibold text-[#315B49] disabled:opacity-40"
                                  >
                                    {foodSearchLoadingId === ingredient.id ? "Searching…" : "Find verified food"}
                                  </button>
                                </div>
                                {foodSearchResults[ingredient.id]?.length > 0 && (
                                  <div className="mt-2 space-y-1">
                                    {foodSearchResults[ingredient.id].map((candidate) => (
                                      <button
                                        key={candidate.id}
                                        type="button"
                                        onClick={() => selectFoodMatch(preparation.id, ingredient.id, candidate)}
                                        className="flex w-full items-center justify-between gap-2 rounded-lg bg-[#F5F8F3] px-2 py-2 text-left text-[11px] text-[#315B49] hover:bg-[#E8EFE5]"
                                      >
                                        <span>{candidate.canonicalName}</span>
                                        <span className="shrink-0 text-[#718477]">{candidate.preparationState}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                                {foodSearchErrors[ingredient.id] && (
                                  <p className="mt-2 text-[11px] leading-4 text-[#8A5B3D]" role="status">{foodSearchErrors[ingredient.id]}</p>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeIngredient(preparation.id, ingredient.id)}
                              aria-label={"Remove " + ingredient.name + " from " + preparation.name}
                              className="shrink-0 px-1 font-bold text-[#718477]"
                            >
                              ×
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-[#87958A]">
                      No ingredients added yet.
                    </p>
                  )}
                </div>
              ))}
            </div>

            <section
              className="mt-5 rounded-2xl border border-[#DCE4DA] bg-[#F5F8F2] p-4"
              aria-labelledby="shared-ingredient-title"
            >
              <h4 id="shared-ingredient-title" className="text-sm font-semibold">
                Using one ingredient in several dishes?
              </h4>
              <p className="mt-1 text-xs leading-5 text-[#68796E]">
                Add it once, then choose where it belongs. Each dish keeps its
                own amount, so nothing is combined or assumed.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  value={sharedIngredientDraft}
                  onChange={(event) => setSharedIngredientDraft(event.target.value)}
                  aria-label="Shared ingredient name"
                  placeholder="Ingredient or seasoning"
                  className="min-w-0 flex-1 rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780]"
                />
                <button
                  type="button"
                  onClick={addSharedIngredient}
                  disabled={!sharedIngredientDraft.trim() || sharedPreparationIds.length < 2}
                  className="rounded-xl bg-[#183D30] px-4 py-3 text-sm font-semibold text-white hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Add to selected dishes
                </button>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {preparations.map((preparation) => (
                  <label
                    key={preparation.id}
                    className="flex items-center gap-2 rounded-xl border border-[#E1E7DE] bg-white px-3 py-2 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={sharedPreparationIds.includes(preparation.id)}
                      onChange={(event) =>
                        setSharedPreparationIds((current) =>
                          event.target.checked
                            ? [...current, preparation.id]
                            : current.filter((id) => id !== preparation.id),
                        )
                      }
                    />
                    <span>{preparation.name}</span>
                  </label>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-5 text-[#87958A]">
                Choose at least two dishes. Set or correct each amount separately
                in its dish above.
              </p>
            </section>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8ECE5] pt-5">
              <button
                type="button"
                onClick={() => setStage("review")}
                className="text-sm font-semibold text-[#315B49]"
              >
                ← Back to preparations
              </button>
              <button
                type="button"
                onClick={() => setStage("proportions")}
                className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49]"
              >
                Continue →
              </button>
            </div>
          </section>
        )}

        {stage === "proportions" && (
          <section className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7" aria-labelledby="proportions-title">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Step 3 · Servings and proportions</p>
            <h3 id="proportions-title" className="mt-2 font-serif text-2xl">Anything about the amounts that matters?</h3>
            <p className="mt-2 text-sm leading-6 text-[#718477]">
              You do not need to count servings or measure everything. Add a detail only if it helps explain the meal; otherwise, continue.
            </p>
            <div className="mt-5 rounded-2xl border border-[#E5EAE2] bg-[#FBFCF9] p-4">
              <label htmlFor="ahuva-serving-count" className="block text-sm font-semibold">How many people is this meal for?</label>
              <p className="mt-1 text-xs leading-5 text-[#718477]">Optional. Ahuva will keep the number you provide and will not guess if you leave it blank.</p>
              <input id="ahuva-serving-count" type="text" inputMode="numeric" maxLength={3} value={servings} onChange={(event) => setServings(event.target.value.replace(/[^0-9+]/g, ""))} placeholder="For example, 4 or 8+" className="mt-3 w-full rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780] sm:max-w-xs" />
            </div>
            <div className="mt-5 space-y-4">
              {preparations.map((preparation) => (
                <label key={preparation.id} className="block rounded-2xl border border-[#E5EAE2] bg-[#FBFCF9] p-4">
                  <span className="text-sm font-semibold">{preparation.name}</span>
                  <textarea
                    rows={2}
                    value={preparation.portionContext}
                    onChange={(event) => updatePortionContext(preparation.id, event.target.value)}
                    placeholder="Optional: a useful amount, serving or proportion detail"
                    className="mt-2 w-full resize-y rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm leading-6 outline-none focus:border-[#789780]"
                  />
                </label>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8ECE5] pt-5">
              <button type="button" onClick={() => setStage("ingredients")} className="text-sm font-semibold text-[#315B49]">← Back to ingredients</button>
              <button type="button" onClick={() => setStage("clarification")} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49]">Continue →</button>
            </div>
          </section>
        )}

        {stage === "clarification" && (
          <section
            className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7"
            aria-labelledby="clarification-title"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">
              Step 4 · Relevant heart-health details
            </p>
            <h3 id="clarification-title" className="mt-2 font-serif text-2xl">
              Just a little more context, if you know it.
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#718477]">
              Ahuva only asks about details that may change the meal’s
              cardiovascular assessment. You can leave these blank or say you
              do not know.
            </p>

            <section className="mt-5 rounded-2xl border border-[#DCE4DA] bg-[#F5F8F2] p-4" aria-labelledby="preparation-use-title">
              <h4 id="preparation-use-title" className="text-sm font-semibold">How will you use each preparation?</h4>
              <p className="mt-1 text-xs leading-5 text-[#68796E]">
                Ahuva uses clear details you have already provided. Only preparations whose intended use is still unclear need an answer here.
              </p>
              {preparations.some((preparation) => preparation.intendedUse !== null) && (
                <div className="mt-3 space-y-2">
                  {preparations.filter((preparation) => preparation.intendedUse !== null).map((preparation) => (
                    <div key={preparation.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E1E7DE] bg-white px-3 py-2">
                      <span className="text-sm font-medium">{preparation.name}</span>
                      <span className="text-xs text-[#526B5A]">
                        {preparation.intendedUse === "single_occasion" ? "One occasion" : preparation.intendedUse === "extended_use" ? "Across several days" : "Not sure yet"}
                      </span>
                      <button type="button" onClick={() => updatePreparationUseIntent(preparation.id, "")} className="text-xs font-semibold text-[#315B49] underline underline-offset-2">
                        Change
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {preparationsNeedingUseClarification.length > 0 && (
                <div className="mt-4 space-y-4">
                  {preparationsNeedingUseClarification.map((preparation) => (
                    <fieldset key={preparation.id} className="rounded-xl border border-[#E1E7DE] bg-white p-3">
                      <legend className="px-1 text-sm font-semibold">{preparation.name}</legend>
                      <div className="mt-2 grid gap-2 sm:grid-cols-3">
                        {[
                          { value: "single_occasion", label: "One meal or occasion" },
                          { value: "extended_use", label: "Across several days" },
                          { value: "undecided", label: "Not sure yet" },
                        ].map((option) => (
                          <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5EAE2] px-3 py-2 text-xs text-[#526B5A]">
                            <input
                              type="radio"
                              name={`use-${preparation.id}`}
                              value={option.value}
                              checked={preparation.intendedUse === option.value}
                              onChange={(event) => updatePreparationUseIntent(preparation.id, event.target.value)}
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>
              )}
              {preparationsNeedingUseClarification.length === 0 && (
                <p className="mt-3 text-xs leading-5 text-[#68796E]">
                  No further intended-use clarification is needed. You can change any classification above.
                </p>
              )}
            </section>

            {preparationsNeedingClarification.length === 0 ? (
              <p className="mt-5 rounded-2xl bg-[#F5F8F2] p-4 text-sm leading-6 text-[#68796E]">
                No additional cardiovascular detail is needed from the
                ingredients entered so far.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {preparationsNeedingClarification.map((preparation) => (
                  <div
                    key={preparation.id}
                    className="rounded-2xl border border-[#E5EAE2] bg-[#FBFCF9] p-4"
                  >
                    <h4 className="font-semibold">{preparation.name}</h4>
                    {hasUnquantifiedSodiumSource(preparation) && (
                      <label className="mt-4 block">
                        <span className="text-sm font-medium">
                          Roughly how much salt, stock or salty seasoning goes
                          into this preparation?
                        </span>
                        <input
                          value={preparation.sodiumUse}
                          onChange={(event) =>
                            updateClarification(
                              preparation.id,
                              "sodiumUse",
                              event.target.value,
                            )
                          }
                          placeholder="A rough amount, or “I don’t know”"
                          className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780]"
                        />
                      </label>
                    )}
                    {hasGenericCookingFat(preparation) && (
                      <label className="mt-4 block">
                        <span className="text-sm font-medium">
                          Which oil or cooking fat do you use?
                        </span>
                        <input
                          value={preparation.cookingFat}
                          onChange={(event) =>
                            updateClarification(
                              preparation.id,
                              "cookingFat",
                              event.target.value,
                            )
                          }
                          placeholder="Name it, or “I don’t know”"
                          className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780]"
                        />
                      </label>
                    )}
                  </div>
                ))}
              </div>
            )}

            {reviewError && (
              <p role="alert" className="mb-4 text-sm text-red-700">
                {reviewError}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8ECE5] pt-5">
              <button
                type="button"
                onClick={() => setStage("ingredients")}
                className="text-sm font-semibold text-[#315B49]"
              >
                ← Back to ingredients
              </button>
              <button
                type="button"
                onClick={reviewMealDetails}
                disabled={preparations.some((preparation) => preparation.intendedUse === null)}
                className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Review meal details
              </button>
            </div>

            {reviewedInSession && (
              <div
                className="mt-5 rounded-2xl border border-[#DCE4DA] bg-[#F5F8F2] p-4"
                aria-live="polite"
              >
                <p className="text-sm font-semibold">
                  Your meal details are captured for this session.
                </p>
                <p className="mt-1 text-sm leading-6 text-[#68796E]">
                  {preparations.length} preparations and {ingredientCount} intended
                  ingredients have been entered in this session. These are not confirmation that the ingredients were actually used.
                </p>
                <ul className="mt-3 space-y-2" aria-label="Preparation use classifications">
                  {preparations.map((preparation) => (
                    <li key={preparation.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs">
                      <span className="font-medium text-[#315B49]">{preparation.name}</span>
                      <span className="text-[#718477]">
                        {preparation.intendedUse === "single_occasion"
                          ? "One occasion"
                          : preparation.intendedUse === "extended_use"
                            ? "Extended-use batch"
                            : "Use not yet decided"}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#315B49]">Verified nutrition</p>
                      <p className="mt-1 max-w-2xl text-xs leading-5 text-[#718477]">
                        Select an exact food record for each ingredient and enter its edible weight. Grams, ounces and pounds are supported; volume-to-weight conversion is not guessed. Pot Math calculates from source-backed values only.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void calculateNutrition()}
                      disabled={nutritionLoading}
                      className="rounded-full bg-[#183D30] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#315B49] disabled:opacity-40"
                    >
                      {nutritionLoading ? "Calculating…" : "Calculate nutrition"}
                    </button>
                  </div>
                  {nutritionError && <p className="mt-3 text-xs leading-5 text-[#8A5B3D]" role="alert">{nutritionError}</p>}
                  {nutritionAssessment && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-[#315B49]">
                        {nutritionAssessment.status === "complete"
                          ? "All requested nutrient totals are complete."
                          : nutritionAssessment.status === "blocked"
                            ? "This calculation was blocked because a source or ingredient did not pass validation."
                            : "Some nutrient totals are incomplete. Missing values have not been estimated."}
                      </p>
                      <ul className="mt-2 divide-y divide-[#E5EAE2]">
                        {nutritionAssessment.nutrients.map((item) => (
                          <li key={item.nutrientName} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
                            <span className="font-medium text-[#526B5A]">{item.nutrientName}</span>
                            <span className="text-right text-[#315B49]">
                              {item.status === "complete" && item.total !== null
                                ? item.total.toFixed(1) + " " + (item.unit ?? "")
                                : "Incomplete source coverage"}
                              {item.perServing !== null && item.perServing !== undefined && (
                                <span className="block text-[10px] text-[#718477]">Per person: {item.perServing.toFixed(1)} {item.unit ?? ""}</span>
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2 text-[10px] leading-4 text-[#87958A]">
                        Source: {nutritionAssessment.source.name}, {nutritionAssessment.source.version}. {nutritionAssessment.servings ? "Per-person values use the serving count you entered." : "Per-person values are not shown because a numeric serving count was not provided."}
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-[#87958A]">{nutritionAssessment.source.attribution}</p>
                    </div>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void saveCookingSession(false)}
                    disabled={isSavingSession}
                    className="rounded-full border border-[#315B49] px-5 py-3 text-sm font-semibold text-[#315B49] disabled:opacity-40"
                  >
                    {isSavingSession ? "Saving…" : "Save progress"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void saveCookingSession(true)}
                    disabled={isSavingSession}
                    className="rounded-full border border-[#315B49] px-5 py-3 text-sm font-semibold text-[#315B49] disabled:opacity-40"
                  >
                    Save to Saved Meals
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAssistantError(null);
                      setAssistantResponse(null);
                      setAssistantConversation([]);
                      setAssistantConsent(false);
                      setStage("assistant");
                    }}
                    className="rounded-full bg-[#183D30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#315B49]"
                  >
                    Continue with Ahuva →
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {stage === "assistant" && (
          <section className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7" aria-labelledby="ahuva-assistant-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Cooking companion</p>
                <h3 id="ahuva-assistant-title" className="mt-2 font-serif text-2xl">Let’s work on this meal together.</h3>
                <p className="mt-2 text-sm leading-6 text-[#718477]">Your preparations and ingredient details stay separate. Choose how you want Ahuva to help.</p>
              </div>
              <button type="button" onClick={() => setStage("clarification")} className="text-sm font-semibold text-[#315B49] underline underline-offset-4">Back to meal details</button>
            </div>

            {!assistantEnabled && (
              <p className="mt-4 rounded-xl border border-[#E8DCC5] bg-[#FFFBF3] p-3 text-xs leading-5 text-[#79694F]" role="status">
                Full Cooking assistance is not enabled in this Preview yet. The assistant actions are disabled, and no meal or cooking details will be sent to DeepSeek until the separate Preview approval gate is enabled.
              </p>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => { setAssistantMode("your-way"); setAssistantConsent(false); setAssistantResponse(null); setAssistantConversation([]); }} aria-pressed={assistantMode === "your-way"} className={`rounded-2xl border p-4 text-left transition ${assistantMode === "your-way" ? "border-[#315B49] bg-[#F2F7F0]" : "border-[#E5EAE2] bg-white"}`}>
                <span className="block text-sm font-semibold">Your Way</span>
                <span className="mt-1 block text-xs leading-5 text-[#718477]">Keep your method. Ahuva helps with useful choices and refinements.</span>
              </button>
              <button type="button" onClick={() => { setAssistantMode("ahuvas-way"); setAssistantConsent(false); setAssistantResponse(null); setAssistantConversation([]); }} aria-pressed={assistantMode === "ahuvas-way"} className={`rounded-2xl border p-4 text-left transition ${assistantMode === "ahuvas-way" ? "border-[#315B49] bg-[#F2F7F0]" : "border-[#E5EAE2] bg-white"}`}>
                <span className="block text-sm font-semibold">Ahuva’s Way</span>
                <span className="mt-1 block text-xs leading-5 text-[#718477]">Explore an optional alternative approach and guided preparation.</span>
              </button>
            </div>

            {assistantResponse && (
              <div className="mt-5 rounded-2xl border border-[#DCE4DA] bg-[#F7F9F5] p-4" aria-live="polite">
                <p className="text-sm leading-6">{assistantResponse.assistantMessage}</p>
                {assistantResponse.interpretation && <p className="mt-2 text-xs leading-5 text-[#718477]">{assistantResponse.interpretation}</p>}
                {assistantResponse.preparationGuidance?.map((guidance) => (
                  <section key={guidance.preparationId} className="mt-4 rounded-xl border border-[#DCE4DA] bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#183D30]">{guidance.preparationName}</h4>
                      <span className="rounded-full bg-[#F2F7F0] px-3 py-1 text-[10px] font-semibold text-[#315B49]">
                        {guidance.intendedUse === "single_occasion" ? "One occasion" : guidance.intendedUse === "extended_use" ? "Multiple days" : "Usage not decided"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6">{guidance.assistantMessage}</p>
                    {guidance.questions.length > 0 && <div className="mt-3 rounded-lg border border-[#E8DCC5] bg-[#FFFBF3] p-3"><p className="text-xs font-semibold text-[#6E5632]">One detail for this preparation</p><p className="mt-1 text-sm leading-5 text-[#79694F]">{guidance.questions[0]}</p></div>}
                    {guidance.recommendations.length > 0 && <div className="mt-3 space-y-2">{guidance.recommendations.map((item, index) => <div key={guidance.preparationId + "-rec-" + index} className="rounded-lg bg-[#F7F9F5] p-3"><p className="text-xs font-semibold">{item.title}</p><p className="mt-1 text-sm leading-5 text-[#68796E]">{item.detail}</p></div>)}</div>}
                    {guidance.plan && <div className="mt-3 space-y-3">
                      {guidance.plan.ingredients.length > 0 && <div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#718477]">Ingredients for this preparation</p><ul className="mt-2 space-y-1">{guidance.plan.ingredients.map((item, index) => <li key={guidance.preparationId + "-ingredient-" + index} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#F7F9F5] px-3 py-2 text-sm"><span>{item.name}{item.amount ? " · " + item.amount : ""}</span><span className="text-xs text-[#718477]">{item.availability === "optional" ? "Optional" : "Not confirmed available"}</span></li>)}</ul></div>}
                      {guidance.plan.preparation.length > 0 && <div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#718477]">Cooking steps for this preparation</p><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6">{guidance.plan.preparation.map((step, index) => <li key={index}>{step}</li>)}</ol></div>}
                    </div>}
                  </section>
                ))}
                {assistantResponse.questions.length > 0 && (
                  <div className="mt-4 rounded-xl border border-[#E8DCC5] bg-[#FFFBF3] p-3">
                    <p className="text-xs font-semibold text-[#6E5632]">Ahuva needs one detail</p>
                    <p className="mt-1 text-sm leading-5 text-[#79694F]">{assistantResponse.questions[0]}</p>
                  </div>
                )}
                {assistantResponse.recommendations.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {assistantResponse.recommendations.map((item, index) => (
                      <div key={`${item.title}-${index}`} className="rounded-xl bg-white p-3">
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="mt-1 text-sm leading-6 text-[#68796E]">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                )}
                {assistantResponse.plan && (
                  <div className="mt-4 space-y-4">
                    {assistantResponse.plan.ingredients.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#718477]">Ingredients in this proposal</p>
                        <ul className="mt-2 space-y-2">
                          {assistantResponse.plan.ingredients.map((item, index) => (
                            <li key={`${item.name}-${index}`} className="flex flex-wrap justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm">
                              <span>{item.name}{item.amount ? ` · ${item.amount}` : ""}</span>
                              <span className="text-xs text-[#718477]">{item.availability === "optional" ? "Optional" : "Not confirmed available"}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {assistantResponse.plan.preparation.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#718477]">Preparation</p>
                        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6">
                          {assistantResponse.plan.preparation.map((step, index) => <li key={index}>{step}</li>)}
                        </ol>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              <button type="button" disabled={!assistantEnabled || !assistantConsent || assistantLoading} onClick={() => askCookingAssistant("meal_review")} className="rounded-full border border-[#315B49] px-4 py-3 text-xs font-semibold text-[#315B49] disabled:cursor-not-allowed disabled:opacity-40">Understand this meal</button>
              <button type="button" disabled={!assistantConsent || assistantLoading} onClick={() => askCookingAssistant("improve")} className="rounded-full border border-[#315B49] px-4 py-3 text-xs font-semibold text-[#315B49] disabled:cursor-not-allowed disabled:opacity-40">How can we improve it?</button>
              <button type="button" disabled={!assistantConsent || assistantLoading} onClick={() => askCookingAssistant("guided_cooking")} className="rounded-full bg-[#183D30] px-4 py-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">Guide me through cooking</button>
            </div>

            <form onSubmit={(event) => { event.preventDefault(); askCookingAssistant("follow_up", assistantFollowUp); }} className="mt-4">
              <label htmlFor="ahuva-follow-up" className="block text-sm font-semibold">Ask Ahuva a follow-up</label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input id="ahuva-follow-up" value={assistantFollowUp} onChange={(event) => setAssistantFollowUp(event.target.value)} maxLength={1_200} placeholder="Ask about this meal…" className="min-w-0 flex-1 rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780]" />
                <button type="submit" disabled={!assistantEnabled || !assistantFollowUp.trim() || !assistantConsent || assistantLoading} className="rounded-full bg-[#183D30] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">{assistantLoading ? "Ahuva is thinking…" : "Send"}</button>
              </div>
            </form>

            <label className="mt-5 flex items-start gap-3 rounded-xl border border-[#E5EAE2] bg-[#F7F9F5] p-3 text-xs leading-5 text-[#68796E]">
              <input type="checkbox" checked={assistantConsent} onChange={(event) => setAssistantConsent(event.target.checked)} disabled={!assistantEnabled} className="mt-1" />
              <span>I agree to send this meal description, each preparation name, the ingredient names, amounts and preparation states I entered, portion context, cooking-fat and sodium-source clarifications, intended-use choices, my selected Cooking mode, this follow-up conversation and a temporary random request ID to DeepSeek for Cooking assistance. The ID is not linked to my Sanctos account and is used to isolate this request’s provider cache. No Sanctos profile, blood-pressure records, medications, allergies, diagnoses or stored health records are included. Sanctos blocks detected sensitive medical context and removes some common identifiers such as email addresses, phone numbers and standard ID/date patterns. It does not guarantee removal of names or addresses. DeepSeek’s API-specific processing region, retention and training-use terms have not yet been fully resolved. Do not include names, addresses, personal, medical, allergy or medication details.</span>
            </label>

            {assistantLoading && <p className="mt-3 text-sm text-[#718477]" role="status">Ahuva is working through your meal…</p>}
            {assistantError && <p className="mt-3 text-sm text-red-700" role="alert">{assistantError}</p>}
            <p className="mt-3 text-xs leading-5 text-[#87958A]">AI suggestions remain proposals. Ingredient availability, nutrient calculations, cardiovascular Guidance and food-safety decisions must be confirmed by their separate product systems.</p>
          </section>
        )}

        <p className="mt-8 border-l-2 border-[#C8D3C7] pl-4 text-xs leading-6 text-[#87958A]">
          You decide what to cook. Ahuva helps you understand the heart-health
          choices around it.
        </p>
      </div>
    </main>
  );
}
