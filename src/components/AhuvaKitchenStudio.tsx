"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/supabase";
import { identifyPreparations } from "@/lib/ahuva/meal-understanding.mjs";
import { hasGenericCookingFat } from "@/lib/ahuva/clinical-clarification.mjs";
import { getIngredientClarifications, understandIngredient } from "@/lib/ahuva/ingredient-understanding.mjs";
import { AHUVA_DRAFT_STORAGE_KEY, createCookingDraft, parseCookingDraft } from "@/lib/ahuva/cooking-draft.mjs";
import { getBatchScaleFactor, scaleIngredientAmount } from "@/lib/ahuva/quantity-guidance.mjs";
import { buildShoppingListText } from "@/lib/ahuva/shopping-list.mjs";
import { identifyExplicitPreparationUse } from "@/lib/ahuva/preparation-lifecycle-understanding.mjs";
import { shouldAskPreparationLifecycle } from "@/lib/ahuva/preparation-lifecycle.mjs";
import { mealUnderstandingErrorMessage } from "@/lib/ahuva/meal-understanding-errors.mjs";

type Preparation = { id: string; name: string; intendedUse: "single_occasion" | "extended_use" | "undecided" | null };
type Ingredient = { id: number; preparationId: string; name: string; amount: string; unit: string; availability: "undecided" | "have" | "buy"; amountSource?: "user_entered" | "scaled_from_user_recipe"; previousAmount?: string };
type CookingStep = { id: string; preparationId: string; text: string; done: boolean };
type MealAmbiguity = { description: string; question: string; options: string[] };
type MealUnderstandingPreparation = { name: string; confidence: "high" | "medium" | "low" };
type AssistantAction = "meal_review" | "improve" | "guided_cooking" | "follow_up";
type AssistantMode = "your-way" | "ahuvas-way";
type AssistantTurn = { role: "user" | "assistant"; content: string };
type AssistantRecommendation = { title: string; detail: string };
type AssistantPlanIngredient = { name: string; amount: string; availability: "missing" | "optional" };
type AssistantPlan = { batchSize: string; preparation: string[]; ingredients: AssistantPlanIngredient[] };
type PreparationGuidance = {
  preparationId: string;
  preparationName: string;
  intendedUse: "single_occasion" | "extended_use" | "undecided";
  status: "ready" | "needs_clarification";
  assistantMessage: string;
  questions: string[];
  recommendations: AssistantRecommendation[];
  plan: AssistantPlan | null;
};
type AssistantResponse = {
  status: "ready" | "needs_clarification";
  assistantMessage: string;
  interpretation: string;
  questions: string[];
  recommendations: AssistantRecommendation[];
  preparationGuidance: PreparationGuidance[];
  plan: null;
};

const AMOUNT_UNITS = ["g", "kg", "ml", "L", "tsp", "tbsp", "cup", "piece", "handful", "ladle", "serving spoon", "cube", "to taste", "other"];

const makeId = () => Math.random().toString(36).slice(2, 10);

function subscribeToSavedDraft(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("ahuva-draft-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("ahuva-draft-change", onChange);
  };
}

function getSavedDraftSnapshot() {
  try {
    const raw = window.localStorage.getItem(AHUVA_DRAFT_STORAGE_KEY);
    return Boolean(raw && parseCookingDraft(raw));
  } catch {
    return false;
  }
}

function improvementNotes(ingredients: Ingredient[]) {
  const names = ingredients.map((item) => item.name.toLowerCase()).join(" ");
  const notes: string[] = [];
  if (/\b(stock cube|bouillon|seasoning cube|salt|soy sauce|fish sauce|miso|ketchup)\b/.test(names)) {
    notes.push("Check the amount of salty seasonings going into the pot. Where practical, build flavour with onions, garlic, ginger, herbs, spices, citrus or fresh pepper before adding more salty seasoning.");
  }
  if (/\b(oil|vegetable oil|palm oil|butter|margarine|shortening)\b/.test(names)) {
    notes.push("Consider the type and amount of cooking fat. Use only what the preparation needs, and choose an unsaturated oil where it works for the dish and your budget.");
  }
  if (/\b(sugar|syrup|honey|sweetener)\b/.test(names)) {
    notes.push("If this ingredient is mainly for sweetness, taste as you go and consider whether a little less will still give you the result you want.");
  }
  if (!ingredients.some((item) => understandIngredient(item.name).category === "Vegetable & aromatic")) {
    notes.push("Would a vegetable that belongs naturally in this meal work here? Additions should fit the dish, not change it into something else.");
  }
  return notes;
}

function DeepSeekDataDisclosure() {
  return (
    <div className="mt-3 space-y-2">
      <p className="text-[11px] leading-5 text-[#68796E]">Important: DeepSeek&apos;s general Privacy Policy says its services may process and store personal data in China, but its Open Platform Terms say that policy does not cover end-user data in downstream apps. The exact data location and retention for this API flow are therefore not clearly specified. API context caching is enabled by default; unused cache entries are usually cleared within hours to days. Its Terms of Use permit limited de-identified service-improvement use. AI outputs can be inaccurate. Do not send personal or sensitive health details.</p>
      <details className="rounded-xl border border-[#E5EAE2] bg-[#FBFCF9] p-3 text-xs leading-5 text-[#68796E]">
      <summary className="cursor-pointer font-semibold text-[#315B49]">Review DeepSeek data handling</summary>
      <div className="mt-2 space-y-2">
        <p>DeepSeek&apos;s API documentation says disk context caching is enabled by default; unused cache entries are usually cleared within a few hours to a few days. A random request-scoped ID is sent for cache and safety isolation; it is not your Sanctos account ID.</p>
        <p>DeepSeek&apos;s Open Platform Terms place responsibility on the app developer to disclose processing and obtain consent. Its general Privacy Policy says data may be processed and stored in China. Its Terms of Use permit limited de-identified use of inputs and outputs for service improvement. The English documents do not clearly specify all retention and training rules for end users of downstream apps.</p>
        <p>AI-generated output may be inaccurate and is for reference only. Do not include personal, medical, allergy, medication or other sensitive health details. Ahuva&apos;s AI output is not medical or food-safety advice.</p>
        <p className="flex flex-wrap gap-x-3 gap-y-1">
          <a href="https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html" target="_blank" rel="noreferrer" className="font-semibold text-[#315B49] underline underline-offset-2">Open Platform Terms</a>
          <a href="https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html" target="_blank" rel="noreferrer" className="font-semibold text-[#315B49] underline underline-offset-2">Terms of Use</a>
          <a href="https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html" target="_blank" rel="noreferrer" className="font-semibold text-[#315B49] underline underline-offset-2">Privacy Policy</a>
          <a href="https://api-docs.deepseek.com/guides/kv_cache/" target="_blank" rel="noreferrer" className="font-semibold text-[#315B49] underline underline-offset-2">API cache details</a>
        </p>
      </div>
      </details>
    </div>
  );
}

