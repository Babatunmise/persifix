"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { supabase } from "@/supabase";
import { buildIngredientClarificationContext } from "@/lib/ahuva/clarification-context.mjs";
import { attachIngredientReferenceEvidence } from "@/lib/ahuva/meal-review-presentation.mjs";

type Stage = "meal" | "ingredients" | "clarify" | "panel";
type Preparation = { name: string; confidence: "high" | "medium" | "low" };
type Ingredient = { name: string; preparationState?: string };
type Ambiguity = { description: string; question: string; options: string[] };
type Answer = { description: string; question: string; answer: string };
type ResultTab = "overview" | "ingredients" | "bigger-picture" | "opportunities";
type Access = { allowed: boolean; reason: string; trial_count?: number; remaining_trials?: number };
type Review = {
  trialUsage?: { count: number; remaining: number; accountRequired: boolean; allowed?: boolean; reason?: string };
  schemaVersion: 2;
  status: "ready";
  overview: {
    understanding: string;
    verdict: string;
    strengths: Array<{ title: string; explanation: string }>;
    priorityConsiderations: string[];
  };
  ingredientCards: Array<{
    id: string;
    name: string;
    contribution: string;
    heartRelevance: string;
    referenceValues: Array<{ label: string; value: number; unit: string; basis: string; source: string; confidence: string }>;
  }>;
  biggerPicture: {
    summary: string;
    confidenceNote: string;
    evidence: {
      status: "qualitative_only" | "partial" | "source_backed";
      nutrientReferences: Array<{ ingredientId: string; ingredientName: string; nutrientId: string; label: string; value: number; unit: string; basis: string; source: string; confidence: string }>;
      mealTotalsStatus: "not_calculated" | "partial" | "complete";
      limitations: string[];
      compositionGroups: Array<{ id: string; label: string; available: boolean; references: Array<{ ingredientName: string; value: number; unit: string; confidence: string }> }>;
      unavailableNutrients: string[];
      insights: Array<{ id: string; title: string; body: string; nutrientId: string; referenceValues: Array<{ ingredientName: string; amount: number; unit: string; confidenceClass: string | null }>; sources: Array<{ organisation: string; title: string; url: string }> }>;
    };
  };
  opportunities: Array<{ title: string; whyItMatters: string; optionalAdjustment: string; reason: string }>;
};

// The server-side approval gate controls provider access; the client must not hide the experience based on a public env flag.
const AI_ENABLED = true;

async function accessToken() {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.access_token) throw new Error("Please sign in again before continuing with Ahuva.");
  return data.session.access_token;
}

async function post<T>(path: string, token: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null) as (T & { error?: string }) | null;
  if (!response.ok) throw new Error(result?.error || "Ahuva could not complete that step. Please try again.");
  if (!result) throw new Error("Ahuva returned an incomplete response. Please try again.");
  return result;
}

function Disclosure() {
  return <div className="mt-4 space-y-2">
    <p className="text-xs leading-5 text-[#68796E]">With your consent, Ahuva sends the meal, ingredients and clarification answers in this session to DeepSeek for meal understanding. Do not include personal, medical, allergy or medication details. AI output can be inaccurate.</p>
    <details className="rounded-xl border border-[#E5EAE2] bg-[#FBFCF9] p-3 text-xs leading-5 text-[#68796E]">
      <summary className="cursor-pointer font-semibold text-[#315B49]">Review AI data handling</summary>
      <div className="mt-2 space-y-2">
        <p>A random request-scoped identifier is sent for provider cache and safety isolation; it is not your Sanctos account ID. DeepSeek&apos;s privacy and retention terms may involve processing outside your country.</p>
        <p className="flex flex-wrap gap-x-3 gap-y-1">
          <a href="https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html" target="_blank" rel="noreferrer" className="font-semibold text-[#315B49] underline">Open Platform Terms</a>
          <a href="https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html" target="_blank" rel="noreferrer" className="font-semibold text-[#315B49] underline">Privacy Policy</a>
          <a href="https://api-docs.deepseek.com/guides/kv_cache/" target="_blank" rel="noreferrer" className="font-semibold text-[#315B49] underline">API cache details</a>
        </p>
      </div>
    </details>
  </div>;
}

