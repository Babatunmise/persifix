"use client";

import { useMemo, useState, type FormEvent } from "react";
import { supabase } from "@/supabase";
import { buildIngredientClarificationContext } from "@/lib/ahuva/clarification-context.mjs";

type Stage = "meal" | "ingredients" | "clarify" | "panel";
type Preparation = { name: string; confidence: "high" | "medium" | "low" };
type Ingredient = { name: string; preparationState?: string };
type Ambiguity = { description: string; question: string; options: string[] };
type Answer = { description: string; question: string; answer: string };
type Review = {
  status: "ready";
  understanding: string;
  ingredients: Array<{ name: string; contribution: string; heartRelevance: string }>;
  strengths: Array<{ title: string; explanation: string }>;
  considerations: Array<{ title: string; whyItMatters: string; optionalAdjustment: string; reason: string }>;
  overall: { verdict: string; summary: string; confidenceNote: string };
};

const AI_ENABLED = process.env.NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_AI_ENABLED === "true";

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

  const allAnswered = useMemo(() => clarifications.every((item, index) => Boolean(answers[index]?.trim())), [clarifications, answers]);

  async function understandMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!AI_ENABLED) { setError("Ahuva's AI understanding is not enabled in this Preview environment yet."); return; }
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

  async function reviewMeal(answersToInclude: Answer[]) {
    setLoading(true); setError("");
    try {
      const token = await accessToken();
      const result = await post<Review>("/api/kitchen/meal-review", token, {
        meal: meal.trim(), ingredients: ingredientDraft.trim(),
        clarifications: answersToInclude.map(({ question, answer }) => ({ question, answer })),
        consent: true,
      });
      if (result.status !== "ready" || !result.overall || !Array.isArray(result.ingredients)) throw new Error("Ahuva could not complete a coherent assessment. Please try again.");
      setReview(result);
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
      else await reviewMeal([]);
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
      const answered = new Set(nextHistory.map((item) => item.description.trim().toLowerCase()));
      const next = (result.ambiguities ?? []).filter((item) => !answered.has(item.description.trim().toLowerCase()));
      if (next.length) { setClarifications(next); setAnswers({}); setStage("clarify"); }
      else { setClarifications([]); setAnswers({}); await reviewMeal(nextHistory); }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Ahuva could not apply the clarification answers."); }
    finally { setLoading(false); }
  }

  function reset() {
    setStage("meal"); setMeal(""); setIngredientDraft(""); setPreparations([]); setMealMessage("");
    setInitialAmbiguities([]); setClarifications([]); setAnswers({}); setHistory([]);
    setConsent(false); setConsentGranted(false); setReview(null); setError("");
  }

  const steps: Stage[] = clarifications.length ? ["meal", "ingredients", "clarify", "panel"] : ["meal", "ingredients", "panel"];
  const labels: Record<Stage, string> = { meal: "Meal", ingredients: "Ingredients", clarify: "Clarify", panel: "Meal intelligence" };

  return <main className="mx-auto min-h-screen w-full max-w-4xl px-4 pb-28 pt-8 text-[#20372C] sm:px-6">
    <div className="mb-8 flex items-center justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Kitchen Studio</h1></div>
      <button type="button" onClick={reset} className="rounded-full border border-[#DDE6DC] px-4 py-2 text-xs font-semibold text-[#315B49]">New meal</button>
    </div>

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
        <button type="submit" disabled={loading || !meal.trim() || !consent || !AI_ENABLED} className="flex w-full items-center justify-center rounded-full bg-[#315B49] px-6 py-4 text-sm font-semibold text-white disabled:opacity-45 sm:w-auto">{loading ? "Ahuva is understanding..." : "Continue"}</button>
        {!AI_ENABLED ? <p className="text-xs text-[#9A6B42]">AI understanding is not enabled in this Preview environment yet.</p> : null}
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
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">A necessary detail</p><h2 className="mt-2 text-2xl font-semibold">Ahuva needs to clarify something.</h2><p className="mt-2 text-sm leading-6 text-[#718176]">These questions appear only when the answer could materially change the assessment.</p>
      <form onSubmit={resolveClarifications} className="mt-7 space-y-6">
        {clarifications.map((item, index) => <fieldset key={index} className="rounded-2xl border border-[#E5EBE2] p-4"><legend className="px-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#789080]">{item.description}</legend><p className="mt-2 text-base font-semibold leading-6 text-[#284333]">{item.question}</p><div className="mt-4 grid gap-2">
          {Array.from(new Set([...item.options, "I'm not sure"])).map((option) => <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm ${answers[index] === option ? "border-[#789A7C] bg-[#F2F7EF] text-[#315B49]" : "border-[#E6EBE4] text-[#52665A] hover:bg-[#FAFCF9]"}`}><input type="radio" name={`clarification-${index}`} value={option} checked={answers[index] === option} onChange={() => setAnswers((current) => ({ ...current, [index]: option }))} className="accent-[#315B49]" />{option}</label>)}
        </div></fieldset>)}
        <div className="flex flex-col gap-3 sm:flex-row"><button type="button" onClick={() => setStage("ingredients")} className="rounded-full border border-[#DDE6DC] px-6 py-3 text-sm font-semibold text-[#315B49]">Back</button><button type="submit" disabled={loading || !allAnswered} className="flex flex-1 items-center justify-center rounded-full bg-[#315B49] px-6 py-3 text-sm font-semibold text-white disabled:opacity-45">{loading ? "Completing the assessment..." : "Continue"}</button></div>
      </form>
    </section> : null}

    {stage === "panel" && review ? <section className="space-y-5">
      <div className="overflow-hidden rounded-[28px] bg-[#244737] p-6 text-white sm:p-8"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BBD0BE]">Ahuva · Meal intelligence</p><h2 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{meal.trim()}</h2><p className="mt-4 max-w-2xl text-sm leading-6 text-[#E1EAE1]">{review.understanding}</p><div className="mt-6 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">{review.overall.verdict}</div></div>
      <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">The whole meal</p><h3 className="mt-1 text-xl font-semibold">How it comes together</h3><p className="mt-3 text-sm leading-7 text-[#52665A]">{review.overall.summary}</p><p className="mt-3 text-xs leading-5 text-[#7B887F]">{review.overall.confidenceNote}</p></section>
      <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">Ingredient understanding</p><h3 className="mt-1 text-xl font-semibold">What goes into this meal</h3><div className="mt-5 divide-y divide-[#EDF1EB]">{review.ingredients.map((item) => <article key={item.name} className="py-4 first:pt-0 last:pb-0"><h4 className="font-semibold text-[#315B49]">{item.name}</h4><p className="mt-1 text-sm leading-6 text-[#52665A]">{item.contribution}</p><p className="mt-1 text-sm leading-6 text-[#718176]">{item.heartRelevance}</p></article>)}</div></section>
      {review.strengths.length ? <section className="rounded-[28px] border border-[#DCE8DA] bg-[#F8FBF6] p-5 sm:p-7"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">What is already working</p><div className="mt-4 space-y-4">{review.strengths.map((item) => <article key={item.title}><h4 className="font-semibold text-[#315B49]">{item.title}</h4><p className="mt-1 text-sm leading-6 text-[#52665A]">{item.explanation}</p></article>)}</div></section> : null}
      {review.considerations.length ? <section className="rounded-[28px] border border-[#E4EAE3] bg-white p-5 sm:p-7"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7B9381]">What could be improved</p><div className="mt-4 space-y-5">{review.considerations.map((item) => <article key={item.title} className="border-b border-[#EDF1EB] pb-5 last:border-0 last:pb-0"><h4 className="font-semibold text-[#315B49]">{item.title}</h4><p className="mt-2 text-sm leading-6 text-[#52665A]">{item.whyItMatters}</p><p className="mt-2 text-sm leading-6 text-[#315B49]"><span className="font-semibold">An optional adjustment:</span> {item.optionalAdjustment}</p><p className="mt-1 text-sm leading-6 text-[#718176]">{item.reason}</p></article>)}</div></section> : null}
      <p className="px-2 text-center text-xs leading-5 text-[#87968B]">A qualitative assessment based on the meal and ingredients provided. It is not a nutrient calculation or medical advice.</p>
    </section> : null}
  </main>;
}
