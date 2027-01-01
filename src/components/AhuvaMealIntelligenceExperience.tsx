"use client";

import { useMemo, useState, type FormEvent } from "react";
import { supabase } from "@/supabase";
import { buildIngredientClarificationContext } from "@/lib/ahuva/clarification-context.mjs";
import { attachIngredientReferenceEvidence } from "@/lib/ahuva/meal-review-presentation.mjs";

type Stage = "meal" | "ingredients" | "clarify" | "panel";
type Preparation = { name: string; confidence: "high" | "medium" | "low" };
type Ingredient = { name: string; preparationState?: string };
type Ambiguity = { description: string; question: string; options: string[] };
type Answer = { description: string; question: string; answer: string };
type ResultTab = "overview" | "ingredients" | "bigger-picture" | "opportunities";
type Review = {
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
  if (error || !data.session?.access_token) throw new Error("Ahuva could not restore your session. Please refresh and try again.");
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
    <p className="text-xs leading-5 text-[#68796E]">With your consent, Ahuva sends your meal, ingredients, clarification answers, name and selected meal goals to DeepSeek to personalise the assessment. Do not include personal medical details, allergies or medication information. AI output can be inaccurate.</p>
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

function AhuvaPrivacyControls() {
  const [status, setStatus] = useState<"idle" | "submitting" | "submitted" | "error">("idle");

  async function requestDataDeletion() {
    if (!window.confirm("Submit a request to clear your Ahuva name and meal goals and delete your saved Ahuva meal assessments? This request is reviewed and fulfilled by the Sanctos team; it is not immediate deletion.")) return;
    setStatus("submitting");
    try {
      const response = await fetch("/api/kitchen/delete-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: true }),
      });
      if (!response.ok) throw new Error("request_failed");
      setStatus("submitted");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="rounded-2xl border border-[#E4EAE3] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#315B49]">Your data and privacy</h3>
          <p className="mt-1 text-xs leading-5 text-[#68796E]">You can review how Ahuva handles your information or request deletion of your saved Ahuva data.</p>
          <a href="/privacy" className="mt-2 inline-block text-xs font-semibold text-[#315B49] underline">Privacy and data details</a>
        </div>
        <button type="button" onClick={requestDataDeletion} disabled={status === "submitting" || status === "submitted"}
          className="rounded-full border border-[#DDE6DC] px-4 py-2.5 text-xs font-semibold text-[#315B49] disabled:opacity-50">
          {status === "submitting" ? "Submitting…" : status === "submitted" ? "Request submitted" : "Request data deletion"}
        </button>
      </div>
      {status === "submitted" ? <p role="status" className="mt-3 text-xs leading-5 text-[#315B49]">Your request has been recorded for review. The Ahuva data described in the privacy page is cleared after the request is fulfilled.</p> : null}
      {status === "error" ? <p role="alert" className="mt-3 text-xs leading-5 text-[#A04436]">The request could not be recorded. Please try again.</p> : null}
    </section>
  );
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

  return <main className="min-h-screen bg-[#FEF9F0] px-4 pb-28 text-[#20372C] sm:px-6">
    <div className="mx-auto max-w-5xl">
      <header className="flex items-center justify-between gap-4 border-b border-[#E6E2D9] py-5">
        <div className="flex items-center gap-3">
          <a href="/kitchen" aria-label="Back to Kitchen" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B4332] font-display text-xl text-white">S</a>
          <div><p className="font-label text-[10px] font-bold uppercase tracking-[0.2em] text-[#748E7B]">Sanctos · Kitchen</p><h1 className="font-display text-2xl text-[#1B4332]">Cooking Studio</h1></div>
        </div>
        <button type="button" onClick={reset} className="rounded-full border border-[#C9D3C9] px-4 py-2.5 font-label text-xs font-bold text-[#315B49] hover:bg-[#EBF3EC]">New meal</button>
      </header>

      <nav aria-label="Cooking Studio progress" className="grid grid-cols-3 gap-3 py-6 sm:gap-5">
        {steps.map((item,index)=><div key={item}><div className={"mb-2 h-1 rounded-full "+(steps.indexOf(stage)>=index?"bg-[#315B49]":"bg-[#E5E8E0]")}/><div className="flex gap-2"><span className="font-mono text-[10px] text-[#748E7B]">0{index+1}</span><span className={"truncate font-label text-[11px] sm:text-xs "+(stage===item?"font-bold text-[#1B4332]":"text-[#89958A]")}>{labels[item]}</span></div></div>)}
      </nav>

      {error ? <div role="alert" className="mb-5 rounded-xl border border-[#E8CFC7] bg-[#FFF8F5] px-4 py-3 text-sm leading-6 text-[#8D4A3C]">{error}</div> : null}

      {stage==="meal" ? <section className="grid gap-7 rounded-[24px] border border-[#E5E1D8] bg-white p-5 shadow-[0_16px_48px_rgba(29,62,43,0.055)] sm:p-9 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col justify-center"><p className="font-label text-[11px] font-bold uppercase tracking-[0.2em] text-[#748E7B]">A thoughtful place to begin</p><h2 className="mt-4 font-display text-[36px] leading-[1.08] text-[#1B4332] sm:text-[48px]">What are you cooking today?</h2><p className="mt-4 max-w-lg text-[15px] leading-7 text-[#68796E]">Tell Ahuva about the meal you have in mind. We'll help you understand what's going into it and how it relates to cardiovascular health.</p><div className="mt-6 flex flex-wrap gap-2 text-xs text-[#617569]"><span className="rounded-full bg-[#EBF3EC] px-3 py-2">No measurements needed</span><span className="rounded-full bg-[#F5F1E8] px-3 py-2">Your food, your way</span></div></div>
        <form onSubmit={understandMeal} className="flex flex-col gap-4 rounded-2xl bg-[#F8F7F1] p-4 sm:p-6">
          <label htmlFor="ahuva-meal-description" className="font-label text-sm font-bold text-[#315B49]">Describe your meal</label>
          <textarea id="ahuva-meal-description" value={meal} onChange={event=>{setMeal(event.target.value);setConsent(false);setConsentGranted(false);}} rows={5} maxLength={1200} placeholder="For example: rice and beans with tomato stew, grilled fish and vegetables..." className="w-full resize-y rounded-xl border border-[#D9E1D7] bg-white p-4 text-[15px] leading-7 outline-none placeholder:text-[#9AA69A] focus:border-[#6F957B] focus:ring-2 focus:ring-[#DDE9DD]"/>
          <div className="rounded-xl border border-[#E4E9E1] bg-white p-3"><label className="flex items-start gap-3 text-xs leading-5 text-[#52665A]"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#315B49]"/><span>I agree to send my meal, ingredients, clarification answers and the name and meal goals I shared with Ahuva to DeepSeek for this assessment.</span></label><Disclosure/></div>
          <button type="submit" disabled={loading||!meal.trim()||!consent||!AI_ENABLED} className="w-full rounded-full bg-[#1B4332] px-6 py-4 font-label text-sm font-bold text-white hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-45">{loading?"Ahuva is understanding your meal…":"Continue"}</button>
        </form>
      </section> : null}

      {stage==="ingredients" ? <section className="rounded-[24px] border border-[#E5E1D8] bg-white p-5 shadow-[0_16px_48px_rgba(29,62,43,0.045)] sm:p-9">
        <p className="font-label text-[11px] font-bold uppercase tracking-[0.2em] text-[#748E7B]">Your meal, understood</p><h2 className="mt-3 font-display text-3xl leading-tight text-[#1B4332] sm:text-[40px]">{meal.trim()}</h2><p className="mt-4 max-w-3xl text-sm leading-7 text-[#68796E]">{mealMessage}</p>
        <form onSubmit={understandIngredients} className="mt-8 border-t border-[#E9E7DF] pt-7"><label htmlFor="ahuva-ingredients" className="font-display text-2xl text-[#1B4332] sm:text-[28px]">What goes into this meal?</label><p className="mt-2 text-sm leading-6 text-[#748176]">Add the ingredients you plan to use or already have. No quantities, measurements or food-record selection needed.</p><textarea id="ahuva-ingredients" value={ingredientDraft} onChange={event=>setIngredientDraft(event.target.value)} rows={5} maxLength={2400} placeholder="Rice, beans, tomatoes, onions, palm oil, eggs, seasoning, garlic..." className="mt-5 w-full resize-y rounded-xl border border-[#D9E1D7] bg-[#FBFCF9] p-4 text-[15px] leading-7 outline-none placeholder:text-[#9AA69A] focus:border-[#6F957B] focus:ring-2 focus:ring-[#DDE9DD]"/><div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between"><button type="button" onClick={()=>setStage("meal")} className="rounded-full border border-[#C9D3C9] px-6 py-3.5 font-label text-sm font-bold text-[#315B49]">Back</button><button type="submit" disabled={loading||!ingredientDraft.trim()} className="rounded-full bg-[#1B4332] px-7 py-3.5 font-label text-sm font-bold text-white hover:bg-[#315B49] disabled:opacity-45">{loading?"Ahuva is reviewing the ingredients…":"Continue to review"}</button></div></form>
      </section> : null}

      {stage==="clarify" ? <section className="rounded-[24px] border border-[#E5E1D8] bg-white p-5 shadow-[0_16px_48px_rgba(29,62,43,0.045)] sm:p-9">
        <p className="font-label text-[11px] font-bold uppercase tracking-[0.2em] text-[#748E7B]">A little more context</p><h2 className="mt-3 font-display text-3xl text-[#1B4332] sm:text-[38px]">A few details will help us understand.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-[#68796E]">Ahuva only asks when an answer could materially change the assessment. Answer what you can, or choose “I'm not sure”.</p>
        <form onSubmit={resolveClarifications} className="mt-7 space-y-5">{clarifications.map((item,index)=><fieldset key={index} className="rounded-2xl border border-[#E5E9E1] bg-[#FBFCF9] p-4 sm:p-5"><legend className="px-1 font-label text-[10px] font-bold uppercase tracking-[0.15em] text-[#748E7B]">{item.description}</legend><p className="mt-1 font-display text-xl leading-snug text-[#1B4332]">{item.question}</p><div className="mt-4 grid gap-2 sm:grid-cols-2">{Array.from(new Set([...item.options,"I'm not sure"])).map(option=><label key={option} className={"flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm "+(answers[index]===option?"border-[#789A7C] bg-[#EBF3EC] text-[#1B4332]":"border-[#E5E9E1] bg-white text-[#52665A] hover:border-[#B9C9B9]")}><input type="radio" name={"clarification-"+index} value={option} checked={answers[index]===option} onChange={()=>setAnswers(current=>({...current,[index]:option}))} className="h-4 w-4 accent-[#315B49]"/>{option}</label>)}</div></fieldset>)}<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between"><button type="button" onClick={()=>setStage("ingredients")} className="rounded-full border border-[#C9D3C9] px-6 py-3.5 font-label text-sm font-bold text-[#315B49]">Back</button><button type="submit" disabled={loading||!allAnswered} className="rounded-full bg-[#1B4332] px-7 py-3.5 font-label text-sm font-bold text-white hover:bg-[#315B49] disabled:opacity-45">{loading?"Putting your assessment together…":"Continue to assessment"}</button></div></form>
      </section> : null}

      {stage==="panel"&&review ? <section className="space-y-6">
        <article className="overflow-hidden rounded-[24px] bg-[#1B4332] text-white shadow-[0_18px_50px_rgba(27,67,50,0.14)]">
          <div className="p-6 sm:p-9"><div className="flex flex-wrap items-center justify-between gap-3"><p className="font-label text-[10px] font-bold uppercase tracking-[0.2em] text-[#B8D0BE]">Ahuva · Your meal assessment</p><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-label text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E1EAE1]">Educational overview</span></div><h2 className="mt-5 max-w-4xl font-display text-[34px] leading-[1.1] tracking-tight text-white sm:text-[46px]">{meal.trim()}</h2><p className="mt-5 max-w-3xl text-[15px] leading-7 text-[#E1EAE1]">{review.overview.understanding}</p><div className="mt-6 inline-flex max-w-full rounded-full bg-[#DCE9DD] px-4 py-2 font-label text-xs font-bold text-[#1B4332]">{review.overview.verdict}</div></div>
          <div className="grid gap-px bg-white/15 sm:grid-cols-3"><div className="bg-[#244B38] p-5"><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#B8D0BE]">Strongest contribution</p><p className="mt-2 text-sm leading-6 text-white">{review.overview.strengths[0]?.title??"A whole-meal perspective"}</p></div><div className="bg-[#244B38] p-5"><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#B8D0BE]">Worth attention</p><p className="mt-2 text-sm leading-6 text-white">{review.overview.priorityConsiderations[0]??"No specific priority identified"}</p></div><div className="bg-[#244B38] p-5"><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#B8D0BE]">Evidence available</p><p className="mt-2 text-sm leading-6 text-white">{review.biggerPicture.evidence.status==="qualitative_only"?"Qualitative food insights":"Food-composition references"}</p></div></div>
        </article>

        <nav aria-label="Assessment sections" role="tablist" className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E5E1D8] bg-[#F7F5EE] p-2 sm:grid-cols-4">{[{id:"overview" as const,label:"Overview"},{id:"ingredients" as const,label:"Ingredients"},{id:"bigger-picture" as const,label:"Whole meal"},{id:"opportunities" as const,label:"Adjustments"}].map(tab=><button key={tab.id} type="button" role="tab" aria-selected={activeTab===tab.id} onClick={()=>setActiveTab(tab.id)} className={"min-h-11 rounded-xl px-3 py-2 font-label text-xs font-bold "+(activeTab===tab.id?"bg-white text-[#1B4332] shadow-sm":"text-[#748176] hover:bg-white/70 hover:text-[#315B49]")}>{tab.label}</button>)}</nav>

        {activeTab==="overview" ? <section role="tabpanel" className="space-y-4"><div className="grid gap-4 md:grid-cols-2"><article className="rounded-2xl border border-[#DDE6DA] bg-[#EBF3EC] p-5 sm:p-6"><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#66816E]">What is working well</p>{review.overview.strengths.length?<div className="mt-4 space-y-4">{review.overview.strengths.map(item=><div key={item.title}><h3 className="font-display text-xl text-[#1B4332]">{item.title}</h3><p className="mt-1 text-sm leading-6 text-[#52665A]">{item.explanation}</p></div>)}</div>:<p className="mt-3 text-sm leading-6 text-[#52665A]">Ahuva could not identify a specific strength from the information available.</p>}</article><article className="rounded-2xl border border-[#E5E1D8] bg-white p-5 sm:p-6"><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#748E7B]">Worth paying attention to</p>{review.overview.priorityConsiderations.length?<ul className="mt-4 space-y-3">{review.overview.priorityConsiderations.map(item=><li key={item} className="flex gap-3 text-sm leading-6 text-[#52665A]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#789A7C]"/>{item}</li>)}</ul>:<p className="mt-3 text-sm leading-6 text-[#52665A]">No specific priority stood out from the details provided.</p>}</article></div><article className="rounded-2xl border border-[#E5E1D8] bg-white p-5 sm:p-6"><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#748E7B]">Ahuva's perspective</p><p className="mt-3 font-display text-2xl leading-snug text-[#1B4332]">{review.biggerPicture.summary}</p><p className="mt-4 border-t border-[#ECE9E1] pt-4 text-xs leading-6 text-[#7B887F]">{review.biggerPicture.confidenceNote}</p></article></section>:null}

        {activeTab==="ingredients" ? <section role="tabpanel" className="rounded-2xl border border-[#E5E1D8] bg-white p-5 sm:p-7"><div className="flex items-end justify-between gap-3"><div><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#748E7B]">Ingredient insights</p><h3 className="mt-2 font-display text-2xl text-[#1B4332] sm:text-[30px]">What each ingredient brings</h3></div><span className="font-mono text-xs text-[#748E7B]">{activeIngredientIndex+1} / {review.ingredientCards.length}</span></div>{(()=>{const item=review.ingredientCards[activeIngredientIndex];const name=item.name.toLocaleLowerCase();const palette=/rice|grain|oat/.test(name)?"bg-[#FBF7EC] border-[#E9DEC0]":/tomato|red pepper|chilli/.test(name)?"bg-[#FFF3EE] border-[#F0D8CD]":/spinach|leaf|green vegetable|broccoli/.test(name)?"bg-[#EFF7EE] border-[#D2E5CF]":/bean|lentil|pea/.test(name)?"bg-[#F4EEE7] border-[#E5D8C9]":/carrot|pumpkin|orange/.test(name)?"bg-[#FFF3E8] border-[#F0D9C2]":"bg-[#F4F7F2] border-[#E0E9DD]";return <article className={"mt-5 rounded-2xl border p-5 sm:p-7 "+palette}><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#748E7B]">Ingredient {activeIngredientIndex+1}</p><h4 className="mt-2 font-display text-3xl text-[#1B4332]">{item.name}</h4><div className="mt-6 grid gap-5 sm:grid-cols-2"><div><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#748E7B]">What it contributes</p><p className="mt-2 text-sm leading-7 text-[#40584A]">{item.contribution}</p></div><div><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#748E7B]">Cardiovascular context</p><p className="mt-2 text-sm leading-7 text-[#40584A]">{item.heartRelevance}</p></div></div>{item.referenceValues.length?<div className="mt-6 rounded-xl border border-white/80 bg-white/80 p-4"><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#748E7B]">Food-composition reference</p><p className="mt-1 text-xs leading-5 text-[#718176]">Values are per 100 g edible portion, not the quantity in your meal.</p><dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">{item.referenceValues.map(value=><div key={value.label}><dt className="text-xs text-[#718176]">{value.label}</dt><dd className="mt-1 font-label text-base font-bold tabular-nums text-[#315B49]">{Number(value.value.toFixed(1))} {value.unit}</dd><dd className="mt-1 text-[10px] text-[#7B887F]">Confidence: {value.confidence}</dd></div>)}</dl><p className="mt-4 border-t border-[#EAEDE7] pt-3 text-[10px] leading-5 text-[#7B887F]">Source: {item.referenceValues[0].source}.</p></div>:<p className="mt-5 rounded-xl border border-white/70 bg-white/60 p-3 text-xs leading-5 text-[#718176]">A sufficiently specific food-composition match is not available. Nutritional quantities are not estimated here.</p>}</article>})()}<div className="mt-5 flex justify-between gap-3"><button type="button" disabled={activeIngredientIndex===0} onClick={()=>setActiveIngredientIndex(index=>Math.max(0,index-1))} className="rounded-full border border-[#C9D3C9] px-5 py-3 font-label text-xs font-bold text-[#315B49] disabled:opacity-35">Previous</button><button type="button" disabled={activeIngredientIndex>=review.ingredientCards.length-1} onClick={()=>setActiveIngredientIndex(index=>Math.min(review.ingredientCards.length-1,index+1))} className="rounded-full bg-[#1B4332] px-5 py-3 font-label text-xs font-bold text-white disabled:opacity-35">Next ingredient</button></div></section>:null}

        {activeTab==="bigger-picture" ? <section role="tabpanel" className="space-y-4"><article className="rounded-2xl border border-[#E5E1D8] bg-white p-5 sm:p-7"><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#748E7B]">The whole-meal picture</p><h3 className="mt-2 font-display text-2xl text-[#1B4332] sm:text-[30px]">How everything comes together</h3><p className="mt-4 text-sm leading-7 text-[#52665A]">{review.biggerPicture.summary}</p><p className="mt-4 border-t border-[#ECE9E1] pt-4 text-xs leading-6 text-[#7B887F]">{review.biggerPicture.confidenceNote}</p></article><article className="rounded-2xl border border-[#E5E1D8] bg-[#F8F7F1] p-5 sm:p-7"><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#748E7B]">Nutritional evidence</p><h3 className="mt-2 font-display text-2xl text-[#1B4332]">What the available data tells us</h3><p className="mt-3 text-sm leading-6 text-[#68796E]">These figures describe matched ingredients per 100 g edible portion. They are not amounts used or eaten. Since quantities are unknown, Ahuva does not combine them into meal totals.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{review.biggerPicture.evidence.compositionGroups.map(group=><div key={group.id} className="rounded-xl border border-[#E5E1D8] bg-white p-4"><div className="flex justify-between gap-2"><h4 className="font-label text-sm font-bold text-[#315B49]">{group.label}</h4><span className="text-[9px] font-bold uppercase text-[#87968B]">{group.available?"Available":"Unavailable"}</span></div>{group.references.length?<div className="mt-3 space-y-2">{group.references.slice(0,5).map((reference,index)=><div key={group.id+"-"+reference.ingredientName+"-"+index} className="flex justify-between gap-3 text-xs"><span className="truncate text-[#617569]">{reference.ingredientName}</span><span className="shrink-0 font-semibold tabular-nums text-[#315B49]">{Number(reference.value.toFixed(1))} {reference.unit}</span></div>)}</div>:<p className="mt-3 text-xs leading-5 text-[#87968B]">No sufficiently reliable matched reference is available.</p>}{group.available?<p className="mt-3 text-[10px] text-[#87968B]">Per 100 g edible portion · not meal contribution.</p>:null}</div>)}</div>{review.biggerPicture.evidence.unavailableNutrients.length?<p className="mt-4 text-xs leading-5 text-[#7B887F]">Not available in current source data: {review.biggerPicture.evidence.unavailableNutrients.join(", ")}. Unavailable does not mean zero.</p>:null}{review.biggerPicture.evidence.limitations.length?<ul className="mt-4 space-y-1 border-t border-[#E5E1D8] pt-4">{review.biggerPicture.evidence.limitations.map(item=><li key={item} className="text-[11px] leading-5 text-[#7B887F]">• {item}</li>)}</ul>:null}</article>{review.biggerPicture.evidence.insights.length?<article className="rounded-2xl border border-[#E5E1D8] bg-white p-5 sm:p-7"><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#748E7B]">Cardiovascular context</p><h3 className="mt-2 font-display text-2xl text-[#1B4332]">Why these nutrients matter</h3><div className="mt-5 space-y-4">{review.biggerPicture.evidence.insights.map(insight=><section key={insight.id} className="rounded-xl bg-[#F8F7F1] p-4"><h4 className="font-label text-sm font-bold text-[#315B49]">{insight.title}</h4><p className="mt-2 text-sm leading-6 text-[#52665A]">{insight.body}</p>{insight.referenceValues.length?<div className="mt-3 flex flex-wrap gap-2">{insight.referenceValues.map((item,index)=><span key={insight.id+"-"+item.ingredientName+"-"+index} className="rounded-full border border-[#E0E8DE] bg-white px-3 py-1.5 text-[10px] text-[#52665A]">{item.ingredientName}: {Number(item.amount.toFixed(1))} {item.unit}/100 g</span>)}</div>:null}{insight.sources.length?<div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">{insight.sources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="text-[10px] font-semibold text-[#52745D] underline">{source.organisation}: {source.title}</a>)}</div>:null}</section>)}</div></article>:null}</section>:null}

        {activeTab==="opportunities" ? <section className="rounded-2xl border border-[#E5E1D8] bg-white p-5 sm:p-7"><p className="font-label text-[10px] font-bold uppercase tracking-[0.16em] text-[#748E7B]">Optional adjustments</p><h3 className="mt-2 font-display text-2xl text-[#1B4332] sm:text-[30px]">Small ideas, if they suit you</h3><p className="mt-2 text-sm leading-6 text-[#68796E]">These are possibilities, not instructions. Keep what you enjoy about the meal.</p>{review.opportunities.length?<><div className="mt-5 rounded-2xl border border-[#E5E9E1] bg-[#F8F7F1] p-5 sm:p-7"><div className="flex justify-between gap-3"><span className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#748E7B]">Suggestion {activeOpportunityIndex+1}</span><span className="font-mono text-xs text-[#748E7B]">{activeOpportunityIndex+1} / {review.opportunities.length}</span></div><h4 className="mt-3 font-display text-2xl text-[#1B4332]">{review.opportunities[activeOpportunityIndex].title}</h4><div className="mt-5 space-y-4"><div><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#748E7B]">Why it matters</p><p className="mt-1 text-sm leading-7 text-[#52665A]">{review.opportunities[activeOpportunityIndex].whyItMatters}</p></div><div><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#748E7B]">An optional idea</p><p className="mt-1 text-sm leading-7 text-[#315B49]">{review.opportunities[activeOpportunityIndex].optionalAdjustment}</p></div><div><p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#748E7B]">What it could change</p><p className="mt-1 text-sm leading-7 text-[#52665A]">{review.opportunities[activeOpportunityIndex].reason}</p></div></div></div><div className="mt-5 flex justify-between gap-3"><button type="button" disabled={activeOpportunityIndex===0} onClick={()=>setActiveOpportunityIndex(index=>Math.max(0,index-1))} className="rounded-full border border-[#C9D3C9] px-5 py-3 font-label text-xs font-bold text-[#315B49] disabled:opacity-35">Previous</button><button type="button" disabled={activeOpportunityIndex>=review.opportunities.length-1} onClick={()=>setActiveOpportunityIndex(index=>Math.min(review.opportunities.length-1,index+1))} className="rounded-full bg-[#1B4332] px-5 py-3 font-label text-xs font-bold text-white disabled:opacity-35">Next suggestion</button></div></>:<div className="mt-5 rounded-xl bg-[#F8F7F1] p-5 text-sm leading-6 text-[#52665A]">Ahuva has not identified a specific adjustment worth prioritising from the information provided. That is a valid result.</div>}</section>:null}

        <footer className="flex flex-col gap-4 border-t border-[#E5E1D8] pt-5 sm:flex-row sm:items-center sm:justify-between"><p className="max-w-xl text-[11px] leading-5 text-[#87968B]">An educational cardiovascular self-care overview based on the information provided. It is not a medical diagnosis or treatment plan.</p><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>{setStage("ingredients");setError("");}} className="rounded-full border border-[#C9D3C9] px-5 py-3 font-label text-xs font-bold text-[#315B49] hover:bg-white">Adjust ingredients</button><button type="button" onClick={reset} className="rounded-full bg-[#1B4332] px-5 py-3 font-label text-xs font-bold text-white hover:bg-[#315B49]">Assess another meal</button></div></footer>
      </section>:null}

      <div className="mt-8"><AhuvaPrivacyControls/></div>
    </div>
  </main>;
}