export default function AhuvaMealIntelligenceExperience() {
  const [stage, setStage] = useState<Stage>("meal");
  const [meal, setMeal] = useState("");
  const [ingredientDraft, setIngredientDraft] = useState("");
  const [preparations, setPreparations] = useState<Preparation[]>([]);
  const [mealMessage, setMealMessage] = useState("");
  const [initialAmbiguities, setInitialAmbiguities] = useState<Ambiguity[]>([]);
  const [clarifications, setClarifications] = useState<Ambiguity[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [history, setHistory] = useState<Answer[]>([]);
  const [consent, setConsent] = useState(false);
  const [consentGranted, setConsentGranted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>("overview");
  const [activeIngredientIndex, setActiveIngredientIndex] = useState(0);
  const [activeOpportunityIndex, setActiveOpportunityIndex] = useState(0);
  const [access, setAccess] = useState<Access | null>(null);

  useEffect(() => {
    let active = true;
    async function loadAccess() {
      try {
        const token = await accessToken();
        const response = await fetch("/api/kitchen/access", { headers: { Authorization: "Bearer " + token }, cache: "no-store" });
        const result = await response.json();
        if (active && response.ok) setAccess(result as Access);
      } catch {
        // The assessment endpoints remain authoritative if the status check is temporarily unavailable.
      }
    }
    void loadAccess();
    return () => { active = false; };
  }, []);

  const allAnswered = useMemo(() => clarifications.every((item, index) => Boolean(answers[index]?.trim())), [clarifications, answers]);

  async function understandMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!AI_ENABLED) { setError("Ahuva's AI understanding is not available right now. Please try again later."); return; }
    if (!meal.trim() || !consent) { setError("Enter the meal and agree to the AI data-processing disclosure to continue."); return; }
    setLoading(true); setError("");
    try {
      const token = await accessToken();
      const result = await post<{ status: string; message: string; preparations: Preparation[]; ambiguities?: Ambiguity[] }>(
        "/api/kitchen/understand", token, { stage: "meal", description: meal.trim(), consent: true },
      );
      if (result.status !== "ready" || !Array.isArray(result.preparations) || !result.preparations.length) throw new Error("Ahuva could not validate its understanding of the meal. Please try again.");
      setPreparations(result.preparations);
      setMealMessage(result.message);
      setInitialAmbiguities(result.ambiguities ?? []);
      setConsentGranted(true);
      setStage("ingredients");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Ahuva could not understand the meal."); }
    finally { setLoading(false); }
  }

  async function reviewMeal(answersToInclude: Answer[], ingredientItemsToReview: Ingredient[]) {
    setLoading(true); setError("");
    try {
      const token = await accessToken();
      const result = await post<Review>("/api/kitchen/meal-review", token, {
        meal: meal.trim(), ingredients: ingredientDraft.trim(),
        clarifications: answersToInclude.map(({ question, answer }) => ({ question, answer })),
        consent: true,
      });
      if (result.status !== "ready" || result.schemaVersion !== 2 || !result.overview || !Array.isArray(result.ingredientCards)) throw new Error("Ahuva could not complete a coherent assessment. Please try again.");

      let presentation = result;
      try {
        const normalizeName = (value: string) => value.normalize("NFKC").trim().toLocaleLowerCase().replace(/\\s+/g, " ");
        const ingredientByName = new Map(ingredientItemsToReview.map((item) => [normalizeName(item.name), item]));
        const queries = result.ingredientCards.flatMap((item) => {
          const extracted = ingredientByName.get(normalizeName(item.name));
          return extracted
            ? [{
                id: item.id,
                name: item.name,
                ...(extracted.preparationState ? { preparationState: extracted.preparationState } : {}),
              }]
            : [];
        });

        if (queries.length) {
          const search = await post<{ results: Array<{
            ingredientId: string;
            autoMatched?: boolean;
            candidates?: Array<{ id: string; preparationState: string }>;
          }> }>("/api/kitchen/food-search", token, { queries });
          const searchById = new Map(search.results.map((item) => [item.ingredientId, item]));
          const ingredientUses: Array<{ id: string; name: string; foodId: string; preparationState: string; quantity: null }> = [];
          const matchedIds = new Set<string>();

          for (const query of queries) {
            const match = searchById.get(query.id);
            const candidate = match?.autoMatched === true && match.candidates?.length === 1
              ? match.candidates[0]
              : null;
            if (candidate && (!query.preparationState || candidate.preparationState === query.preparationState)) {
              ingredientUses.push({
                id: query.id,
                name: query.name,
                foodId: candidate.id,
                preparationState: candidate.preparationState,
                quantity: null,
              });
              matchedIds.add(query.id);
            }
          }

          const unmatchedIngredients = result.ingredientCards
            .filter((item) => !matchedIds.has(item.id))
            .map((item) => ({ id: item.id, name: item.name }));

          if (ingredientUses.length) {
            const evidenceResult = await post<{
              status: string;
              evidence: Record<string, unknown> | null;
              insights: {
                status: string;
                insights: Array<{
                  id: string; title: string; body: string; nutrientId: string;
                  referenceValues: Array<{ ingredientName: string; amount: number; unit: string; confidenceClass: string | null }>;
                  sources: Array<{ organisation: string; title: string; url: string }>;
                }>;
                dataGaps: Array<{ nutrientId: string; reason: string; missingIsNotZero: boolean }>;
              } | null;
            }>("/api/kitchen/meal-intelligence", token, {
              mealDescription: meal.trim(),
              preparations: preparations.map((item) => item.name),
              ingredientUses,
              unmatchedIngredients,
            });
            presentation = attachIngredientReferenceEvidence(result, evidenceResult.evidence, evidenceResult.insights);
          }
        }
      } catch {
        // Source-backed references are an enhancement; a matching failure never blocks the qualitative assessment.
      }

      if (result.trialUsage) {
        setAccess({
          allowed: !result.trialUsage.accountRequired,
          reason: result.trialUsage.accountRequired
            ? "registration_required"
            : access?.reason === "subscription_active" ? "subscription_active" : "free_trial",
          trial_count: result.trialUsage.count,
          remaining_trials: result.trialUsage.remaining,
        });
      }
      setReview(presentation);
      setActiveTab("overview");
      setActiveIngredientIndex(0);
      setActiveOpportunityIndex(0);
      setStage("panel");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Ahuva could not complete the meal assessment."); }
    finally { setLoading(false); }
  }

  async function understandIngredients(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ingredientDraft.trim() || ingredientDraft.length > 2400) { setError("Enter the ingredients in this meal."); return; }
    if (!consentGranted) { setError("AI processing consent is not active for this session."); return; }
    setLoading(true); setError("");
    try {
      const token = await accessToken();
      const description = [
        `Meal: ${meal.trim()}`,
        `Preparations Ahuva identified: ${preparations.map((item) => item.name).join("; ")}`,
        `Ingredients available: ${ingredientDraft.trim()}`,
        initialAmbiguities.length ? `Initial uncertainties to resolve only if still material: ${initialAmbiguities.map((item) => item.question).join("; ")}` : "",
      ].filter(Boolean).join("\n");
      const result = await post<{ status: string; message: string; preparations: Preparation[]; ingredients: Ingredient[]; ambiguities?: Ambiguity[] }>(
        "/api/kitchen/understand", token, { stage: "ingredients", description, consent: true },
      );
      if (result.status !== "ready" || !Array.isArray(result.ingredients) || !result.ingredients.length) throw new Error("Ahuva could not reliably understand the ingredients. Please describe them again.");
      setPreparations(result.preparations);
      setMealMessage(result.message);
      const next = result.ambiguities ?? [];
      setClarifications(next); setHistory([]); setAnswers({});
      if (next.length) setStage("clarify");
      else await reviewMeal([], result.ingredients);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Ahuva could not understand the ingredient list."); }
    finally { setLoading(false); }
  }

  async function resolveClarifications(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!allAnswered) { setError("Answer each clarification or choose “I'm not sure”."); return; }
    const current = clarifications.map((item, index) => ({ description: item.description, question: item.question, answer: answers[index] }));
    const nextHistory = [...history, ...current];
    const description = buildIngredientClarificationContext({ meal, preparations, ingredientDraft, history: nextHistory });
    setLoading(true); setError("");
    try {
      const token = await accessToken();
      const result = await post<{ status: string; message: string; preparations: Preparation[]; ingredients: Ingredient[]; ambiguities?: Ambiguity[] }>(
        "/api/kitchen/understand", token, { stage: "ingredients", description, consent: true },
      );
      if (result.status !== "ready" || !Array.isArray(result.ingredients) || !result.ingredients.length) throw new Error("Ahuva could not apply those details. Please try again.");
      setHistory(nextHistory); setPreparations(result.preparations); setMealMessage(result.message);
      // One consolidated clarification pass only. Any newly surfaced uncertainty
      // remains unknown and is handled transparently by the meal assessment.
      setClarifications([]); setAnswers({});
      await reviewMeal(nextHistory, result.ingredients);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Ahuva could not apply the clarification answers."); }
    finally { setLoading(false); }
  }

  function reset() {
    setStage("meal"); setMeal(""); setIngredientDraft(""); setPreparations([]); setMealMessage("");
    setInitialAmbiguities([]); setClarifications([]); setAnswers({}); setHistory([]);
    setConsent(false); setConsentGranted(false); setReview(null); setActiveTab("overview");
    setActiveIngredientIndex(0); setActiveOpportunityIndex(0); setError("");
  }

  const steps: Stage[] = clarifications.length ? ["meal", "ingredients", "clarify", "panel"] : ["meal", "ingredients", "panel"];
  const labels: Record<Stage, string> = { meal: "Meal", ingredients: "Ingredients", clarify: "Clarify", panel: "Meal intelligence" };

  return <main className="mx-auto min-h-screen w-full max-w-4xl px-4 pb-28 pt-8 text-[#20372C] sm:px-6">
    <div className="mb-8 flex items-center justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Kitchen Studio</h1></div>
      <div className="flex items-center gap-3">
        <a href="/account?mode=signin" className="text-xs font-semibold text-[#52745D] underline">Sign in</a>
        <button type="button" onClick={reset} className="rounded-full border border-[#DDE6DC] px-4 py-2 text-xs font-semibold text-[#315B49]">New meal</button>
      </div>
    </div>

    {access?.reason === "free_trial" ? <div className="mb-5 rounded-2xl border border-[#E4EAE3] bg-[#F7F9F5] px-4 py-3 text-xs text-[#52665A]">{Math.max(0, access.remaining_trials ?? 0)} free {Math.max(0, access.remaining_trials ?? 0) === 1 ? "assessment" : "assessments"} remaining.</div> : null}
    {access?.reason === "registration_required" ? <section className="mb-5 rounded-2xl border border-[#DDE6DC] bg-white p-5"><h2 className="text-lg font-semibold text-[#315B49]">Your three free assessments are complete.</h2><p className="mt-2 text-sm leading-6 text-[#52665A]">Create your account to keep your meal history. Your completed assessments remain saved. Verify your account, then choose a subscription to continue.</p><a href="/account" className="mt-4 inline-flex rounded-full bg-[#315B49] px-5 py-3 text-sm font-semibold text-white">Create account</a><p className="mt-3 text-xs text-[#7B887F]">Already have an account? <a href="/account?mode=signin" className="font-semibold underline">Sign in</a></p></section> : null}
    {access?.reason === "subscription_required" ? <section className="mb-5 rounded-2xl border border-[#DDE6DC] bg-white p-5"><h2 className="text-lg font-semibold text-[#315B49]">Your next assessment requires a subscription.</h2><p className="mt-2 text-sm leading-6 text-[#52665A]">Your meal history is saved. Subscribe to continue using Kitchen Studio.</p><a href="/subscribe" className="mt-4 inline-flex rounded-full bg-[#315B49] px-5 py-3 text-sm font-semibold text-white">View subscription</a></section> : null}
    <div className="mb-7 flex items-center gap-2 text-xs text-[#74867A]">
      {steps.map((item, index) => <div key={item} className="flex min-w-0 flex-1 items-center gap-2">
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${stage === item ? "bg-[#315B49] text-white" : steps.indexOf(stage) > index ? "bg-[#DDE9DD] text-[#315B49]" : "bg-[#F0F3EF] text-[#87978B]"}`}>{steps.indexOf(stage) > index ? "✓" : index + 1}</span>
        <span className={`hidden truncate sm:block ${stage === item ? "font-semibold text-[#315B49]" : ""}`}>{labels[item]}</span>
        {index < steps.length - 1 ? <span className="h-px flex-1 bg-[#E4EAE3]" /> : null}
      </div>)}
    </div>

    {error ? <div role="alert" className="mb-5 rounded-2xl border border-[#E8CFC7] bg-[#FFF8F5] px-4 py-3 text-sm text-[#8D4A3C]">{error}</div> : null}

    {stage === "meal" ? <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 shadow-[0_12px_40px_rgba(29,62,43,0.05)] sm:p-8">
      <p className="text-sm font-medium text-[#66816E]">Start with the meal.</p>
      <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">What do you want to cook today?</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#718176]">Describe it naturally. Ahuva will understand the meal before reviewing its ingredients.</p>
      <form onSubmit={understandMeal} className="mt-7 space-y-5">
        <textarea value={meal} onChange={(event) => { setMeal(event.target.value); setConsent(false); setConsentGranted(false); }} rows={4} maxLength={1200} placeholder="e.g. Rice and beans with black pepper stew and eggs..." className="w-full resize-y rounded-2xl border border-[#DCE5DA] bg-[#FBFCF9] p-4 text-base leading-7 outline-none focus:border-[#6F957B] focus:ring-2 focus:ring-[#DDE9DD]" />
        <div className="rounded-2xl bg-[#F6F9F4] p-4">
          <label className="flex items-start gap-3 text-sm leading-6 text-[#40584A]"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-[#315B49]" /><span>I agree to send my meal description, ingredients and clarification answers in this session to DeepSeek so Ahuva can understand and assess the meal.</span></label>
          <Disclosure />
        </div>
        <button type="submit" disabled={loading || !meal.trim() || !consent || !AI_ENABLED || access?.allowed === false} className="flex w-full items-center justify-center rounded-full bg-[#315B49] px-6 py-4 text-sm font-semibold text-white disabled:opacity-45 sm:w-auto">{loading ? "Ahuva is understanding..." : "Continue"}</button>
        {!AI_ENABLED ? <p className="text-xs text-[#9A6B42]">AI understanding is temporarily unavailable.</p> : null}
      </form>
    </section> : null}

    {stage === "ingredients" ? <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 shadow-[0_12px_40px_rgba(29,62,43,0.05)] sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Ahuva understood</p><h2 className="mt-2 text-2xl font-semibold">{meal.trim()}</h2><p className="mt-3 text-sm leading-6 text-[#617569]">{mealMessage}</p>
      <form onSubmit={understandIngredients} className="mt-8 space-y-4">
        <label htmlFor="ahuva-ingredients" className="block text-lg font-semibold">What ingredients are in this meal?</label>
        <p className="text-sm leading-6 text-[#718176]">List them naturally. No quantities, measurements or food-record selection are needed.</p>
        <textarea id="ahuva-ingredients" value={ingredientDraft} onChange={(event) => setIngredientDraft(event.target.value)} rows={6} maxLength={2400} placeholder="Rice, beans, green pepper, palm oil, eggs, Maggi, curry, thyme and garlic..." className="w-full resize-y rounded-2xl border border-[#DCE5DA] bg-[#FBFCF9] p-4 text-base leading-7 outline-none focus:border-[#6F957B] focus:ring-2 focus:ring-[#DDE9DD]" />
        <div className="flex flex-col gap-3 sm:flex-row"><button type="button" onClick={() => setStage("meal")} className="rounded-full border border-[#DDE6DC] px-6 py-3 text-sm font-semibold text-[#315B49]">Back</button><button type="submit" disabled={loading || !ingredientDraft.trim()} className="flex flex-1 items-center justify-center rounded-full bg-[#315B49] px-6 py-3 text-sm font-semibold text-white disabled:opacity-45">{loading ? "Ahuva is reviewing the meal..." : "Understand this meal"}</button></div>
      </form>
    </section> : null}

    {stage === "clarify" ? <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 shadow-[0_12px_40px_rgba(29,62,43,0.05)] sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">A few details</p><h2 className="mt-2 text-2xl font-semibold">Ahuva has a few questions.</h2><p className="mt-2 text-sm leading-6 text-[#718176]">These questions appear together only when an answer could materially change the assessment. Answer what you can; choose “I&apos;m not sure” for anything you don&apos;t know. Ahuva will continue either way.</p>
      <form onSubmit={resolveClarifications} className="mt-7 space-y-6">
        {clarifications.map((item, index) => <fieldset key={index} className="rounded-2xl border border-[#E5EBE2] p-4"><legend className="px-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">{item.description}</legend><p className="mt-2 text-base font-semibold leading-6 text-[#284333]">{item.question}</p><div className="mt-4 grid gap-2">
          {Array.from(new Set([...item.options, "I'm not sure"])).map((option) => <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm ${answers[index] === option ? "border-[#789A7C] bg-[#F2F7EF] text-[#315B49]" : "border-[#E6EBE4] text-[#52665A] hover:bg-[#FAFCF9]"}`}><input type="radio" name={`clarification-${index}`} value={option} checked={answers[index] === option} onChange={() => setAnswers((current) => ({ ...current, [index]: option }))} className="accent-[#315B49]" />{option}</label>)}
        </div></fieldset>)}
        <div className="flex flex-col gap-3 sm:flex-row"><button type="button" onClick={() => setStage("ingredients")} className="rounded-full border border-[#DDE6DC] px-6 py-3 text-sm font-semibold text-[#315B49]">Back</button><button type="submit" disabled={loading || !allAnswered} className="flex flex-1 items-center justify-center rounded-full bg-[#315B49] px-6 py-3 text-sm font-semibold text-white disabled:opacity-45">{loading ? "Completing the assessment..." : "Continue with assessment"}</button></div>
      </form>
    </section> : null}

    {stage === "panel" && review ? <section className="space-y-5">
      <div className="overflow-hidden rounded-[28px] bg-[#244737] p-6 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BBD0BE]">Ahuva · Meal intelligence</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{meal.trim()}</h2>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-[#E1EAE1]">{review.overview.understanding}</p>
        <div className="mt-6 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">{review.overview.verdict}</div>
      </div>

      <div role="tablist" aria-label="Meal intelligence sections" className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E4EAE3] bg-[#F7F9F5] p-2 sm:grid-cols-4">
        {[
          { id: "overview" as const, label: "Overview" },
          { id: "ingredients" as const, label: "Ingredient Intelligence" },
          { id: "bigger-picture" as const, label: "The Bigger Picture" },
          { id: "opportunities" as const, label: "Opportunities to Improve" },
        ].map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`min-h-11 rounded-xl px-3 py-2 text-xs font-semibold leading-5 transition-colors sm:text-sm ${activeTab === tab.id ? "bg-white text-[#244737] shadow-sm" : "text-[#718176] hover:bg-white/70 hover:text-[#315B49]"}`}>
          {tab.label}
        </button>)}
      </div>

      {activeTab === "overview" ? <section role="tabpanel" className="space-y-4">
        {review.overview.strengths.length ? <article className="rounded-[28px] border border-[#DCE8DA] bg-[#F8FBF6] p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">What is working well</p>
          <div className="mt-4 space-y-4">{review.overview.strengths.map((item) => <div key={item.title}>
            <h4 className="font-semibold text-[#315B49]">{item.title}</h4>
            <p className="mt-1 text-sm leading-6 text-[#52665A]">{item.explanation}</p>
          </div>)}</div>
        </article> : null}
        {review.overview.priorityConsiderations.length ? <article className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Worth exploring</p>
          <ul className="mt-3 space-y-2">{review.overview.priorityConsiderations.map((item) => <li key={item} className="flex gap-2 text-sm leading-6 text-[#52665A]"><span className="text-[#789A7C]">•</span>{item}</li>)}</ul>
          <p className="mt-3 text-xs text-[#7B887F]">Explore the full context and optional adjustments in Opportunities to Improve.</p>
        </article> : null}
      </section> : null}

      {activeTab === "ingredients" ? <section role="tabpanel" className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Ingredient Intelligence</p><h3 className="mt-1 text-xl font-semibold">Understand each ingredient</h3></div>
          <span className="shrink-0 rounded-full bg-[#F1F5EF] px-3 py-1 text-xs font-semibold text-[#52665A]">{activeIngredientIndex + 1} / {review.ingredientCards.length}</span>
        </div>
        {(() => {
          const item = review.ingredientCards[activeIngredientIndex];
          const name = item.name.toLocaleLowerCase();
          const palette = /rice/.test(name) ? "bg-[#FBF7EC] border-[#E9DEC0]"
            : /tomato|red pepper/.test(name) ? "bg-[#FFF1ED] border-[#F0D3C8]"
            : /spinach|leaf|green vegetable/.test(name) ? "bg-[#EFF7EE] border-[#D2E5CF]"
            : /bean|lentil|pea/.test(name) ? "bg-[#F4EEE7] border-[#E5D8C9]"
            : /carrot|pumpkin|orange/.test(name) ? "bg-[#FFF3E8] border-[#F0D9C2]"
            : "bg-[#F4F7F2] border-[#E0E9DD]";
          return <article className={`mt-5 min-h-[270px] rounded-[24px] border p-5 transition-colors duration-700 ease-in-out sm:p-7 ${palette}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#718176]">Ingredient {activeIngredientIndex + 1}</p>
            <h4 className="mt-2 text-2xl font-semibold tracking-tight text-[#244737]">{item.name}</h4>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">What it contributes</p><p className="mt-2 text-sm leading-7 text-[#40584A]">{item.contribution}</p></div>
              <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">Why it matters</p><p className="mt-2 text-sm leading-7 text-[#40584A]">{item.heartRelevance}</p></div>
            </div>
            {item.referenceValues.length ? <div className="mt-6 rounded-2xl border border-white/70 bg-white/75 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">Standard composition reference</p>
              <p className="mt-1 text-xs leading-5 text-[#718176]">Per 100 g edible portion · reference composition, not the amount used or consumed.</p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                {item.referenceValues.map((value) => <div key={value.label}>
                  <dt className="text-xs text-[#718176]">{value.label}</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#315B49]">{Number(value.value.toFixed(1))} {value.unit}</dd>
                  <dd className="mt-0.5 text-[10px] text-[#7B887F]">Confidence: {value.confidence}</dd>
                </div>)}
              </dl>
              <p className="mt-3 text-[11px] leading-5 text-[#7B887F]">Source: {item.referenceValues[0].source}.</p>
            </div> : null}
          </article>;
        })()}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button type="button" disabled={activeIngredientIndex === 0} onClick={() => setActiveIngredientIndex((index) => Math.max(0, index - 1))}
            className="rounded-full border border-[#DDE6DC] px-5 py-3 text-sm font-semibold text-[#315B49] disabled:opacity-35">Previous</button>
          <button type="button" disabled={activeIngredientIndex >= review.ingredientCards.length - 1} onClick={() => setActiveIngredientIndex((index) => Math.min(review.ingredientCards.length - 1, index + 1))}
            className="rounded-full bg-[#315B49] px-5 py-3 text-sm font-semibold text-white disabled:opacity-35">Next ingredient</button>
        </div>
      </section> : null}

      {activeTab === "bigger-picture" ? <section role="tabpanel" className="space-y-4">
        <article className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">The Bigger Picture</p>
          <h3 className="mt-1 text-xl font-semibold">How the ingredients work together</h3>
          <p className="mt-3 text-sm leading-7 text-[#52665A]">{review.biggerPicture.summary}</p>
          <p className="mt-4 border-t border-[#EDF1EB] pt-4 text-xs leading-6 text-[#7B887F]">{review.biggerPicture.confidenceNote}</p>
        </article>
        <article className="rounded-[28px] border border-[#E4EAE3] bg-[#F7F9F5] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Nutritional evidence</p><h3 className="mt-1 text-lg font-semibold">What the ingredient data can tell us</h3></div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#52665A]">{review.biggerPicture.evidence.status === "qualitative_only" ? "Qualitative assessment" : "Ingredient references"}</span>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#52665A]">These are source-backed composition references for matched ingredients, not amounts used or eaten. Because quantities are unknown, they cannot be combined into meal totals or proportions.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {review.biggerPicture.evidence.compositionGroups.map((group) => <div key={group.id} className="rounded-2xl border border-[#E3EAE0] bg-white p-4">
              <div className="flex items-center justify-between gap-2"><h4 className="font-semibold text-[#315B49]">{group.label}</h4><span className="text-[10px] font-semibold uppercase tracking-wide text-[#87968B]">{group.available ? "Reference available" : "Not available"}</span></div>
              {group.references.length ? <div className="mt-3 space-y-2">{group.references.slice(0, 5).map((reference, index) => <div key={group.id + "-" + reference.ingredientName + "-" + index} className="flex items-center justify-between gap-3 text-xs">
                <span className="min-w-0 truncate text-[#617569]">{reference.ingredientName}</span><span className="shrink-0 font-semibold tabular-nums text-[#315B49]">{Number(reference.value.toFixed(1))} {reference.unit}</span>
              </div>)}</div> : <p className="mt-3 text-xs leading-5 text-[#87968B]">No sufficiently reliable matched ingredient reference is available.</p>}
              {group.available ? <p className="mt-3 text-[10px] text-[#87968B]">Per 100 g edible portion · not meal contribution.</p> : null}
            </div>)}
          </div>
          {review.biggerPicture.evidence.unavailableNutrients.length ? <p className="mt-4 text-xs leading-5 text-[#7B887F]">Not available in the current source data: {review.biggerPicture.evidence.unavailableNutrients.join(", ")}. Unavailable does not mean zero.</p> : null}
        </article>
        {review.biggerPicture.evidence.insights.length ? <article className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Cardiovascular context</p>
          <h3 className="mt-1 text-xl font-semibold">How key nutrients relate to this meal</h3>
          <div className="mt-5 space-y-4">
            {review.biggerPicture.evidence.insights.map((insight) => <section key={insight.id} className="rounded-2xl bg-[#F8FAF6] p-4">
              <h4 className="font-semibold text-[#315B49]">{insight.title}</h4>
              <p className="mt-2 text-sm leading-6 text-[#52665A]">{insight.body}</p>
              {insight.referenceValues.length ? <div className="mt-3 flex flex-wrap gap-2">{insight.referenceValues.map((item, index) => <span key={insight.id + "-" + item.ingredientName + "-" + index} className="rounded-full border border-[#E0E8DE] bg-white px-3 py-1.5 text-[11px] text-[#52665A]">{item.ingredientName}: {Number(item.amount.toFixed(1))} {item.unit}/100 g</span>)}</div> : null}
              {insight.sources.length ? <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">{insight.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-[#52745D] underline">{source.organisation}: {source.title}</a>)}</div> : null}
            </section>)}
          </div>
        </article> : null}
      </section> : null}

      {activeTab === "opportunities" ? <section role="tabpanel" className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Opportunities to Improve</p><h3 className="mt-1 text-xl font-semibold">Small changes worth considering</h3></div>
          {review.opportunities.length ? <span className="shrink-0 rounded-full bg-[#F1F5EF] px-3 py-1 text-xs font-semibold text-[#52665A]">{activeOpportunityIndex + 1} / {review.opportunities.length}</span> : null}
        </div>
        {review.opportunities.length ? <>
          <article className="mt-5 min-h-[260px] rounded-[24px] border border-[#E4EAE3] bg-[#FBFCF9] p-5 sm:p-7">
            <h4 className="text-xl font-semibold text-[#315B49]">{review.opportunities[activeOpportunityIndex].title}</h4>
            <div className="mt-5 space-y-4">
              <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">Why it matters</p><p className="mt-1 text-sm leading-7 text-[#52665A]">{review.opportunities[activeOpportunityIndex].whyItMatters}</p></div>
              <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">An optional adjustment</p><p className="mt-1 text-sm leading-7 text-[#315B49]">{review.opportunities[activeOpportunityIndex].optionalAdjustment}</p></div>
              <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">What it could change</p><p className="mt-1 text-sm leading-7 text-[#52665A]">{review.opportunities[activeOpportunityIndex].reason}</p></div>
            </div>
          </article>
          <div className="mt-5 flex items-center justify-between gap-3">
            <button type="button" disabled={activeOpportunityIndex === 0} onClick={() => setActiveOpportunityIndex((index) => Math.max(0, index - 1))}
              className="rounded-full border border-[#DDE6DC] px-5 py-3 text-sm font-semibold text-[#315B49] disabled:opacity-35">Previous</button>
            <button type="button" disabled={activeOpportunityIndex >= review.opportunities.length - 1} onClick={() => setActiveOpportunityIndex((index) => Math.min(review.opportunities.length - 1, index + 1))}
              className="rounded-full bg-[#315B49] px-5 py-3 text-sm font-semibold text-white disabled:opacity-35">Next opportunity</button>
          </div>
        </> : <div className="mt-5 rounded-2xl bg-[#F7F9F5] p-5 text-sm leading-6 text-[#52665A]">Ahuva has not identified a specific adjustment worth prioritising from the information provided. That is a valid result.</div>}
      </section> : null}

      <p className="px-2 text-center text-xs leading-5 text-[#87968B]">A qualitative assessment based on the meal and ingredients provided. It is not a nutrient calculation or medical advice.</p>
    </section> : null}
  </main>;
}