export default function AhuvaKitchenStudio() {
  const [meal, setMeal] = useState("");
  const [preparationItems, setPreparationItems] = useState<Preparation[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [ingredientDraft, setIngredientDraft] = useState("");
  const [workspaceIngredientDrafts, setWorkspaceIngredientDrafts] = useState<Record<string, string>>({});
  const [selectedPreparationId, setSelectedPreparationId] = useState("");
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [scalePlans, setScalePlans] = useState<Record<string, { originalBatch: string; targetBatch: string; unit: string }>>({});
  const [cookingMethods, setCookingMethods] = useState<Record<string, string>>({});
  const [cookingSteps, setCookingSteps] = useState<CookingStep[]>([]);
  const [stepDraft, setStepDraft] = useState("");
  const [stepPreparationId, setStepPreparationId] = useState("");
  const [mealAiConsent, setMealAiConsent] = useState(false);
  const [mealAiLoading, setMealAiLoading] = useState(false);
  const [mealAiError, setMealAiError] = useState("");
  const [mealAiMessage, setMealAiMessage] = useState("");
  const [mealAiAmbiguities, setMealAiAmbiguities] = useState<MealAmbiguity[]>([]);
  const [mealAiAnswers, setMealAiAnswers] = useState<Record<number, string>>({});
  const mealUnderstandingEnabled = process.env.NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_AI_ENABLED === "true";
  const [assistantMode, setAssistantMode] = useState<AssistantMode>("your-way");
  const [assistantConsent, setAssistantConsent] = useState(false);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState("");
  const [assistantResponse, setAssistantResponse] = useState<AssistantResponse | null>(null);
  const [assistantConversation, setAssistantConversation] = useState<AssistantTurn[]>([]);
  const [assistantFollowUp, setAssistantFollowUp] = useState("");
  const assistantEnabled = process.env.NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED === "true";
  const [sodiumUseByPreparation, setSodiumUseByPreparation] = useState<Record<string, string>>({});
  const [cookingFatByPreparation, setCookingFatByPreparation] = useState<Record<string, string>>({});
  const [ingredientDetailsByPreparation, setIngredientDetailsByPreparation] = useState<Record<string, string>>({});
  const [clarificationIndex, setClarificationIndex] = useState(0);
  const [stage, setStage] = useState<"meal" | "review" | "ingredients" | "clarify" | "lifecycle" | "quantity" | "workspace">("meal");
  const hasSavedDraft = useSyncExternalStore(subscribeToSavedDraft, getSavedDraftSnapshot, () => false);
  const [saveNotice, setSaveNotice] = useState("");

  const preparations = useMemo(() => preparationItems.map((item) => item.name), [preparationItems]);
  const suggestionsByPreparation = useMemo(() => preparationItems.map((preparation) => ({ ...preparation, notes: improvementNotes(ingredients.filter((item) => item.preparationId === preparation.id)) })), [ingredients, preparationItems]);
  const shoppingListText = useMemo(() => buildShoppingListText(preparationItems, ingredients), [ingredients, preparationItems]);
  const scalingByPreparation = useMemo(() => preparationItems.map((preparation) => {
    const plan = scalePlans[preparation.id] ?? { originalBatch: "", targetBatch: "", unit: "cup" };
    const factor = getBatchScaleFactor(plan.originalBatch, plan.targetBatch);
    const items = ingredients.filter((item) => item.preparationId === preparation.id).map((item) => ({
      ...item,
      scaled: factor === null ? { supported: false, value: item.amount, reason: "invalid_input" } : scaleIngredientAmount(item.amount, factor, understandIngredient(item.name).category),
    }));
    return { ...preparation, plan, factor, items, supportedCount: items.filter((item) => item.scaled.supported).length };
  }), [ingredients, preparationItems, scalePlans]);
  const clarificationQueue = useMemo(() => preparationItems.flatMap((preparation) => {
    const preparationIngredients = ingredients.filter((item) => item.preparationId === preparation.id);
    const questions: Array<{
      id: string;
      preparationId: string;
      preparationName: string;
      type: "ingredient" | "sodium" | "fat";
      ingredientClarifications?: Array<{ name: string; prompt: string }>;
    }> = [];
    const ingredientClarifications = getIngredientClarifications(preparationIngredients);
    if (ingredientClarifications.length) questions.push({
      id: preparation.id + ":ingredient",
      preparationId: preparation.id,
      preparationName: preparation.name,
      type: "ingredient",
      ingredientClarifications,
    });
    if (hasGenericCookingFat({ ingredients: preparationIngredients, cookingFat: "" })) questions.push({
      id: preparation.id + ":fat",
      preparationId: preparation.id,
      preparationName: preparation.name,
      type: "fat",
    });
    return questions;
  }), [ingredients, preparationItems]);
  const currentClarification = clarificationQueue[clarificationIndex] ?? null;

  function isClarificationAnswered(question: (typeof clarificationQueue)[number]) {
    if (question.type === "ingredient") return Boolean(ingredientDetailsByPreparation[question.preparationId]?.trim());
    if (question.type === "sodium") return Boolean(sodiumUseByPreparation[question.preparationId]?.trim());
    return Boolean(cookingFatByPreparation[question.preparationId]?.trim());
  }

  function continueAfterClarification() {
    setStage("workspace");
  }

  function continueFromIngredients() {
    setClarificationIndex(0);
    setStage(clarificationQueue.length ? "clarify" : "workspace");
  }

  function replacePreparations(names: string[], description: string) {
    const existingByName = new Map(preparationItems.map((item) => [item.name.trim().toLocaleLowerCase(), item]));
    const next = names.map((name) => {
      const existing = existingByName.get(name.trim().toLocaleLowerCase());
      return existing
        ? { ...existing, name, intendedUse: existing.intendedUse ?? identifyExplicitPreparationUse(description, name) }
        : { id: `preparation-${makeId()}`, name, intendedUse: identifyExplicitPreparationUse(description, name) };
    });
    const retainedIds = new Set(next.map((item) => item.id));
    const retainKeys = <T,>(current: Record<string, T>) => Object.fromEntries(Object.entries(current).filter(([id]) => retainedIds.has(id))) as Record<string, T>;

    setPreparationItems(next);
    setIngredients((current) => current.filter((item) => retainedIds.has(item.preparationId)));
    setCookingMethods(retainKeys);
    setQuantities(retainKeys);
    setScalePlans(retainKeys);
    setSodiumUseByPreparation(retainKeys);
    setCookingFatByPreparation(retainKeys);
    setIngredientDetailsByPreparation(retainKeys);
    setWorkspaceIngredientDrafts(retainKeys);
    setCookingSteps((current) => current.filter((step) => retainedIds.has(step.preparationId)));
    setSelectedPreparationId((current) => retainedIds.has(current) ? current : next[0]?.id ?? "");
    setStepPreparationId((current) => retainedIds.has(current) ? current : next[0]?.id ?? "");
  }
  function continueClarification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let nextIndex = clarificationIndex + 1;
    while (nextIndex < clarificationQueue.length && isClarificationAnswered(clarificationQueue[nextIndex])) nextIndex += 1;
    if (nextIndex >= clarificationQueue.length) {
      continueAfterClarification();
      return;
    }
    setClarificationIndex(nextIndex);
  }

  function updatePreparationUse(id: string, intendedUse: Preparation["intendedUse"]) {
    setPreparationItems((current) => current.map((item) => item.id === id ? { ...item, intendedUse } : item));
  }

  function continueLifecycle() {
    setStage("quantity");
  }

  function decideLifecycleLater() {
    setPreparationItems((current) => current.map((item) => item.intendedUse === null ? { ...item, intendedUse: "undecided" } : item));
    setStage("quantity");
  }

  function addAssistantSuggestion(preparationId: string, suggestion: AssistantPlanIngredient) {
    setIngredients((current) => {
      if (current.some((item) => item.preparationId === preparationId && item.name.trim().toLocaleLowerCase() === suggestion.name.trim().toLocaleLowerCase())) return current;
      return [...current, {
        id: Number.parseInt(makeId(), 36),
        preparationId,
        name: suggestion.name,
        amount: suggestion.amount === "to taste" ? "to taste" : "",
        unit: "",
        availability: "undecided",
      }];
    });
  }

  async function askCookingAssistant(action: AssistantAction) {
    if (!assistantEnabled || !assistantConsent || assistantLoading) return;
    const followUp = assistantFollowUp.trim();
    if (action === "follow_up" && !followUp) {
      setAssistantError("Enter a follow-up question first.");
      return;
    }

    setAssistantLoading(true);
    setAssistantError("");
    try {
      const { data, error } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (error || !accessToken) throw new Error("Your session has expired. Sign in again.");

      const actionPrompt = action === "meal_review"
        ? "Review my meal and tell me what you understood."
        : action === "improve"
          ? "Suggest practical, optional improvements to this meal."
          : action === "guided_cooking"
            ? "Guide me through cooking this meal."
            : followUp;
      const conversation: AssistantTurn[] = [...assistantConversation, { role: "user" as const, content: actionPrompt }].slice(-8);
      const payload = {
        consent: true,
        description: meal,
        mode: assistantMode,
        action,
        preparations: preparationItems.map((preparation) => ({
          id: preparation.id,
          name: preparation.name,
          intendedUse: preparation.intendedUse,
          batchSize: quantities[preparation.id] ?? "",
          cookingMethod: cookingMethods[preparation.id] ?? "",
          ingredientDetails: ingredientDetailsByPreparation[preparation.id] ?? "",
          cookingSteps: cookingSteps.filter((step) => step.preparationId === preparation.id).map((step) => step.text),
          sodiumUse: sodiumUseByPreparation[preparation.id] ?? "",
          cookingFat: cookingFatByPreparation[preparation.id] ?? "",
          ingredients: ingredients.filter((item) => item.preparationId === preparation.id).map((item) => ({
            name: item.name,
            amount: item.amount.trim() ? [item.amount.trim(), item.unit.trim()].filter(Boolean).join(" ") : "",
          })),
        })),
        conversation,
      };

      const response = await fetch("/api/kitchen/assist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + accessToken,
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null) as AssistantResponse | { error?: string } | null;
      if (!response.ok || !result || !("assistantMessage" in result)) {
        throw new Error(result && "error" in result && typeof result.error === "string" ? result.error : "Ahuva's Cooking assistance is unavailable.");
      }

      setAssistantResponse(result);
      const updatedConversation: AssistantTurn[] = [...conversation, { role: "assistant" as const, content: result.assistantMessage }].slice(-8);
      setAssistantConversation(updatedConversation);
      setAssistantFollowUp("");
    } catch (error) {
      setAssistantError(error instanceof Error ? error.message : "Ahuva's Cooking assistance is temporarily unavailable.");
    } finally {
      setAssistantLoading(false);
      setAssistantConsent(false);
    }
  }

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!meal.trim()) return;
    const detected = identifyPreparations(meal);
    const names = detected.length ? detected : [meal.trim()];
    setMealAiConsent(false);
    setMealAiMessage("");
    setMealAiAmbiguities([]);
    setMealAiAnswers({});
    setMealAiError("");
    replacePreparations(names, meal.trim());
    setStage("ingredients");
  }

  async function understandMealWithAI() {
    if (!mealUnderstandingEnabled || !mealAiConsent || mealAiLoading || !meal.trim()) return;
    setMealAiLoading(true);
    setMealAiError("");
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session?.access_token) throw new Error("Please sign in again before asking Ahuva to understand your meal.");
      const clarificationNotes = mealAiAmbiguities.map((ambiguity, index) => {
        const answer = mealAiAnswers[index];
        return answer ? `Clarification: ${ambiguity.question} Answer: ${answer}` : "";
      }).filter(Boolean);
      const description = [meal.trim(), ...clarificationNotes].join("\n");
      const response = await fetch("/api/kitchen/understand", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + data.session.access_token,
        },
        body: JSON.stringify({ description, consent: true }),
      });
      const result = await response.json().catch(() => null) as {
        status?: string;
        message?: string;
        preparations?: MealUnderstandingPreparation[];
        ambiguities?: MealAmbiguity[];
        error?: string;
      } | null;
      if (!response.ok) throw new Error(result?.error || "Ahuva could not understand the meal just now. Please try again.");
      if (
        !result ||
        result.status !== "ready" ||
        typeof result.message !== "string" ||
        !Array.isArray(result.preparations) ||
        result.preparations.length < 1 ||
        result.preparations.length > 8 ||
        result.preparations.some((item) => !item || typeof item.name !== "string" || !item.name.trim() || !["high", "medium", "low"].includes(item.confidence))
      ) {
        throw new Error("Ahuva could not validate its interpretation. Please try describing the meal another way.");
      }
      const nextNames = result.preparations.map((item) => item.name.trim());
      replacePreparations(nextNames, description);
      setMealAiMessage(result.message.trim());
      setMealAiAmbiguities(Array.isArray(result.ambiguities) ? result.ambiguities : []);
      setMealAiAnswers({});
      setStage(Array.isArray(result.ambiguities) && result.ambiguities.length > 0 ? "review" : "ingredients");
    } catch (error) {
      setMealAiError(mealUnderstandingErrorMessage(error));
    } finally {
      setMealAiLoading(false);
      setMealAiConsent(false);
    }
  }

  function addPreparation() {
    const preparation = { id: `preparation-${makeId()}`, name: "", intendedUse: null };
    setPreparationItems((current) => [...current, preparation]);
    setSelectedPreparationId(preparation.id);
    if (!stepPreparationId) setStepPreparationId(preparation.id);
  }

  function updatePreparation(id: string, name: string) {
    setPreparationItems((current) => current.map((item) => item.id === id
      ? { ...item, name, intendedUse: item.intendedUse ?? identifyExplicitPreparationUse(meal, name) }
      : item));
  }

  function removePreparation(id: string) {
    if (preparationItems.length <= 1) return;
    const remaining = preparationItems.filter((item) => item.id !== id);
    setPreparationItems(remaining);
    setIngredients((current) => current.filter((item) => item.preparationId !== id));
    setCookingMethods((current) => { const next = { ...current }; delete next[id]; return next; });
    setQuantities((current) => { const next = { ...current }; delete next[id]; return next; });
    setScalePlans((current) => { const next = { ...current }; delete next[id]; return next; });
    setSodiumUseByPreparation((current) => { const next = { ...current }; delete next[id]; return next; });
    setCookingFatByPreparation((current) => { const next = { ...current }; delete next[id]; return next; });
    setIngredientDetailsByPreparation((current) => { const next = { ...current }; delete next[id]; return next; });
    setWorkspaceIngredientDrafts((current) => { const next = { ...current }; delete next[id]; return next; });
    setCookingSteps((current) => current.filter((step) => step.preparationId !== id));
    if (stepPreparationId === id) setStepPreparationId(remaining[0]?.id ?? "");
    if (selectedPreparationId === id) setSelectedPreparationId(remaining[0]?.id ?? "");
  }

  function addIngredient(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const lines = ingredientDraft.split(/\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) return;
    const grouped: Array<{ preparationId: string; name: string }> = [];
    for (const line of lines) {
      let preparationId = preparationItems[0]?.id;
      let ingredientText = line;
      if (preparationItems.length > 1) {
        const separator = line.indexOf(":");
        const label = separator >= 0 ? line.slice(0, separator).trim().toLocaleLowerCase() : "";
        const matchedPreparation = preparationItems.find((item) => item.name.trim().toLocaleLowerCase() === label);
        if (!matchedPreparation) {
          setSaveNotice("For several dishes, put the dish name before a colon on each line, then list its ingredients. Example: Rice: rice, onions, oil.");
          return;
        }
        preparationId = matchedPreparation.id;
        ingredientText = line.slice(separator + 1);
      }
      if (!preparationId) {
        setSaveNotice("Add a preparation before entering its ingredients.");
        return;
      }
      for (const name of ingredientText.split(/[,;]/).map((value) => value.trim()).filter(Boolean)) {
        grouped.push({ preparationId, name });
      }
    }
    if (!grouped.length) return;
    setIngredients((current) => {
      const next = [...current];
      for (const item of grouped) {
        if (!next.some((existing) => existing.preparationId === item.preparationId && existing.name.toLocaleLowerCase() === item.name.toLocaleLowerCase())) {
          next.push({ id: Number.parseInt(makeId(), 36), preparationId: item.preparationId, name: item.name, amount: "", unit: "", availability: "undecided" });
        }
      }
      return next;
    });
    setIngredientDraft("");
    setSaveNotice("");
  }

  function addWorkspaceIngredient(preparationId: string) {
    const values = (workspaceIngredientDrafts[preparationId] ?? "").split(/[,;\n]/).map((value) => value.trim()).filter(Boolean);
    if (!values.length) return;
    setIngredients((current) => {
      const next = [...current];
      for (const value of values) {
        if (!next.some((item) => item.preparationId === preparationId && item.name.toLowerCase() === value.toLowerCase())) {
          next.push({ id: Number.parseInt(makeId(), 36), preparationId, name: value, amount: "", unit: "", availability: "undecided" });
        }
      }
      return next;
    });
    setWorkspaceIngredientDrafts((current) => ({ ...current, [preparationId]: "" }));
  }

  function applyScaledAmounts(preparationId: string) {
    const entry = scalingByPreparation.find((item) => item.id === preparationId);
    if (!entry || entry.factor === null || !entry.supportedCount) return;
    setIngredients((current) => current.map((item) => {
      if (item.preparationId !== preparationId) return item;
      const scaled = scaleIngredientAmount(item.amount, entry.factor as number, understandIngredient(item.name).category);
      return scaled.supported ? { ...item, previousAmount: item.amount, amount: scaled.value, amountSource: "scaled_from_user_recipe" } : item;
    }));
    setQuantities((current) => ({ ...current, [preparationId]: entry.plan.targetBatch + " " + entry.plan.unit }));
    setScalePlans((current) => ({
      ...current,
      [preparationId]: { ...entry.plan, originalBatch: entry.plan.targetBatch, targetBatch: "" },
    }));
    setSaveNotice("Numeric ingredient amounts were scaled. Descriptive amounts were left unchanged for you to adjust.");
  }

  function updateIngredient(id: number, patch: Partial<Ingredient>) {
    setIngredients((current) => current.map((item) => {
      if (item.id !== id) return item;
      if (Object.prototype.hasOwnProperty.call(patch, "amount")) {
        return { ...item, ...patch, previousAmount: undefined, amountSource: "user_entered" };
      }
      return { ...item, ...patch };
    }));
  }

  function removeIngredient(id: number) {
    setIngredients((current) => current.filter((item) => item.id !== id));
  }

  async function copyShoppingList() {
    if (!shoppingListText) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(shoppingListText);
      setSaveNotice("Shopping list copied.");
    } catch {
      setSaveNotice("Copy is unavailable in this browser. The shopping list remains visible here.");
    }
  }

  function addImprovementToNotes(preparationId: string, note: string) {
    setCookingMethods((current) => {
      const existing = current[preparationId] ?? "";
      if (existing.includes(note)) return current;
      return { ...current, [preparationId]: existing ? existing + "\n" + note : note };
    });
    setSaveNotice("Added to your cooking notes. You can edit or remove it there.");
  }

  function addCookingStep(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!stepDraft.trim() || !stepPreparationId) return;
    setCookingSteps((current) => [...current, { id: makeId(), preparationId: stepPreparationId, text: stepDraft.trim(), done: false }]);
    setStepDraft("");
  }

  function updateCookingStep(id: string, patch: Partial<CookingStep>) {
    setCookingSteps((current) => current.map((step) => step.id === id ? { ...step, ...patch } : step));
  }

  function removeCookingStep(id: string) {
    setCookingSteps((current) => current.filter((step) => step.id !== id));
  }

  function saveCurrentDraft() {
    const draft = createCookingDraft({
      meal, stage, preparationItems, ingredients, ingredientDraft, workspaceIngredientDrafts, selectedPreparationId,
      quantities, scalePlans, cookingMethods, cookingSteps, stepDraft, stepPreparationId, clarificationIndex,
      sodiumUseByPreparation, cookingFatByPreparation, ingredientDetailsByPreparation,
    }, new Date().toISOString());
    if (!draft) {
      setSaveNotice("This meal could not be saved. Check the details and try again.");
      return;
    }
    try {
      window.localStorage.setItem(AHUVA_DRAFT_STORAGE_KEY, JSON.stringify(draft));
      window.dispatchEvent(new Event("ahuva-draft-change"));
      setSaveNotice("Saved on this device. It has not been sent to a server.");
    } catch {
      setSaveNotice("Your browser could not save this meal. Check available device storage.");
    }
  }

  function restoreSavedDraft() {
    try {
      const raw = window.localStorage.getItem(AHUVA_DRAFT_STORAGE_KEY);
      const draft = parseCookingDraft(raw);
      if (!draft) {
        setSaveNotice("The saved meal could not be read. It may be incomplete or from an older version.");
        window.dispatchEvent(new Event("ahuva-draft-change"));
        return;
      }
      const data = draft.data;
      setMeal(data.meal);
      const restoredStage = data.stage === "meal" || data.stage === "review" || data.stage === "ingredients" ? data.stage : "workspace";
      setStage(restoredStage);
      setPreparationItems(data.preparationItems);
      setIngredients(data.ingredients);
      setIngredientDraft(data.ingredientDraft);
      setWorkspaceIngredientDrafts(data.workspaceIngredientDrafts);
      setSelectedPreparationId(data.selectedPreparationId);
      setQuantities(data.quantities);
      setScalePlans(data.scalePlans);
      setCookingMethods(data.cookingMethods);
      setCookingSteps(data.cookingSteps);
      setStepDraft(data.stepDraft);
      setStepPreparationId(data.stepPreparationId);
      setSodiumUseByPreparation(data.sodiumUseByPreparation);
      setCookingFatByPreparation(data.cookingFatByPreparation);
      setIngredientDetailsByPreparation(data.ingredientDetailsByPreparation);
      setClarificationIndex(data.clarificationIndex);
      setSaveNotice("Saved meal restored from this device.");
    } catch {
      setSaveNotice("Your browser could not access the saved meal.");
    }
  }

  function deleteSavedDraft() {
    try {
      window.localStorage.removeItem(AHUVA_DRAFT_STORAGE_KEY);
      window.dispatchEvent(new Event("ahuva-draft-change"));
      setSaveNotice("Saved meal removed from this device.");
    } catch {
      setSaveNotice("Your browser could not remove the saved meal.");
    }
  }

  function reset() {
    setMeal("");
    setPreparationItems([]);
    setIngredients([]);
    setIngredientDraft("");
    setWorkspaceIngredientDrafts({});
    setSelectedPreparationId("");
    setQuantities({});
    setScalePlans({});
    setCookingMethods({});
    setCookingSteps([]);
    setStepDraft("");
    setStepPreparationId("");
    setSodiumUseByPreparation({});
    setCookingFatByPreparation({});
    setIngredientDetailsByPreparation({});
    setClarificationIndex(0);
    setMealAiConsent(false);
    setMealAiLoading(false);
    setMealAiError("");
    setMealAiMessage("");
    setMealAiAmbiguities([]);
    setMealAiAnswers({});
    setAssistantMode("your-way");
    setAssistantConsent(false);
    setAssistantLoading(false);
    setAssistantError("");
    setAssistantResponse(null);
    setAssistantConversation([]);
    setAssistantFollowUp("");
    setStage("meal");
    setSaveNotice("");
  }

  return (
    <main className="min-h-screen bg-[#F8F7F1] px-4 pb-28 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-6xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Ahuva · Kitchen Studio</p>
          <h1 className="mt-1 font-serif text-3xl leading-none">Your meal, made better.</h1>
        </div>
        <div className="flex items-center gap-2">
          {stage !== "meal" && <button type="button" onClick={saveCurrentDraft} className="rounded-full border border-[#AABBAA] bg-white/70 px-3 py-2 text-xs font-semibold text-[#315B49]">Save meal</button>}
          <Link href="/kitchen/cooking" className="rounded-full border border-[#183D30]/10 bg-white/70 px-3 py-2 text-xs text-[#64796C]">Cooking home</Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.78fr)] lg:gap-10 lg:pt-12">
        <section className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">Cook with Ahuva</p>
          <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
            {stage === "meal" ? "What are you in the mood to prepare?" : stage === "review" ? "Does this match what you want to make?" : stage === "ingredients" ? "Tell Ahuva what goes into it." : stage === "clarify" ? "A couple of details will help." : stage === "lifecycle" ? "How do you plan to use each dish?" : stage === "quantity" ? "How much are you making?" : "Let’s make this meal work beautifully."}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#68796E]">
            {stage === "meal" ? "Start with the meal you want to make. Add the ingredients you have or plan to use, and Ahuva will help you work through them." : stage === "review" ? "Ahuva has made an initial interpretation. Check the dishes and preparations, correct their names, add anything missing or remove anything that does not belong." : stage === "ingredients" ? "Add the ingredients you have or plan to use. You can change anything before moving on." : stage === "clarify" ? "Ahuva only asks about details that affect the cooking guidance. If you are unsure, you can say so." : stage === "lifecycle" ? "Because you mentioned preparing ahead or using food later, Ahuva is checking the intended use of each preparation. This is not a serving-size question." : stage === "quantity" ? "Set the amount you intend to prepare for each dish. Use a measure that makes sense in your kitchen; this is not about how much anyone should eat." : "Your meal details stay together here. You remain in control of every ingredient and change."}
          </p>

          <div className="mt-7 space-y-4">
              {stage === "meal" && hasSavedDraft && (
                <div className="rounded-xl border border-[#DCE4DA] bg-white p-4">
                  <p className="text-sm font-semibold text-[#315B49]">You have a saved meal on this device.</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={restoreSavedDraft} className="rounded-full bg-[#183D30] px-4 py-2 text-xs font-semibold text-white">Restore saved meal</button>
                    <button type="button" onClick={deleteSavedDraft} className="text-xs text-[#718477] underline underline-offset-4">Delete saved meal</button>
                  </div>
                </div>
              )}
              {saveNotice && <p role="status" className="rounded-lg bg-[#EEF3EA] px-3 py-2 text-xs leading-5 text-[#526B5A]">{saveNotice}</p>}

            {stage === "meal" && (
              <form onSubmit={start} className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7">
                <label htmlFor="ahuva-meal" className="block text-sm font-semibold">What would you like to cook?</label>
                <textarea id="ahuva-meal" autoFocus rows={4} value={meal} onChange={(event) => { setMeal(event.target.value); setMealAiConsent(false); setMealAiError(""); setMealAiMessage(""); setMealAiAmbiguities([]); setMealAiAnswers({}); }} placeholder="For example: pasta with tomato sauce, vegetable stir-fry, or chicken curry." className="mt-3 w-full resize-y rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-4 text-[15px] leading-7 outline-none placeholder:text-[#9AA89D] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
                {mealUnderstandingEnabled ? (
                  <>
                    <label className="mt-4 flex items-start gap-3 rounded-xl border border-[#E5EAE2] bg-[#F7F9F5] p-3 text-xs leading-5 text-[#68796E]">
                      <input type="checkbox" checked={mealAiConsent} onChange={(event) => setMealAiConsent(event.target.checked)} className="mt-1" />
                      <span>I agree to send only this meal description and a random request-scoped ID (not my Sanctos account ID) to DeepSeek for meal understanding. No Sanctos profile or health records are attached. I will not include personal or sensitive health details.</span>
                    </label>
                    <DeepSeekDataDisclosure />
                  </>
                ) : (
                  <p className="mt-4 rounded-xl bg-[#F5F8F2] p-3 text-xs leading-5 text-[#718477]">AI meal understanding is not enabled in this Preview. No meal details are sent to DeepSeek. You can continue with the manual preparation setup.</p>
                )}
                {mealAiError && <p role="alert" className="mt-3 text-xs leading-5 text-[#8A4C3B]">{mealAiError}</p>}
                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  <button type="submit" disabled={!meal.trim() || mealAiLoading} className="rounded-full border border-[#AABBAA] px-5 py-3 text-sm font-semibold text-[#315B49] transition hover:bg-[#F1F5EF] disabled:cursor-not-allowed disabled:opacity-40">Continue with this meal</button>
                  {mealUnderstandingEnabled && <button type="button" onClick={understandMealWithAI} disabled={!meal.trim() || !mealAiConsent || mealAiLoading} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-40">{mealAiLoading ? "Ahuva is understanding…" : "Understand my meal"} <span aria-hidden="true">→</span></button>}
                </div>
              </form>
            )}

            {stage === "review" && (
              <div className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7">
                <div className="rounded-xl bg-[#F5F8F2] p-4"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Your meal idea</p><p className="mt-1 text-sm font-medium">{meal}</p></div>
                {mealAiMessage && <div className="mt-4 rounded-xl border border-[#DCE4DA] p-4"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">AI meal interpretation</p><p className="mt-1 text-sm leading-6 text-[#315B49]">{mealAiMessage}</p><p className="mt-2 text-[10px] leading-5 text-[#87958A]">AI-generated interpretation may be inaccurate. Review and correct the preparations before continuing.</p></div>}
                {mealAiAmbiguities.length > 0 && <div className="mt-4 rounded-xl border border-[#DCE4DA] p-4">
                  <p className="text-sm font-semibold text-[#315B49]">Ahuva found a detail worth confirming.</p>
                  <p className="mt-1 text-xs leading-5 text-[#718477]">You can answer and ask Ahuva to recheck, or continue with this interpretation and edit the preparations yourself.</p>
                  <div className="mt-3 space-y-4">{mealAiAmbiguities.map((ambiguity, index) => <div key={index}>
                    <p className="text-xs font-semibold text-[#526B5A]">{ambiguity.question}</p>
                    <select value={mealAiAnswers[index] ?? ""} onChange={(event) => setMealAiAnswers((current) => ({ ...current, [index]: event.target.value }))} className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm outline-none focus:border-[#789780]">
                      <option value="">Choose an answer</option>
                      {ambiguity.options.map((option, optionIndex) => <option key={optionIndex} value={option}>{option}</option>)}
                    </select>
                  </div>)}</div>
                  <label className="mt-4 flex items-start gap-3 rounded-xl bg-[#F7F9F5] p-3 text-xs leading-5 text-[#68796E]">
                    <input type="checkbox" checked={mealAiConsent} onChange={(event) => setMealAiConsent(event.target.checked)} className="mt-1" />
                    <span>I agree to send the original meal description and the clarification answers I selected to DeepSeek for this recheck. No Sanctos profile or health records are attached. I will not include personal or sensitive health details.</span>
                  </label>
                  <DeepSeekDataDisclosure />
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" onClick={understandMealWithAI} disabled={!mealAiConsent || mealAiLoading || mealAiAmbiguities.some((_, index) => !mealAiAnswers[index])} className="rounded-full bg-[#183D30] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-40">{mealAiLoading ? "Rechecking…" : "Apply answers and recheck"}</button>
                    <button type="button" onClick={() => { setMealAiAmbiguities([]); setMealAiAnswers({}); }} className="rounded-full border border-[#AABBAA] px-4 py-2.5 text-xs font-semibold text-[#315B49]">Continue with this interpretation</button>
                  </div>
                  {mealAiError && <p role="alert" className="mt-3 text-xs text-[#8A4C3B]">{mealAiError}</p>}
                </div>}
                <div className="mt-5"><p className="text-sm font-semibold">Preparations Ahuva identified</p><p className="mt-1 text-xs leading-5 text-[#718477]">This is a starting interpretation, not a final decision. You can rename, add or remove preparations.</p></div>
                <div className="mt-4 space-y-3">{preparationItems.map((preparation, index) => <div key={preparation.id} className="flex items-center gap-2"><span className="w-5 shrink-0 text-xs text-[#87958A]">{index + 1}.</span><input aria-label={`Preparation ${index + 1}`} value={preparation.name} onChange={(event) => updatePreparation(preparation.id, event.target.value)} placeholder="Name this dish or preparation" className="min-w-0 flex-1 rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm outline-none focus:border-[#789780]" /><button type="button" onClick={() => removePreparation(preparation.id)} disabled={preparationItems.length <= 1} aria-label={`Remove preparation ${index + 1}`} className="rounded-lg px-2 py-2 text-lg text-[#718477] disabled:opacity-30">×</button></div>)}</div>
                <button type="button" onClick={addPreparation} className="mt-4 rounded-full border border-[#AABBAA] px-4 py-2 text-xs font-semibold text-[#315B49]">+ Add another preparation</button>
                <div className="mt-6 flex items-center justify-between gap-3"><button type="button" onClick={() => setStage("meal")} className="text-sm text-[#718477] underline underline-offset-4">Edit meal idea</button><button type="button" onClick={() => { setSelectedPreparationId(preparationItems[0]?.id ?? ""); setStage("ingredients"); }} disabled={!preparationItems.length || preparationItems.some((item) => !item.name.trim())} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40">Confirm preparations <span aria-hidden="true">→</span></button></div>
              </div>
            )}

            {stage === "ingredients" && (
              <div className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7">
                <div className="rounded-xl bg-[#F5F8F2] p-4"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Your meal</p><p className="mt-1 font-medium">{meal}</p></div>
                {mealAiMessage && <div className="mt-4 rounded-xl border border-[#DCE4DA] bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Ahuva’s understanding</p><p className="mt-1 text-sm leading-6 text-[#315B49]">{mealAiMessage}</p></div>}
                <div className="mt-5">
                  <div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-[#315B49]">What are you preparing?</p><button type="button" onClick={addPreparation} className="text-xs font-semibold text-[#315B49] underline underline-offset-4">+ Add another</button></div>
                  <div className="mt-3 space-y-2">{preparationItems.map((preparation, index) => <div key={preparation.id} className="flex items-center gap-2"><input aria-label={`Preparation ${index + 1}`} value={preparation.name} onChange={(event) => updatePreparation(preparation.id, event.target.value)} placeholder="Dish or preparation" className="min-w-0 flex-1 rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm outline-none focus:border-[#789780]" /><button type="button" onClick={() => removePreparation(preparation.id)} disabled={preparationItems.length <= 1} aria-label={`Remove preparation ${index + 1}`} className="rounded-lg px-2 py-2 text-lg text-[#718477] disabled:opacity-30">×</button></div>)}</div>
                </div>
                <form onSubmit={addIngredient} className="mt-5">
                  <label htmlFor="ahuva-ingredients" className="block text-sm font-semibold">Which ingredients will you use?</label>
                  <p className="mt-1 text-xs leading-5 text-[#718477]">Add ingredients for the whole meal in one place. For multiple dishes, put each dish on its own line: dish name, colon, then its ingredients.</p>
                  {preparationItems.length > 1 && <p className="mt-3 rounded-lg bg-[#F5F8F2] px-3 py-2 text-xs leading-5 text-[#526B5A]">Example: {preparationItems[0]?.name}: ingredient one, ingredient two. {preparationItems[1]?.name}: ingredient three, ingredient four.</p>}
                  <textarea id="ahuva-ingredients" autoFocus rows={5} value={ingredientDraft} onChange={(event) => setIngredientDraft(event.target.value)} placeholder={preparationItems.length > 1 ? preparationItems.map((item) => item.name + ": ").join("\n") : "Tomatoes, garlic, onions, cooking oil, herbs..."} className="mt-3 w-full resize-y rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm leading-6 outline-none placeholder:text-[#9AA89D] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
                  <div className="mt-3 flex justify-end"><button type="submit" disabled={!ingredientDraft.trim()} className="rounded-full border border-[#AABBAA] px-4 py-2 text-xs font-semibold text-[#315B49] disabled:opacity-40">Add ingredients</button></div>
                </form>
                {ingredients.length > 0 && <div className="mt-5 border-t border-[#E8ECE5] pt-4"><p className="text-xs font-semibold text-[#526B5A]">Ingredients added to each preparation</p><div className="mt-3 space-y-3">{preparationItems.map((preparation) => {
                  const group = ingredients.filter((item) => item.preparationId === preparation.id);
                  if (!group.length) return null;
                  return <div key={preparation.id} className="rounded-xl bg-[#F5F8F2] p-3"><p className="text-xs font-semibold text-[#315B49]">{preparation.name}</p><div className="mt-2 flex flex-wrap gap-2">{group.map((item) => <span key={item.id} className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs text-[#315B49]"><span className="min-w-0"><span className="block">{item.name}</span><span className="mt-0.5 block text-[10px] text-[#87958A]">{understandIngredient(item.name).category ?? "Custom ingredient · kept as entered"}</span></span><button type="button" aria-label={"Remove " + item.name + " from " + preparation.name} onClick={() => removeIngredient(item.id)} className="text-[#718477]">×</button></span>)}</div></div>;
                })}</div></div>}
                <div className="mt-6 flex items-center justify-between gap-3"><button type="button" onClick={() => setStage("meal")} className="text-sm text-[#718477] underline underline-offset-4">Edit meal</button><button type="button" onClick={continueFromIngredients} disabled={!ingredients.length} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40">Continue <span aria-hidden="true">→</span></button></div>
              </div>
            )}

            {stage === "clarify" && currentClarification && (
              <form onSubmit={continueClarification} className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Ahuva’s clarification · {clarificationIndex + 1} of {clarificationQueue.length}</p>
                <div className="mt-4 rounded-xl bg-[#F5F8F2] p-4">
                  <p className="text-xs font-semibold text-[#718477]">For this preparation</p>
                  <p className="mt-1 text-sm font-semibold text-[#315B49]">{currentClarification.preparationName}</p>
                </div>
                {currentClarification.type === "ingredient" && (
                  <div className="mt-5">
                    <label htmlFor="ahuva-ingredient-details" className="block text-sm font-semibold">A little more detail about these ingredients</label>
                    <div className="mt-2 space-y-2">{currentClarification.ingredientClarifications?.map((item) => <p key={item.name} className="text-xs leading-5 text-[#718477]"><span className="font-semibold">{item.name}:</span> {item.prompt}</p>)}</div>
                    <textarea id="ahuva-ingredient-details" autoFocus rows={3} value={ingredientDetailsByPreparation[currentClarification.preparationId] ?? ""} onChange={(event) => setIngredientDetailsByPreparation((current) => ({ ...current, [currentClarification.preparationId]: event.target.value }))} placeholder="Add the details you know, or say you are not sure." className="mt-3 w-full resize-y rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm outline-none focus:border-[#789780]" />
                  </div>
                )}
                {currentClarification.type === "sodium" && (
                  <div className="mt-5">
                    <label htmlFor="ahuva-sodium-use" className="block text-sm font-semibold">How do you use the salty seasonings in this preparation?</label>
                    <p className="mt-1 text-xs leading-5 text-[#718477]">For example, how much salt or how many stock cubes do you usually add? “I’m not sure” is a useful answer too.</p>
                    <textarea id="ahuva-sodium-use" autoFocus rows={3} value={sodiumUseByPreparation[currentClarification.preparationId] ?? ""} onChange={(event) => setSodiumUseByPreparation((current) => ({ ...current, [currentClarification.preparationId]: event.target.value }))} placeholder="e.g. One stock cube and a little salt, added to taste" className="mt-3 w-full resize-y rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm outline-none focus:border-[#789780]" />
                  </div>
                )}
                {currentClarification.type === "fat" && (
                  <div className="mt-5">
                    <label htmlFor="ahuva-cooking-fat" className="block text-sm font-semibold">Which cooking oil or fat do you use for this preparation?</label>
                    <p className="mt-1 text-xs leading-5 text-[#718477]">Name the one you use, such as palm, groundnut, sunflower or olive oil.</p>
                    <input id="ahuva-cooking-fat" autoFocus value={cookingFatByPreparation[currentClarification.preparationId] ?? ""} onChange={(event) => setCookingFatByPreparation((current) => ({ ...current, [currentClarification.preparationId]: event.target.value }))} placeholder="e.g. Groundnut oil" className="mt-3 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm outline-none focus:border-[#789780]" />
                  </div>
                )}
                <p className="mt-4 text-xs leading-5 text-[#87958A]">Answer if you can, or leave it blank and continue. Ahuva will not guess.</p>
                <div className="mt-6 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => setStage("ingredients")} className="text-sm text-[#718477] underline underline-offset-4">Back</button>
                  <button type="submit" className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white">{clarificationIndex + 1 < clarificationQueue.length ? "Next question" : "Continue to batch size"} <span aria-hidden="true">→</span></button>
                </div>
              </form>
            )}
            {stage === "clarify" && !currentClarification && (
              <div className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 sm:p-7">
                <p className="text-sm text-[#526B5A]">No further details are needed.</p>
                <button type="button" onClick={continueAfterClarification} className="mt-4 rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white">Continue</button>
              </div>
            )}

            {stage === "lifecycle" && (
              <div className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7">
                <p className="text-sm leading-6 text-[#526B5A]">Different dishes in the same meal can have different plans. Choose the intended use for each one; Ahuva will not infer it from the dish, cuisine or amount.</p>
                <div className="mt-5 space-y-4">{preparationItems.map((preparation) => (
                  <div key={preparation.id} className="rounded-xl bg-[#F5F8F2] p-4">
                    <p className="text-sm font-semibold text-[#315B49]">{preparation.name}</p>
                    <label htmlFor={"ahuva-use-" + preparation.id} className="mt-3 block text-xs font-semibold text-[#526B5A]">How will you use this preparation?</label>
                    <select id={"ahuva-use-" + preparation.id} value={preparation.intendedUse ?? ""} onChange={(event) => updatePreparationUse(preparation.id, (event.target.value || null) as Preparation["intendedUse"])} className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780]">
                      <option value="">Choose an intended use</option>
                      <option value="single_occasion">One eating occasion</option>
                      <option value="extended_use">Keep for later meals / more than one occasion</option>
                      <option value="undecided">Not sure yet</option>
                    </select>
                    {preparation.intendedUse === "extended_use" && <p className="mt-2 text-[11px] leading-5 text-[#718477]">Ahuva will keep this batch context separate. It will not invent storage times or food-safety instructions.</p>}
                    {preparation.intendedUse === "undecided" && <p className="mt-2 text-[11px] leading-5 text-[#718477]">You can decide later. No extended-use assumptions will be made.</p>}
                  </div>
                ))}</div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button type="button" onClick={() => setStage("ingredients")} className="text-sm text-[#718477] underline underline-offset-4">Back</button>
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" onClick={decideLifecycleLater} className="text-xs text-[#718477] underline underline-offset-4">Decide later</button>
                    <button type="button" onClick={continueLifecycle} disabled={preparationItems.some((item) => item.intendedUse === null)} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40">Continue to batch size <span aria-hidden="true">→</span></button>
                  </div>
                </div>
              </div>
            )}

            {stage === "quantity" && (
              <form onSubmit={(event) => { event.preventDefault(); setStage("workspace"); }} className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7">
                <p className="block text-sm font-semibold">How much of each preparation do you want to make?</p>
                <p className="mt-1 text-xs leading-5 text-[#718477]">Describe the amount in the way that makes sense in your kitchen: cups, a small pot, a family pot or another familiar measure. This is the amount you intend to cook, not how much anyone should eat. You can leave an amount undecided.</p>
                <div className="mt-4 space-y-3">{preparationItems.map((preparation, index) => <div key={preparation.id}><label htmlFor={"ahuva-quantity-" + preparation.id} className="block text-xs font-semibold text-[#526B5A]">{preparation.name}</label><input id={"ahuva-quantity-" + preparation.id} autoFocus={index === 0} value={quantities[preparation.id] ?? ""} onChange={(event) => setQuantities((current) => ({ ...current, [preparation.id]: event.target.value }))} placeholder="e.g. 4 cups, a medium pot, or 6 pieces" className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm outline-none focus:border-[#789780]" /></div>)}</div>
                <div className="mt-5 space-y-4"><p className="text-sm font-semibold">How do you usually prepare each dish? <span className="font-normal text-[#8A998D]">(optional)</span></p>{preparationItems.map((preparation) => <div key={preparation.id}><label htmlFor={"ahuva-method-" + preparation.id} className="block text-xs font-semibold text-[#526B5A]">{preparation.name}</label><textarea id={"ahuva-method-" + preparation.id} rows={3} value={cookingMethods[preparation.id] ?? ""} onChange={(event) => setCookingMethods((current) => ({ ...current, [preparation.id]: event.target.value }))} placeholder="Any method, equipment or preference Ahuva should preserve?" className="mt-2 w-full resize-y rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm outline-none focus:border-[#789780]" /></div>)}</div>
                <div className="mt-6 flex items-center justify-between gap-3"><button type="button" onClick={() => setStage(shouldAskPreparationLifecycle(meal) ? "lifecycle" : "ingredients")} className="text-sm text-[#718477] underline underline-offset-4">Back</button><button type="submit" className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white">Build my meal workspace <span aria-hidden="true">→</span></button></div>
              </form>
            )}

            {stage === "workspace" && (
              <div className="space-y-4">
                <section className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 sm:p-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Your confirmed ingredients</p>
                  <h3 className="mt-2 font-serif text-2xl">Each dish, kept in its place.</h3>
                  <p className="mt-2 text-xs leading-5 text-[#718477]">Enter the amount and unit you actually use for each preparation. A shared ingredient can have a different measurement in each dish. These are your measurements, not prescribed portions.</p>
                  <div className="mt-5 space-y-4">
                    {preparationItems.map((preparation) => {
                      const group = ingredients.filter((item) => item.preparationId === preparation.id);
                      return <div key={preparation.id} className="rounded-xl border border-[#E8ECE5] p-4">
                        <div className="flex items-center justify-between gap-3"><input aria-label={"Preparation name for " + preparation.name} value={preparation.name} onChange={(event) => updatePreparation(preparation.id, event.target.value)} className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-1 py-1 text-sm font-semibold text-[#315B49] outline-none focus:border-[#DCE4DA]" /><span className="text-[10px] text-[#87958A]">{group.length} ingredient{group.length === 1 ? "" : "s"}</span></div>
                        <p className="mt-2 text-[10px] leading-5 text-[#718477]">Intended use: {preparation.intendedUse === "single_occasion" ? "One eating occasion" : preparation.intendedUse === "extended_use" ? "More than one occasion" : preparation.intendedUse === "undecided" ? "Not decided" : "Not specified"}. This records your plan; it does not assess storage safety or safe duration.</p>
                        <div className="mt-2 flex items-center gap-2"><label htmlFor={"workspace-use-" + preparation.id} className="shrink-0 text-[10px] font-semibold text-[#87958A]">Intended use</label><select id={"workspace-use-" + preparation.id} value={preparation.intendedUse ?? ""} onChange={(event) => updatePreparationUse(preparation.id, (event.target.value || null) as Preparation["intendedUse"])} className="min-w-0 flex-1 rounded-lg border border-[#E2E9DF] bg-[#FBFCF9] px-2 py-2 text-[11px] text-[#526B5A] outline-none focus:border-[#789780]"><option value="">Not specified</option><option value="single_occasion">One occasion</option><option value="extended_use">Use across occasions</option><option value="undecided">Not sure yet</option></select></div>
                        {group.length ? <ul className="mt-3 space-y-3">{group.map((item) => <li key={item.id} className="flex items-center justify-between gap-3"><span className="min-w-0"><input aria-label={"Ingredient name in " + preparation.name} value={item.name} onChange={(event) => updateIngredient(item.id, { name: event.target.value })} className="block w-full min-w-0 rounded-md border border-transparent bg-transparent py-1 text-sm text-[#526B5A] outline-none focus:border-[#DCE4DA]" /><span className="mt-0.5 block text-[10px] text-[#87958A]">{understandIngredient(item.name).category ?? "Custom ingredient · kept as entered"}</span></span><div className="flex w-44 shrink-0 flex-col gap-1.5"><input aria-label={"Amount of " + item.name + " for " + preparation.name} inputMode="decimal" value={item.amount} onChange={(event) => updateIngredient(item.id, { amount: event.target.value })} placeholder="Amount" className="min-w-0 w-20 rounded-lg border border-[#E2E9DF] bg-[#FBFCF9] px-2 py-2 text-right text-xs outline-none focus:border-[#789780]" />{item.amountSource === "scaled_from_user_recipe" && <span className="text-[9px] text-[#718477]">Scaled from {item.previousAmount || "your previous amount"}</span>}<select aria-label={"Unit for " + item.name + " in " + preparation.name} value={item.unit} onChange={(event) => updateIngredient(item.id, { unit: event.target.value })} className="min-w-0 flex-1 rounded-lg border border-[#E2E9DF] bg-[#FBFCF9] px-1.5 py-2 text-xs outline-none focus:border-[#789780]"><option value="">Unit</option>{AMOUNT_UNITS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select><select aria-label={"Shopping status for " + item.name + " in " + preparation.name} value={item.availability} onChange={(event) => updateIngredient(item.id, { availability: event.target.value as Ingredient["availability"] })} className="mt-2 w-full rounded-lg border border-[#E2E9DF] bg-[#FBFCF9] px-2 py-2 text-[11px] outline-none focus:border-[#789780]"><option value="undecided">Shopping: not decided</option><option value="have">Already have</option><option value="buy">Need to buy</option></select></div></li>)}</ul> : <p className="mt-3 text-xs text-[#87958A]">No ingredients added to this preparation yet.</p>}
                        <form onSubmit={(event) => { event.preventDefault(); addWorkspaceIngredient(preparation.id); }} className="mt-4 flex gap-2"><input aria-label={"Add ingredient to " + preparation.name} value={workspaceIngredientDrafts[preparation.id] ?? ""} onChange={(event) => setWorkspaceIngredientDrafts((current) => ({ ...current, [preparation.id]: event.target.value }))} placeholder="Add another ingredient" className="min-w-0 flex-1 rounded-lg border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-2 text-xs outline-none focus:border-[#789780]" /><button type="submit" disabled={!(workspaceIngredientDrafts[preparation.id] ?? "").trim()} className="rounded-lg border border-[#AABBAA] px-3 py-2 text-xs font-semibold text-[#315B49] disabled:opacity-40">Add</button></form>
                        {(() => {
                          const scaling = scalingByPreparation.find((item) => item.id === preparation.id);
                          if (!scaling) return null;
                          return <div className="mt-5 border-t border-[#E8ECE5] pt-4">
                            <p className="text-xs font-semibold text-[#315B49]">Scale your own recipe</p>
                            <p className="mt-1 text-[11px] leading-5 text-[#718477]">If you already have ingredient measurements, Ahuva can scale those measurements to a different batch size. This changes the amount being cooked, not anyone’s eating portion.</p>
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <label className="text-[10px] font-semibold text-[#718477]">Original batch
                                <input type="number" min="0.01" step="any" value={scaling.plan.originalBatch} onChange={(event) => setScalePlans((current) => ({ ...current, [preparation.id]: { ...scaling.plan, originalBatch: event.target.value } }))} placeholder="e.g. 4" className="mt-1 w-full rounded-lg border border-[#DCE4DA] bg-[#FBFCF9] px-2 py-2 text-xs text-[#315B49] outline-none focus:border-[#789780]" />
                              </label>
                              <label className="text-[10px] font-semibold text-[#718477]">New batch
                                <input type="number" min="0.01" step="any" value={scaling.plan.targetBatch} onChange={(event) => setScalePlans((current) => ({ ...current, [preparation.id]: { ...scaling.plan, targetBatch: event.target.value } }))} placeholder="e.g. 6" className="mt-1 w-full rounded-lg border border-[#DCE4DA] bg-[#FBFCF9] px-2 py-2 text-xs text-[#315B49] outline-none focus:border-[#789780]" />
                              </label>
                            </div>
                            <label className="mt-2 block text-[10px] font-semibold text-[#718477]">Same measure for both batch sizes
                              <select value={scaling.plan.unit} onChange={(event) => setScalePlans((current) => ({ ...current, [preparation.id]: { ...scaling.plan, unit: event.target.value } }))} className="mt-1 w-full rounded-lg border border-[#DCE4DA] bg-[#FBFCF9] px-2 py-2 text-xs text-[#315B49] outline-none focus:border-[#789780]">{["cup", "pot", "kg", "g", "L", "ml", "piece", "other"].map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select>
                            </label>
                            {scaling.factor !== null ? <div className="mt-3 rounded-lg bg-[#F5F8F2] p-3">
                              <p className="text-xs font-semibold text-[#315B49]">Scale factor: {Math.round(scaling.factor * 100) / 100}×</p>
                              <p className="mt-1 text-[10px] leading-5 text-[#718477]">Only numeric amounts for recognised staples, vegetables, proteins and legumes are scaled. Seasonings, fats, sweeteners, liquids, unclassified ingredients, ranges and “to taste” stay unchanged for your judgement.</p>
                              <ul className="mt-2 space-y-1">{scaling.items.map((item) => <li key={item.id} className="flex justify-between gap-2 text-[11px]"><span className="text-[#526B5A]">{item.name}</span><span className="shrink-0 text-[#718477]">{item.scaled.supported ? item.amount + (item.unit ? " " + item.unit : "") + " → " + item.scaled.value + (item.unit ? " " + item.unit : "") : item.amount ? "Kept unchanged" : "Add an amount first"}</span></li>)}</ul>
                              <button type="button" onClick={() => applyScaledAmounts(preparation.id)} disabled={!scaling.supportedCount} className="mt-3 rounded-full bg-[#183D30] px-4 py-2 text-[11px] font-semibold text-white disabled:opacity-40">Apply supported amounts</button>
                            </div> : <p className="mt-2 text-[10px] leading-5 text-[#87958A]">Enter positive batch sizes in the same measure to preview a scale.</p>}
                          </div>;
                        })()}
                      </div>;
                    })}
                  </div>
                </section>
                <section className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 sm:p-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Ahuva&apos;s cooking guidance</p>
                  <h3 className="mt-2 font-serif text-2xl">A second pair of eyes on your meal.</h3>
                  <p className="mt-2 text-xs leading-5 text-[#718477]">Ask Ahuva to review your meal, suggest optional improvements or guide the cooking process. Your confirmed ingredients remain separate from Ahuva&apos;s suggestions.</p>
                  {!assistantEnabled ? (
                    <div className="mt-4 rounded-xl bg-[#F5F8F2] p-4">
                      <p className="text-sm font-semibold text-[#315B49]">AI cooking assistance is not enabled in this Preview.</p>
                      <p className="mt-1 text-xs leading-5 text-[#718477]">No meal details are sent to DeepSeek. The manual cooking workspace remains available. The AI feature will stay disabled until its separate approval gates are authorised.</p>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-4">
                      <label className="block text-xs font-semibold text-[#526B5A]">How should Ahuva approach this meal?
                        <select value={assistantMode} onChange={(event) => setAssistantMode(event.target.value as AssistantMode)} className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm font-normal outline-none focus:border-[#789780]">
                          <option value="your-way">Your Way — preserve my method and offer optional guidance</option>
                          <option value="ahuvas-way">Ahuva&apos;s Way — show an optional alternative cooking approach</option>
                        </select>
                      </label>
                      <label className="flex items-start gap-3 rounded-xl bg-[#F5F8F2] p-3 text-xs leading-5 text-[#526B5A]">
                        <input type="checkbox" checked={assistantConsent} onChange={(event) => setAssistantConsent(event.target.checked)} className="mt-1" />
                        <span>I consent to sending this meal description, preparation names, intended batch amounts, ingredients, seasoning details, cooking methods, notes and recent follow-up conversation to DeepSeek for this request. A random request-scoped ID is used instead of my Sanctos account ID. No Sanctos profile or health records are attached. I will not include personal or sensitive health details. This consent applies to one request only.</span>
                      </label>
                      <DeepSeekDataDisclosure />
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => askCookingAssistant("meal_review")} disabled={!assistantConsent || assistantLoading} className="rounded-full bg-[#183D30] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-40">Review my meal</button>
                        <button type="button" onClick={() => askCookingAssistant("improve")} disabled={!assistantConsent || assistantLoading} className="rounded-full border border-[#AABBAA] px-4 py-2.5 text-xs font-semibold text-[#315B49] disabled:opacity-40">Suggest improvements</button>
                        <button type="button" onClick={() => askCookingAssistant("guided_cooking")} disabled={!assistantConsent || assistantLoading} className="rounded-full border border-[#AABBAA] px-4 py-2.5 text-xs font-semibold text-[#315B49] disabled:opacity-40">Guide me through cooking</button>
                      </div>
                      <div>
                        <label htmlFor="ahuva-assistant-follow-up" className="block text-xs font-semibold text-[#526B5A]">Ask a follow-up</label>
                        <textarea id="ahuva-assistant-follow-up" rows={2} value={assistantFollowUp} onChange={(event) => setAssistantFollowUp(event.target.value)} placeholder="Ask about an ingredient, method or suggestion..." className="mt-2 w-full resize-y rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm outline-none focus:border-[#789780]" />
                        <div className="mt-2 flex justify-end"><button type="button" onClick={() => askCookingAssistant("follow_up")} disabled={!assistantConsent || !assistantFollowUp.trim() || assistantLoading} className="rounded-full border border-[#AABBAA] px-4 py-2 text-xs font-semibold text-[#315B49] disabled:opacity-40">Send follow-up</button></div>
                      </div>
                      {assistantLoading && <p role="status" className="text-xs text-[#718477]">Ahuva is reviewing the cooking details…</p>}
                      {assistantError && <p role="alert" className="rounded-lg bg-[#FFF5F2] p-3 text-xs leading-5 text-[#8A4C3B]">{assistantError}</p>}
                      {assistantResponse && (
                        <div className="space-y-4 border-t border-[#E8ECE5] pt-4">
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">AI-generated guidance · review before use</p>
                          <div>
                            <p className="text-sm font-semibold text-[#315B49]">{assistantResponse.assistantMessage}</p>
                            {assistantResponse.interpretation && <p className="mt-2 text-xs leading-5 text-[#718477]">{assistantResponse.interpretation}</p>}
                          </div>
                          {assistantResponse.recommendations.length > 0 && <div className="space-y-2">{assistantResponse.recommendations.map((recommendation, index) => <div key={index} className="rounded-lg bg-[#F5F8F2] p-3"><p className="text-xs font-semibold text-[#315B49]">{recommendation.title}</p><p className="mt-1 text-xs leading-5 text-[#526B5A]">{recommendation.detail}</p></div>)}</div>}
                          {assistantResponse.preparationGuidance.map((guidance) => (
                            <div key={guidance.preparationId} className="rounded-xl border border-[#E8ECE5] p-4">
                              <h4 className="text-sm font-semibold text-[#315B49]">{guidance.preparationName}</h4>
                              <p className="mt-1 text-xs leading-5 text-[#526B5A]">{guidance.assistantMessage}</p>
                              {guidance.questions.length > 0 && <div className="mt-3 rounded-lg bg-[#F5F8F2] p-3"><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#718477]">Ahuva needs to clarify</p>{guidance.questions.map((question, index) => <p key={index} className="mt-1 text-xs leading-5 text-[#526B5A]">{question}</p>)}</div>}
                              {guidance.recommendations.length > 0 && <div className="mt-3 space-y-2">{guidance.recommendations.map((recommendation, index) => <div key={index}><p className="text-xs font-semibold text-[#315B49]">{recommendation.title}</p><p className="mt-1 text-xs leading-5 text-[#526B5A]">{recommendation.detail}</p></div>)}</div>}
                              {guidance.plan && <div className="mt-3 border-t border-[#E8ECE5] pt-3">
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#718477]">Suggested cooking plan</p>
                                {guidance.plan.batchSize && <p className="mt-1 text-[11px] text-[#718477]">Your intended batch: {guidance.plan.batchSize}</p>}
                                <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-5 text-[#526B5A]">{guidance.plan.preparation.map((step, index) => <li key={index}>{step}</li>)}</ol>
                                {guidance.plan.ingredients.length > 0 && <div className="mt-3"><p className="text-xs font-semibold text-[#315B49]">Ingredients to consider</p><ul className="mt-2 space-y-2">{guidance.plan.ingredients.map((suggestion, index) => {
                                  const alreadyListed = ingredients.some((item) => item.preparationId === guidance.preparationId && item.name.trim().toLocaleLowerCase() === suggestion.name.trim().toLocaleLowerCase());
                                  return <li key={index} className="flex items-center justify-between gap-3 text-xs"><span className="min-w-0 text-[#526B5A]">{suggestion.name}{suggestion.amount ? " · " + suggestion.amount : ""}<span className="block text-[10px] text-[#87958A]">{suggestion.availability === "optional" ? "Optional idea" : "Suggested addition — check what you have"}</span></span>{!alreadyListed && <button type="button" onClick={() => addAssistantSuggestion(guidance.preparationId, suggestion)} className="shrink-0 rounded-lg border border-[#AABBAA] px-2.5 py-1.5 text-[10px] font-semibold text-[#315B49]">Add</button>}</li>;
                                })}</ul></div>}
                              </div>}
                            </div>
                          ))}
                          <p className="text-[10px] leading-5 text-[#87958A]">Suggestions are optional. New ingredients are not added to your confirmed list unless you choose Add. Ahuva does not invent measurements, cooking times, temperatures or food-safety instructions.</p>
                        </div>
                      )}
                    </div>
                  )}
                </section>
                <section className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 sm:p-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Shopping list</p>
                  <h3 className="mt-2 font-serif text-2xl">Only what you still need.</h3>
                  <p className="mt-2 text-xs leading-5 text-[#718477]">Mark ingredients as already available or needing to be bought. Ahuva keeps the list tied to each preparation and carries over only the amounts you entered.</p>
                  <div className="mt-3 flex justify-end"><button type="button" onClick={copyShoppingList} disabled={!shoppingListText} className="rounded-full border border-[#AABBAA] px-4 py-2 text-xs font-semibold text-[#315B49] disabled:opacity-40">Copy shopping list</button></div>
                  {ingredients.some((item) => item.availability === "buy") ? (
                    <div className="mt-4 space-y-4">{preparationItems.map((preparation) => {
                      const needed = ingredients.filter((item) => item.preparationId === preparation.id && item.availability === "buy");
                      return needed.length ? <div key={preparation.id}><h4 className="text-sm font-semibold text-[#315B49]">{preparation.name}</h4><ul className="mt-2 space-y-2">{needed.map((item) => <li key={item.id} className="flex justify-between gap-3 text-sm text-[#526B5A]"><span>{item.name}</span><span className="shrink-0 text-xs text-[#718477]">{item.amount && item.unit ? item.amount + " " + item.unit : item.amount || item.unit || "Amount not set"}</span></li>)}</ul></div> : null;
                    })}</div>
                  ) : <p className="mt-3 text-sm text-[#718477]">Nothing has been marked as needing to be bought yet. You can update each ingredient above.</p>}
                </section>
                <section className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 sm:p-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Cooking sequence</p>
                  <h3 className="mt-2 font-serif text-2xl">Keep your method close.</h3>
                  <p className="mt-2 text-xs leading-5 text-[#718477]">Add the steps you intend to follow and tick them off as you cook. Ahuva keeps steps separate for each preparation. It will not invent cooking times, temperatures or food-safety instructions.</p>
                  <form onSubmit={addCookingStep} className="mt-4 space-y-3">
                    {preparationItems.length > 1 && <select aria-label="Preparation for this cooking step" value={stepPreparationId} onChange={(event) => setStepPreparationId(event.target.value)} className="w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm outline-none focus:border-[#789780]">{preparationItems.map((preparation) => <option key={preparation.id} value={preparation.id}>{preparation.name}</option>)}</select>}
                    <textarea aria-label="New cooking step" rows={2} value={stepDraft} onChange={(event) => setStepDraft(event.target.value)} placeholder="Add a step from your preferred method..." className="w-full resize-y rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm leading-6 outline-none focus:border-[#789780]" />
                    <div className="flex justify-end"><button type="submit" disabled={!stepDraft.trim()} className="rounded-full border border-[#AABBAA] px-4 py-2 text-xs font-semibold text-[#315B49] disabled:opacity-40">Add cooking step</button></div>
                  </form>
                  <div className="mt-5 space-y-4">{preparationItems.map((preparation) => {
                    const steps = cookingSteps.filter((step) => step.preparationId === preparation.id);
                    return <div key={preparation.id}><h4 className="text-sm font-semibold text-[#315B49]">{preparation.name}</h4>{steps.length ? <ol className="mt-2 space-y-2">{steps.map((step, index) => <li key={step.id} className="flex items-start gap-2 rounded-lg bg-[#F5F8F2] p-3"><input type="checkbox" aria-label={"Mark step " + (index + 1) + " complete"} checked={step.done} onChange={(event) => updateCookingStep(step.id, { done: event.target.checked })} className="mt-1" /><input aria-label={"Cooking step " + (index + 1)} value={step.text} onChange={(event) => updateCookingStep(step.id, { text: event.target.value })} className={"min-w-0 flex-1 bg-transparent text-sm leading-6 outline-none " + (step.done ? "text-[#87958A] line-through" : "text-[#526B5A]")} /><button type="button" onClick={() => removeCookingStep(step.id)} aria-label={"Remove cooking step " + (index + 1)} className="px-1 text-[#87958A]">×</button></li>)}</ol> : <p className="mt-2 text-xs text-[#87958A]">No cooking steps added yet.</p>}</div>;
                  })}</div>
                </section>
                <section className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 sm:p-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Ingredient improvements to consider</p>
                  <h3 className="mt-2 font-serif text-2xl">Small choices, made thoughtfully.</h3>
                  {suggestionsByPreparation.some((preparation) => preparation.notes.length > 0) ? <div className="mt-4 space-y-4">{suggestionsByPreparation.map((preparation) => preparation.notes.length ? <div key={preparation.id}><h4 className="text-sm font-semibold text-[#315B49]">{preparation.name}</h4><ul className="mt-2 space-y-3">{preparation.notes.map((note, index) => <li key={index} className="rounded-lg bg-[#F7F9F5] p-3"><div className="flex gap-3 text-sm leading-6 text-[#526B5A]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#789780]" />{note}</div><button type="button" onClick={() => addImprovementToNotes(preparation.id, note)} disabled={(cookingMethods[preparation.id] ?? "").includes(note)} className="ml-4 mt-2 text-[10px] font-semibold text-[#315B49] underline underline-offset-4 disabled:text-[#87958A] disabled:no-underline">{(cookingMethods[preparation.id] ?? "").includes(note) ? "Added to cooking notes" : "Add to cooking notes"}</button></li>)}</ul></div> : null)}</div> : <p className="mt-3 text-sm leading-6 text-[#718477]">No ingredient-specific suggestion is triggered by the names entered. Ahuva will not invent changes; you can review or edit your ingredients below.</p>}
                </section>
                <section className="rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Your cooking notes</p><h3 className="mt-2 font-serif text-2xl">Keep your method.</h3></div><button type="button" onClick={() => setStage("ingredients")} className="text-xs font-semibold text-[#315B49] underline underline-offset-4">Edit ingredients</button></div>
                  <div className="mt-3 space-y-3">{preparationItems.map((preparation) => <div key={preparation.id}><p className="text-xs font-semibold text-[#315B49]">{preparation.name}</p><p className="mt-1 text-xs text-[#718477]">Intended use: {preparation.intendedUse === "single_occasion" ? "One eating occasion" : preparation.intendedUse === "extended_use" ? "More than one occasion" : preparation.intendedUse === "undecided" ? "Not decided" : "Not specified"}</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#526B5A]">{cookingMethods[preparation.id] || "No method preference added."}</p></div>)}</div>
                  {preparationItems.some((preparation) => sodiumUseByPreparation[preparation.id] || cookingFatByPreparation[preparation.id] || ingredientDetailsByPreparation[preparation.id]) && <div className="mt-4 space-y-3 border-t border-[#E8ECE5] pt-4 text-sm text-[#526B5A]">{preparationItems.map((preparation) => sodiumUseByPreparation[preparation.id] || cookingFatByPreparation[preparation.id] || ingredientDetailsByPreparation[preparation.id] ? <div key={preparation.id}><p className="font-semibold">{preparation.name}</p>{ingredientDetailsByPreparation[preparation.id] && <p className="mt-1">Ingredient details: {ingredientDetailsByPreparation[preparation.id]}</p>}{sodiumUseByPreparation[preparation.id] && <p className="mt-1">Seasoning notes: {sodiumUseByPreparation[preparation.id]}</p>}{cookingFatByPreparation[preparation.id] && <p className="mt-1">Cooking fat: {cookingFatByPreparation[preparation.id]}</p>}</div> : null)}</div>}
                  <p className="mt-4 text-xs leading-5 text-[#87958A]">These fields record the amounts you choose to use. Ahuva does not prescribe how much you should eat or how large your serving should be. Verified cooking guidance can be added later; this preview does not guess recipe measurements or nutrition values.</p>
                </section>
                <div className="flex flex-wrap items-center justify-between gap-3"><button type="button" onClick={() => setStage("ingredients")} className="text-sm text-[#718477] underline underline-offset-4">Edit ingredients</button><button type="button" onClick={reset} className="rounded-full border border-[#AABBAA] px-4 py-2.5 text-sm font-semibold text-[#315B49]">Start another meal</button></div>
              </div>
            )}
          </div>
        </section>

        <aside className="h-fit rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.04)] lg:sticky lg:top-6 sm:p-6">
          <div className="flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Meal workspace</p><span className="rounded-full bg-[#EEF3EA] px-2.5 py-1 text-[10px] font-semibold text-[#526B5A]">{stage === "meal" ? "Starting" : stage === "review" ? "Review" : stage === "ingredients" ? "Ingredients" : stage === "clarify" ? "Clarifying" : stage === "lifecycle" ? "Use plan" : stage === "quantity" ? "Quantity" : stage === "workspace" ? "Workspace" : "In progress"}</span></div>
          <h3 className="mt-3 font-serif text-2xl">{meal.trim() || "Your meal will appear here"}</h3>
          {meal.trim() && preparations.length > 1 && <div className="mt-3"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#87958A]">Preparations identified</p><ul className="mt-2 space-y-1 text-sm text-[#526B5A]">{preparations.map((name, index) => <li key={index}>{index + 1}. {name}</li>)}</ul></div>}{stage === "workspace" && <button type="button" onClick={() => setStage("ingredients")} className="mt-3 text-xs font-semibold text-[#315B49] underline underline-offset-4">Edit preparations</button>}
          <div className="mt-5 border-t border-[#E8ECE5] pt-4"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#87958A]">Ingredients · {ingredients.length}</p>{preparationItems.map((preparation) => { const count = ingredients.filter((item) => item.preparationId === preparation.id).length; return <p key={preparation.id} className="mt-2 flex justify-between gap-2 text-xs text-[#526B5A]"><span>{preparation.name}</span><span className="shrink-0 text-[#87958A]">{count}</span></p>; })}</div>
          <div className="mt-5 border-t border-[#E8ECE5] pt-4"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#87958A]">Amount to prepare</p>{preparationItems.map((preparation) => <p key={preparation.id} className="mt-2 flex justify-between gap-2 text-xs text-[#526B5A]"><span>{preparation.name}</span><span className="text-right text-[#718477]">{quantities[preparation.id] || "Not set"}</span></p>)}</div>
          <div className="mt-5 rounded-xl bg-[#F5F8F2] p-3 text-xs leading-5 text-[#718477]">You decide what goes into your meal. Ahuva helps you understand your options.</div>
        </aside>
      </div>
    </main>
  );
}
