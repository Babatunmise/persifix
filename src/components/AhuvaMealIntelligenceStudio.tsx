"use client";

import { useMemo, useState, type FormEvent } from "react";
import { supabase } from "@/supabase";

type Stage = "meal" | "ingredients" | "clarify" | "panel";
type Preparation = { name: string; confidence: "high" | "medium" | "low" };
type ParsedIngredient = { name: string; quantity: string | null; preparationState?: string };
type Ambiguity = { description: string; question: string; options: string[] };
type FoodCandidate = {
  id: string;
  canonicalName: string;
  preparationState: string;
  sourceId: string;
  sourceRecordId: string;
  sourceName: string;
  sourceVersion: string;
  sourceJurisdiction: string;
  sourceLicense: string;
  sourceAttribution: string;
  nutrientCount: number;
  availableNutrients: string[];
  confidenceClasses: string[];
  matchScore: number;
  matchedTerms: string[];
  requiresUserConfirmation: boolean;
};
type IngredientRow = {
  id: string;
  name: string;
  status: "suggestions" | "not_found";
  candidates: FoodCandidate[];
  selectedFoodId: string;
  quantity: string;
};
type NutrientContribution = {
  ingredientUseId: string;
  ingredientName: string | null;
  amount: number;
  unit: string | null;
  confidenceClass: string | null;
  sourceId: string | null;
  sourceVersion: string | null;
  sourceLicense: string | null;
};
type NutrientTotal = {
  nutrientId: string;
  status: "complete" | "incomplete";
  total: number | null;
  unit: string | null;
  issue?: string;
  contributions: NutrientContribution[];
};
type EvidenceIngredient = {
  id: string;
  name: string;
  quantity: {
    status: "known" | "unknown";
    edibleMassGrams: number | null;
    source: string;
    portionLabel?: string;
    confidenceClass?: string;
    userConfirmedPortion?: boolean;
  };
  source: { id: string; name: string; version: string; license: string; attribution: string };
  nutrientComposition: Array<{
    nutrientId: string;
    valuePer100gEdible: number;
    unit: string;
    confidenceClass: string | null;
    valueType: string;
  }>;
};
type Insight = {
  id: string;
  nutrientId: string;
  title: string;
  body: string;
  total: number;
  unit: string;
  contributors: Array<{ ingredientName: string | null; amount: number; unit: string; confidenceClass: string | null }>;
  sources: Array<{ id: string; organisation: string; title: string; url: string }>;
  limitations: string[];
};
type Assessment = {
  status: "complete" | "incomplete";
  evidence: null | {
    status: "complete" | "incomplete";
    ingredients: EvidenceIngredient[];
    unmatchedIngredients: Array<{ id: string; name: string; reason: string }>;
    nutrientTotals: NutrientTotal[];
    limitations: Array<{ code: string; message: string; nutrientId?: string; ingredientId?: string }>;
  };
  insights: null | {
    status: string;
    insights: Insight[];
    dataGaps: Array<{ nutrientId: string | null; reason: string; missingIsNotZero?: boolean }>;
    policy: {
      noMealHealthScore: boolean;
      noPerMealDailyLimitConversion: boolean;
      noPersonalisedTargets: boolean;
      noDiagnosisOrTreatmentAdvice: boolean;
      missingNutrientsAreNotZero: boolean;
    };
  };
  quantityNotes?: Array<{
    ingredientId: string;
    note: string;
    requiresConfirmation?: boolean;
    portionId?: string;
    estimatedMassGrams?: number;
    confidenceClass?: string;
    portionLabel?: string;
    unitName?: string;
    candidateLabels?: string[];
  }>;
  unmatchedIngredients?: Array<{ id: string; name: string }>;
  message?: string;
};

const AI_ENABLED = process.env.NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_AI_ENABLED === "true";
const NUTRIENT_LABELS: Record<string, string> = {
  "203": "Protein",
  "204": "Total fat",
  "208": "Energy",
  "291": "Dietary fibre",
  "306": "Potassium",
  "307": "Sodium",
  "606": "Saturated fat",
  protein: "Protein",
  total_fat: "Total fat",
  energy: "Energy",
  dietary_fibre: "Dietary fibre",
  potassium: "Potassium",
  sodium: "Sodium",
  saturated_fat: "Saturated fat",
};

const makeId = () => Math.random().toString(36).slice(2, 10);

async function getAccessToken() {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.access_token) {
    throw new Error("Please sign in again before continuing with Ahuva.");
  }
  return data.session.access_token;
}

async function postJson<T>(path: string, token: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null) as (T & { error?: string }) | null;
  if (!response.ok) throw new Error(result?.error || "Ahuva could not complete that step. Please try again.");
  if (!result) throw new Error("Ahuva returned an incomplete response. Please try again.");
  return result;
}

function DataDisclosure() {
  return (
    <div className="mt-4 space-y-2">
      <p className="text-xs leading-5 text-[#68796E]">
        Ahuva sends your meal description and the ingredients you enter in this session to DeepSeek for language understanding. DeepSeek&apos;s downstream data location and retention details are not fully specified. Do not include personal, medical, allergy, medication or other sensitive health details. AI output can be inaccurate.
      </p>
      <details className="rounded-xl border border-[#E5EAE2] bg-[#FBFCF9] p-3 text-xs leading-5 text-[#68796E]">
        <summary className="cursor-pointer font-semibold text-[#315B49]">Review AI data handling</summary>
        <div className="mt-2 space-y-2">
          <p>DeepSeek&apos;s API documentation says disk context caching is enabled by default; unused cache entries are usually cleared within a few hours to a few days. A random request-scoped ID is sent for cache and safety isolation; it is not your Sanctos account ID.</p>
          <p>DeepSeek&apos;s Open Platform Terms place responsibility on the app developer to disclose processing and obtain consent. Its general Privacy Policy says data may be processed and stored in China. Its Terms of Use permit limited de-identified use of inputs and outputs for service improvement. The English documents do not clearly specify all retention and training rules for end users of downstream apps.</p>
          <p>AI-generated output may be inaccurate and is for reference only. Ahuva&apos;s output is not medical or food-safety advice.</p>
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

function formatNumber(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value);
}

function displayNutrientTotal(item: NutrientTotal | undefined) {
  if (!item || item.status !== "complete" || item.total === null) return { value: "—", unit: "Not fully calculated" };
  if ((item.nutrientId === "saturated_fat" || item.nutrientId === "dietary_fibre") && item.unit === "mg") {
    return { value: formatNumber(item.total / 1000), unit: "g" };
  }
  return { value: formatNumber(item.total), unit: item.unit ?? "" };
}

export default function AhuvaMealIntelligenceStudio() {
  const [stage, setStage] = useState<Stage>("meal");
  const [meal, setMeal] = useState("");
  const [ingredientDraft, setIngredientDraft] = useState("");
  const [ingredientNames, setIngredientNames] = useState<ParsedIngredient[]>([]);
  const [preparations, setPreparations] = useState<Preparation[]>([]);
  const [mealMessage, setMealMessage] = useState("");
  const [initialAmbiguities, setInitialAmbiguities] = useState<Ambiguity[]>([]);
  const [clarifications, setClarifications] = useState<Ambiguity[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [aiConsent, setAiConsent] = useState(false);
  const [aiConsentGranted, setAiConsentGranted] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [error, setError] = useState("");
  const [ingredientRows, setIngredientRows] = useState<IngredientRow[]>([]);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [portionConfirmations, setPortionConfirmations] = useState<Record<string, string>>({});

  const allClarificationsAnswered = useMemo(
    () => clarifications.every((item, index) => Boolean(answers[index]?.trim())),
    [clarifications, answers],
  );

  async function understandMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!AI_ENABLED) {
      setError("Ahuva's AI understanding is not enabled in this Preview environment yet.");
      return;
    }
    if (!meal.trim() || !aiConsent) {
      setError("Enter the meal and agree to the AI data processing disclosure to continue.");
      return;
    }
    setAiLoading(true);
    setError("");
    try {
      const token = await getAccessToken();
      const result = await postJson<{
        status: string;
        message: string;
        preparations: Preparation[];
        ambiguities?: Ambiguity[];
      }>("/api/kitchen/understand", token, {
        stage: "meal",
        description: meal.trim(),
        consent: true,
      });
      if (
        result.status !== "ready" ||
        !Array.isArray(result.preparations) ||
        result.preparations.length < 1 ||
        result.preparations.length > 8
      ) {
        throw new Error("Ahuva could not validate its understanding of the meal. Please try another description.");
      }
      setPreparations(result.preparations);
      setMealMessage(result.message);
      setInitialAmbiguities(Array.isArray(result.ambiguities) ? result.ambiguities : []);
      setAiConsentGranted(true);
      setStage("ingredients");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ahuva could not understand the meal just now.");
    } finally {
      setAiLoading(false);
    }
  }

  async function searchIngredients(ingredients: ParsedIngredient[]) {
    setSearchLoading(true);
    setError("");
    try {
      const token = await getAccessToken();
      const queries = ingredients.map((item, index) => ({ id: `ingredient-${index + 1}-${makeId()}`, name: item.name, ...(item.preparationState ? { preparationState: item.preparationState } : {}) }));
      const quantityById = new Map(queries.map((query, index) => [query.id, ingredients[index].quantity]));
      const result = await postJson<{
        results: Array<{
          ingredientId: string;
          query: string;
          status: "suggestions" | "not_found";
          candidates: FoodCandidate[];
        }>;
      }>("/api/kitchen/food-search", token, { queries });
      setIngredientRows(result.results.map((item) => ({
        id: item.ingredientId,
        name: item.query,
        status: item.status,
        candidates: item.candidates ?? [],
        selectedFoodId: "",
        quantity: quantityById.get(item.ingredientId) ?? "",
      })));
      setAssessment(null);
      setPortionConfirmations({});
      setStage("panel");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ahuva could not search the verified food records.");
    } finally {
      setSearchLoading(false);
    }
  }

  async function understandIngredients(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ingredientDraft.trim() || ingredientDraft.length > 2400) {
      setError("Enter the ingredients you have available.");
      return;
    }
    if (!aiConsentGranted) {
      setError("AI processing consent is not active for this session.");
      return;
    }

    setAiLoading(true);
    setError("");
    try {
      const token = await getAccessToken();
      const description = [
        `Meal: ${meal.trim()}`,
        `Preparations Ahuva identified: ${preparations.map((item) => item.name).join("; ")}`,
        `Ingredients available: ${ingredientDraft.trim()}`,
        initialAmbiguities.length
          ? `Initial uncertainties to resolve only if still material: ${initialAmbiguities.map((item) => item.question).join("; ")}`
          : "",
      ].filter(Boolean).join("\n");
      const result = await postJson<{
        status: string;
        message: string;
        preparations: Preparation[];
        ingredients: ParsedIngredient[];
        ambiguities?: Ambiguity[];
      }>("/api/kitchen/understand", token, {
        stage: "ingredients",
        description,
        consent: true,
      });
      if (result.status !== "ready" || !Array.isArray(result.preparations) || !Array.isArray(result.ingredients) || result.ingredients.length < 1 || result.ingredients.length > 20) {
        throw new Error("Ahuva could not reliably extract the ingredients. Please describe them again.");
      }
      const userText = `${meal} ${ingredientDraft}`.toLocaleLowerCase();
      const preparationTerms: Record<string, string[]> = {
        raw: ["raw", "uncooked"],
        cooked: ["cooked", "boiled", "fried", "grilled", "roasted", "steamed", "baked"],
        processed: ["processed", "canned", "dried", "fermented", "smoked"],
        prepared: ["prepared", "seasoned", "marinated"],
      };
      const parsedIngredients = result.ingredients.map((item) => {
        const quantity = item.quantity &&
          ingredientDraft.toLocaleLowerCase().includes(item.quantity.toLocaleLowerCase())
          ? item.quantity
          : null;
        const preparationState = item.preparationState &&
          (preparationTerms[item.preparationState] ?? []).some((term) => userText.includes(term))
          ? item.preparationState
          : undefined;
        return {
          name: item.name,
          quantity,
          ...(preparationState ? { preparationState } : {}),
        };
      });
      setIngredientNames(parsedIngredients);
      setPreparations(result.preparations);
      setMealMessage(result.message);
      const nextClarifications = Array.isArray(result.ambiguities) ? result.ambiguities : [];
      setClarifications(nextClarifications);
      setAnswers({});
      if (nextClarifications.length) {
        setStage("clarify");
      } else {
        await searchIngredients(parsedIngredients);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ahuva could not understand the ingredient list.");
    } finally {
      setAiLoading(false);
    }
  }

  async function resolveClarifications(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!allClarificationsAnswered) {
      setError("Answer the clarification questions so Ahuva can continue.");
      return;
    }
    const resolvedIngredients = ingredientNames.map((ingredient) => {
      const matchingAnswers = clarifications.flatMap((item, index) => {
        const description = item.description.toLocaleLowerCase();
        const currentName = ingredient.name.toLocaleLowerCase();
        return answers[index] !== "I'm not sure" &&
          (currentName.includes(description) || description.includes(currentName))
          ? [answers[index]]
          : [];
      });
      return matchingAnswers.length
        ? { ...ingredient, name: `${ingredient.name} ${matchingAnswers.join(" ")}` }
        : ingredient;
    });
    await searchIngredients(resolvedIngredients);
  }

  function updateIngredientRow(id: string, patch: Partial<IngredientRow>) {
    setIngredientRows((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
    setPortionConfirmations((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    setAssessment(null);
  }

  async function buildMealIntelligence() {
    if (assessmentLoading || ingredientRows.length === 0) return;
    setAssessmentLoading(true);
    setError("");
    try {
      const token = await getAccessToken();
      const ingredientUses = ingredientRows.filter((item) => item.selectedFoodId).map((item) => {
        const candidate = item.candidates.find((option) => option.id === item.selectedFoodId);
        return {
          id: item.id,
          name: item.name,
          foodId: item.selectedFoodId,
          preparationState: candidate?.preparationState ?? "",
          quantity: item.quantity.trim() || null,
        };
      });
      const unmatchedIngredients = ingredientRows
        .filter((item) => !item.selectedFoodId)
        .map((item) => ({ id: item.id, name: item.name }));
      const result = await postJson<Assessment>("/api/kitchen/meal-intelligence", token, {
        mealDescription: meal.trim(),
        preparations: preparations.map((item) => item.name),
        ingredientUses,
        unmatchedIngredients,
        portionConfirmations: Object.entries(portionConfirmations).map(([ingredientId, portionId]) => ({ ingredientId, portionId })),
      });
      setAssessment(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ahuva could not complete the meal assessment.");
    } finally {
      setAssessmentLoading(false);
    }
  }

  function resetSession() {
    setStage("meal");
    setMeal("");
    setIngredientDraft("");
    setIngredientNames([]);
    setPreparations([]);
    setMealMessage("");
    setInitialAmbiguities([]);
    setClarifications([]);
    setAnswers({});
    setAiConsent(false);
    setAiConsentGranted(false);
    setIngredientRows([]);
    setAssessment(null);
    setPortionConfirmations({});
    setError("");
  }

  const incompleteTotals = assessment?.evidence?.nutrientTotals.filter((item) => item.status !== "complete") ?? [];

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-28 pt-8 text-[#20372C] sm:px-6">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#20372C]">Kitchen Studio</h1>
        </div>
        <button type="button" onClick={resetSession} className="rounded-full border border-[#DDE6DC] px-4 py-2 text-xs font-semibold text-[#315B49] hover:bg-[#F4F8F2]">
          New meal
        </button>
      </div>

      <div className="mb-7 flex items-center gap-2 text-xs text-[#74867A]">
        {(["meal", "ingredients", "clarify", "panel"] as Stage[]).map((item, index) => {
          const labels = ["Meal", "Ingredients", "Clarifications", "Meal intelligence"];
          const active = stage === item;
          const complete = (["meal", "ingredients", "clarify", "panel"] as Stage[]).indexOf(stage) > index;
          return (
            <div key={item} className="flex min-w-0 flex-1 items-center gap-2">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${active ? "bg-[#315B49] text-white" : complete ? "bg-[#DDE9DD] text-[#315B49]" : "bg-[#F0F3EF] text-[#87978B]"}`}>
                {complete ? "✓" : index + 1}
              </span>
              <span className={`hidden truncate sm:block ${active ? "font-semibold text-[#315B49]" : ""}`}>{labels[index]}</span>
              {index < 3 ? <span className="h-px flex-1 bg-[#E4EAE3]" /> : null}
            </div>
          );
        })}
      </div>

      {error ? <div role="alert" className="mb-5 rounded-2xl border border-[#E8CFC7] bg-[#FFF8F5] px-4 py-3 text-sm text-[#8D4A3C]">{error}</div> : null}

      {stage === "meal" ? (
        <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 shadow-[0_12px_40px_rgba(29,62,43,0.05)] sm:p-8">
          <p className="text-sm font-medium text-[#66816E]">Let&apos;s understand the meal first.</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-[#20372C] sm:text-4xl">What do you want to cook today?</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#718176]">Describe it naturally. Ahuva will understand the meal before looking at the ingredients.</p>
          <form onSubmit={understandMeal} className="mt-7 space-y-5">
            <textarea
              value={meal}
              onChange={(event) => { setMeal(event.target.value); setAiConsent(false); setAiConsentGranted(false); }}
              rows={4}
              maxLength={1200}
              placeholder="e.g. Jollof rice with grilled chicken and a side of vegetable salad..."
              className="w-full resize-y rounded-2xl border border-[#DCE5DA] bg-[#FBFCF9] p-4 text-base leading-7 text-[#20372C] outline-none transition focus:border-[#6F957B] focus:ring-2 focus:ring-[#DDE9DD]"
            />
            <div className="rounded-2xl bg-[#F6F9F4] p-4">
              <label className="flex items-start gap-3 text-sm leading-6 text-[#40584A]">
                <input type="checkbox" checked={aiConsent} onChange={(event) => setAiConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-[#315B49]" />
                <span>I agree to send my meal description and the ingredient list I enter in this session to DeepSeek so Ahuva can understand the meal and identify only material ambiguities.</span>
              </label>
              <DataDisclosure />
            </div>
            <button type="submit" disabled={aiLoading || !meal.trim() || !aiConsent || !AI_ENABLED} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#315B49] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#244737] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto">
              {aiLoading ? "Ahuva is understanding..." : "Continue with Ahuva"}
            </button>
            {!AI_ENABLED ? <p className="text-xs text-[#9A6B42]">AI understanding is not enabled in this Preview environment. This screen is not ready for product testing yet.</p> : null}
          </form>
        </section>
      ) : null}

      {stage === "ingredients" ? (
        <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 shadow-[0_12px_40px_rgba(29,62,43,0.05)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Ahuva understood</p>
          <h2 className="mt-2 text-2xl font-semibold text-[#20372C]">{meal.trim()}</h2>
          <p className="mt-3 text-sm leading-6 text-[#617569]">{mealMessage}</p>
          {preparations.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {preparations.map((item) => <span key={item.name} className="rounded-full bg-[#EEF4EC] px-3 py-1.5 text-xs font-medium text-[#315B49]">{item.name}</span>)}
            </div>
          ) : null}
          <form onSubmit={understandIngredients} className="mt-8 space-y-4">
            <label htmlFor="ahuva-ingredients" className="block text-lg font-semibold text-[#20372C]">What ingredients do you have available?</label>
            <p className="text-sm leading-6 text-[#718176]">List them naturally. Add quantities if you already know them, but you do not need to measure everything before we begin.</p>
            <textarea
              id="ahuva-ingredients"
              value={ingredientDraft}
              onChange={(event) => setIngredientDraft(event.target.value)}
              rows={6}
              maxLength={2400}
              placeholder={"Rice, chicken, onions, tomatoes, pepper, vegetable oil, stock cube..."}
              className="w-full resize-y rounded-2xl border border-[#DCE5DA] bg-[#FBFCF9] p-4 text-base leading-7 text-[#20372C] outline-none transition focus:border-[#6F957B] focus:ring-2 focus:ring-[#DDE9DD]"
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => setStage("meal")} className="rounded-full border border-[#DDE6DC] px-6 py-3 text-sm font-semibold text-[#315B49]">Back</button>
              <button type="submit" disabled={aiLoading || !ingredientDraft.trim()} className="flex flex-1 items-center justify-center rounded-full bg-[#315B49] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45">
                {aiLoading ? "Ahuva is reviewing the ingredients..." : "Continue"}
              </button>
            </div>
            <p className="text-xs text-[#87968B]">AI processing consent remains active for this session. You can stop at any time using “New meal”.</p>
          </form>
        </section>
      ) : null}

      {stage === "clarify" ? (
        <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 shadow-[0_12px_40px_rgba(29,62,43,0.05)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">One or two details</p>
          <h2 className="mt-2 text-2xl font-semibold text-[#20372C]">Ahuva needs to clarify a few things.</h2>
          <p className="mt-2 text-sm leading-6 text-[#718176]">Only questions that can materially change the food match or nutrient assessment appear here. We will not ask you to weigh every ingredient.</p>
          <form onSubmit={resolveClarifications} className="mt-7 space-y-6">
            {clarifications.map((item, index) => (
              <fieldset key={index} className="rounded-2xl border border-[#E5EBE2] p-4">
                <legend className="px-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">{item.description}</legend>
                <p className="mt-2 text-base font-semibold leading-6 text-[#284333]">{item.question}</p>
                <div className="mt-4 grid gap-2">
                  {Array.from(new Set([...item.options, "I'm not sure"])).map((option) => (
                    <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm ${answers[index] === option ? "border-[#789A7C] bg-[#F2F7EF] text-[#315B49]" : "border-[#E6EBE4] text-[#52665A] hover:bg-[#FAFCF9]"}`}>
                      <input type="radio" name={`clarification-${index}`} value={option} checked={answers[index] === option} onChange={() => setAnswers((current) => ({ ...current, [index]: option }))} className="accent-[#315B49]" />
                      {option}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => setStage("ingredients")} className="rounded-full border border-[#DDE6DC] px-6 py-3 text-sm font-semibold text-[#315B49]">Back</button>
              <button type="submit" disabled={searchLoading || !allClarificationsAnswered} className="flex flex-1 items-center justify-center rounded-full bg-[#315B49] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45">
                {searchLoading ? "Preparing the meal view..." : "Continue to meal intelligence"}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {stage === "panel" ? (
        <section className="space-y-5">
          <div className="overflow-hidden rounded-[28px] bg-[#244737] p-6 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BBD0BE]">Ahuva · Meal intelligence</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{meal.trim()}</h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-[#E1EAE1]">{mealMessage}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {preparations.map((item) => <span key={item.name} className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white">{item.name}</span>)}
            </div>
            {clarifications.length ? (
              <div className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C9D9CB]">Clarifications</p>
                <div className="mt-2 space-y-2">
                  {clarifications.map((item, index) => (
                    <p key={index} className="text-xs leading-5 text-[#EEF4EE]">
                      <span className="font-semibold">{item.description}:</span> {answers[index] || "Not answered"}
                    </p>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">What goes into it</p>
                <h3 className="mt-1 text-xl font-semibold text-[#20372C]">Confirm the food records</h3>
              </div>
              <p className="text-xs text-[#87968B]">Ahuva suggests records; you confirm the exact food.</p>
            </div>
            <p className="mt-3 rounded-xl bg-[#F8F8F3] px-3 py-2 text-xs leading-5 text-[#7A8478]">The current reference catalogue is limited and primarily based on the Canadian Nutrient File. Some regional foods and preparation methods may not yet have a verified record.</p>
            <div className="mt-5 space-y-4">
              {ingredientRows.map((row) => (
                <div key={row.id} className="rounded-2xl border border-[#E7ECE5] bg-[#FBFCFA] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-[#2B4536]">{row.name}</p>
                    {row.status === "suggestions" ? <span className="rounded-full bg-[#EAF2E8] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#52745A]">{row.candidates.length} possible records</span> : <span className="rounded-full bg-[#F6F0E8] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#9A7047]">No verified match</span>}
                  </div>
                  {row.candidates.length ? (
                    <div className="mt-3">
                      <label className="mb-1.5 block text-xs font-medium text-[#68796E]">Choose the exact food and preparation</label>
                      <select
                        value={row.selectedFoodId}
                        onChange={(event) => updateIngredientRow(row.id, { selectedFoodId: event.target.value })}
                        className="w-full rounded-xl border border-[#DCE5DA] bg-white px-3 py-3 text-sm text-[#2C4536] outline-none focus:border-[#6F957B]"
                      >
                        <option value="">Select a food record…</option>
                        {row.candidates.map((candidate) => (
                          <option key={candidate.id} value={candidate.id}>
                            {candidate.canonicalName} · {candidate.preparationState}
                          </option>
                        ))}
                      </select>
                      {row.selectedFoodId ? (() => {
                        const candidate = row.candidates.find((item) => item.id === row.selectedFoodId);
                        if (!candidate) return null;
                        return (
                          <div className="mt-3 rounded-xl bg-[#F1F6EF] p-3 text-xs leading-5 text-[#617569]">
                            <p className="font-semibold text-[#315B49]">{candidate.sourceName} · {candidate.sourceVersion}</p>
                            <p>{candidate.sourceJurisdiction} · {candidate.sourceLicense}</p>
                            <p>{candidate.nutrientCount} available nutrient records · confidence: {candidate.confidenceClasses.join(", ") || "not stated"}</p>
                            <p className="mt-1">This is a source match, not a judgement about whether the food is good or bad.</p>
                          </div>
                        );
                      })() : null}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm leading-6 text-[#7B887F]">We do not have a suitable verified record for this ingredient in the current catalogue. It will not be guessed or included in meal totals.</p>
                  )}
                  <div className="mt-3">
                    <label className="mb-1.5 block text-xs font-medium text-[#68796E]">Amount (optional)</label>
                    <input
                      value={row.quantity}
                      onChange={(event) => updateIngredientRow(row.id, { quantity: event.target.value })}
                      placeholder="e.g. 200 g, 1 cup, 2 pieces"
                      className="w-full rounded-xl border border-[#DCE5DA] bg-white px-3 py-3 text-sm text-[#2C4536] outline-none focus:border-[#6F957B]"
                    />
                    <p className="mt-1 text-[11px] leading-5 text-[#89978C]">Household measures are converted only when an exact verified food-specific portion record exists and you confirm it. Otherwise, they remain unknown.</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => setStage("ingredients")} className="rounded-full border border-[#DDE6DC] px-6 py-3 text-sm font-semibold text-[#315B49]">Edit ingredients</button>
              <button type="button" onClick={buildMealIntelligence} disabled={assessmentLoading || ingredientRows.length === 0} className="flex flex-1 items-center justify-center rounded-full bg-[#315B49] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45">
                {assessmentLoading ? "Ahuva is preparing the evidence..." : assessment ? "Refresh meal intelligence" : "Build meal intelligence"}
              </button>
            </div>
          </div>

          {assessment ? (
            <div className="space-y-5">
              {assessment.evidence ? (
                <>
                  <div className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">The meal, measured</p>
                        <h3 className="mt-1 text-xl font-semibold text-[#20372C]">Nutrient breakdown</h3>
                      </div>
                      <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${assessment.status === "complete" ? "bg-[#EAF2E8] text-[#52745A]" : "bg-[#F7F1E9] text-[#98704B]"}`}>
                        {assessment.status === "complete" ? "Complete for matched ingredients" : "Assessment incomplete"}
                      </span>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {["sodium", "saturated_fat", "dietary_fibre", "potassium"].map((id) => {
                        const item = assessment.evidence?.nutrientTotals.find((nutrient) => nutrient.nutrientId === id);
                        return (
                          <div key={id} className="rounded-2xl bg-[#F6F9F4] p-4">
                            <p className="text-xs text-[#718176]">{NUTRIENT_LABELS[id]}</p>
                            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#284333]">
                              {displayNutrientTotal(item).value}
                            </p>
                            <p className="mt-1 text-[11px] text-[#89978C]">{displayNutrientTotal(item).unit}</p>
                          </div>
                        );
                      })}
                    </div>
                    {incompleteTotals.length ? (
                      <p className="mt-4 text-xs leading-5 text-[#8B755D]">Some nutrient totals are incomplete because ingredient quantities, matches or source observations are missing. Missing values are not treated as zero.</p>
                    ) : null}
                  </div>

                  <div className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Ingredient facts</p>
                    <h3 className="mt-1 text-xl font-semibold text-[#20372C]">What the records tell us</h3>
                    {assessment.evidence.unmatchedIngredients.length ? (
                      <div className="mb-4 rounded-2xl bg-[#FBF7F0] p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#92734E]">No verified record yet</p>
                        <p className="mt-2 text-sm text-[#746B5D]">{assessment.evidence.unmatchedIngredients.map((item) => item.name).join(", ")}</p>
                      </div>
                    ) : null}
                    <div className="mt-5 space-y-4">
                      {assessment.evidence.ingredients.map((item) => (
                        <div key={item.id} className="border-b border-[#EDF1EB] pb-4 last:border-0 last:pb-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-[#2B4536]">{item.name}</p>
                            <span className="text-xs text-[#7B887F]">
                              {item.quantity.status === "known" ? `${formatNumber(item.quantity.edibleMassGrams ?? 0)} g used` : "Quantity not confirmed"}
                              {item.quantity.source === "food_portion_conversion" && item.quantity.portionLabel
                                ? ` · ${item.quantity.portionLabel} · ${item.quantity.confidenceClass ?? "source"} confidence`
                                : ""}
                              {item.quantity.userConfirmedPortion ? " · confirmed" : ""}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#7B887F]">Source: {item.source.name} · {item.source.version} · values per 100 g edible portion</p>
                          <details className="mt-2 text-[11px] text-[#87968B]">
                            <summary className="cursor-pointer font-semibold text-[#52745A]">Source and attribution</summary>
                            <p className="mt-1">Licence: {item.source.license}</p>
                            <p className="mt-1">{item.source.attribution}</p>
                          </details>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {item.nutrientComposition.map((nutrient) => (
                              <span key={nutrient.nutrientId} className="rounded-full bg-[#F1F5EF] px-3 py-1.5 text-xs text-[#496250]">
                                {NUTRIENT_LABELS[nutrient.nutrientId] ?? nutrient.nutrientId}: {formatNumber(nutrient.valuePer100gEdible)} {nutrient.unit}
                                {nutrient.confidenceClass && nutrient.confidenceClass !== "high" ? ` · ${nutrient.confidenceClass} confidence` : ""}
                                {nutrient.valueType && nutrient.valueType !== "analytical" ? ` · ${nutrient.valueType.replaceAll("_", " ")}` : ""}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 text-sm leading-6 text-[#718176]">{assessment.message || "No verified composition records could be used for this meal."}</div>
              )}

              {assessment.insights?.insights.length ? (
                <div className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">What matters for your heart</p>
                  <h3 className="mt-1 text-xl font-semibold text-[#20372C]">Ahuva&apos;s evidence-based notes</h3>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {assessment.insights.insights.map((insight) => (
                      <article key={insight.id} className="rounded-2xl bg-[#F7F9F5] p-4">
                        <h4 className="font-semibold text-[#315B49]">{insight.title}</h4>
                        <p className="mt-2 text-sm leading-6 text-[#52665A]">{insight.body}</p>
                        <p className="mt-3 text-sm font-semibold text-[#284333]">{formatNumber(insight.total)} {insight.unit}</p>
                        {insight.contributors.length ? (
                          <p className="mt-1 text-xs leading-5 text-[#74867A]">
                            Measured contributors: {insight.contributors.map((item) => item.ingredientName ? `${item.ingredientName} (${formatNumber(item.amount)} ${item.unit})` : null).filter(Boolean).join(", ")}
                          </p>
                        ) : null}
                        {insight.contributors.some((item) => item.confidenceClass === "moderate") ? (
                          <p className="mt-2 text-[11px] leading-5 text-[#8B755D]">This insight includes moderate-confidence source values. Their source method and confidence are shown in the ingredient facts above.</p>
                        ) : null}
                        <div className="mt-3 flex flex-wrap gap-2">
                          {insight.sources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-[#52745A] underline underline-offset-2">{source.organisation}: {source.title}</a>)}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}

              {assessment.evidence?.limitations.length || assessment.insights?.dataGaps.length || assessment.quantityNotes?.length ? (
                <div className="rounded-[28px] border border-[#E8E5DB] bg-[#FBFAF6] p-5 sm:p-7">
                  <h3 className="font-semibold text-[#4F5F50]">What we could not confirm</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[#6F7A6F]">
                    {assessment.evidence?.limitations.map((item, index) => <li key={`limit-${index}`}>{item.message}</li>)}
                    {assessment.quantityNotes?.map((item) => (
                      <li key={item.ingredientId} className="space-y-2">
                        <p>{item.note}</p>
                        {item.candidateLabels?.length ? <p className="text-xs">Possible definitions: {item.candidateLabels.join("; ")}</p> : null}
                        {item.requiresConfirmation && item.portionId && item.estimatedMassGrams !== undefined ? (
                          <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-[#F3F6EF] p-3 text-xs leading-5 text-[#52665A]">
                            <input
                              type="checkbox"
                              checked={portionConfirmations[item.ingredientId] === item.portionId}
                              onChange={(event) => setPortionConfirmations((current) => {
                                const next = { ...current };
                                if (event.target.checked) next[item.ingredientId] = item.portionId!;
                                else delete next[item.ingredientId];
                                return next;
                              })}
                              className="mt-1 accent-[#315B49]"
                            />
                            <span>Use the source estimate of {formatNumber(item.estimatedMassGrams)} g from {item.portionLabel} ({item.confidenceClass} confidence). Confirm that this exact portion matches the measure you used.</span>
                          </label>
                        ) : null}
                      </li>
                    ))}
                    {assessment.insights?.dataGaps.map((item, index) => <li key={`gap-${index}`}>{item.nutrientId ? `${NUTRIENT_LABELS[item.nutrientId] ?? item.nutrientId}: ` : ""}{item.reason.replaceAll("_", " ")}. Missing data is not zero.</li>)}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      <p className="mt-8 text-center text-[11px] leading-5 text-[#98A49A]">Ahuva helps you understand the food and evidence behind your meal. It does not diagnose, prescribe or decide what you should eat.</p>
    </main>
  );
}
