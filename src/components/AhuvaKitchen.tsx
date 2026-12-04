"use client";

import { useRef, useState, type FormEvent } from "react";
import { supabase } from "@/supabase";
import { getCombinedMealInsight, getIngredientInsights } from "@/lib/ahuva-ingredient-intelligence";
import { getIngredientVariantGuide } from "@/lib/ahuva-ingredient-variants";
import { createAhuvaRequestLock } from "@/lib/ahuva-request-lock.mjs";
import AhuvaServingReview from "@/components/AhuvaServingReview";

type EntryIntent = "meal" | "ingredients";
type CookingMode = "your-way" | "ahuvas-way";
type Turn = { role: "user" | "assistant"; content: string };
type CookingResult = {
  status: "ready" | "needs_clarification" | "unavailable";
  assistantMessage: string;
  interpretation?: string;
  questions?: string[];
  recommendations?: { title: string; detail: string }[];
  plan?: null | {
    servings: string;
    preparation: string[];
    ingredients: { name: string; amount: string; availability: "available" | "missing" | "optional" }[];
  };
  safetyNotes?: string[];
  reason?: string;
};

export default function AhuvaKitchen() {
  const [details, setDetails] = useState("");
  const [intent, setIntent] = useState<EntryIntent>("meal");
  const [mode, setMode] = useState<CookingMode>("your-way");
  const [servings, setServings] = useState("");
  const [conversation, setConversation] = useState<Turn[]>([]);
  const [result, setResult] = useState<CookingResult | null>(null);
  const [followUp, setFollowUp] = useState("");
  const [showGuidedCooking, setShowGuidedCooking] = useState(false);
  const [showServingReview, setShowServingReview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestLock = useRef(createAhuvaRequestLock());

  function reset() {
    if (requestLock.current.isLocked()) return;
    setDetails("");
    setIntent("meal");
    setMode("your-way");
    setServings("");
    setConversation([]);
    setResult(null);
    setFollowUp("");
    setShowGuidedCooking(false);
    setShowServingReview(false);
    setError(null);
  }

  async function askAhuva(turns: Turn[], detailsOverride?: string): Promise<boolean> {
    const brief = detailsOverride ?? details;
    if (!brief.trim() || !requestLock.current.acquire()) return false;
    setLoading(true);
    setError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        setError("Your session has expired. Sign in again. Your message is still here.");
        return false;
      }

      const response = await fetch("/api/kitchen", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          intent,
          mode,
          details: brief.trim(),
          servings: servings.trim() || null,
          conversation: turns,
        }),
      });

      let data: unknown = null;
      try {
        data = await response.json();
      } catch {
        // Keep the user's message available if a proxy returns a non-JSON error.
      }

      if (data && typeof data === "object" &&
          "assistantMessage" in data && typeof data.assistantMessage === "string") {
        setResult(data as CookingResult);
        setConversation(turns);
        return true;
      }

      const serverError = data && typeof data === "object" &&
        "error" in data && typeof data.error === "string" ? data.error : null;
      if (response.status === 401) {
        setError("Your session has expired. Sign in again. Your message is still here.");
      } else if (response.status === 429) {
        setError("Ahuva is receiving too many requests right now. Please wait briefly before continuing.");
      } else {
        setError(serverError ?? "Ahuva couldn’t complete that response. Please try again.");
      }
      return false;
    } catch {
      setError("We couldn’t reach Ahuva. Your message is still here; check your connection and retry.");
      return false;
    } finally {
      requestLock.current.release();
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!details.trim() || loading) return;
    const firstTurn: Turn = { role: "user", content: details.trim() };
    await askAhuva([firstTurn], details.trim());
  }

  async function submitFollowUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!followUp.trim() || loading) return;
    const turns: Turn[] = [
      ...conversation,
      { role: "assistant", content: result?.assistantMessage ?? "" },
      { role: "user", content: followUp.trim() },
    ];
    const sent = await askAhuva(turns);
    if (sent) setFollowUp("");
  }

  async function requestGuidedCooking() {
    if (loading) return;
    const request = "Please show optional guided cooking steps for this meal. Preserve my usual cooking method and do not invent ingredient quantities or assume equipment.";
    const turns: Turn[] = [
      ...conversation,
      { role: "assistant", content: result?.assistantMessage ?? "" },
      { role: "user", content: request },
    ];
    const sent = await askAhuva(turns);
    if (sent) setShowGuidedCooking(true);
  }

  const ingredientInsights = getIngredientInsights(details);
  const combinedMealInsights = getCombinedMealInsight(details);
  const guidedPlan = result?.plan && (mode === "ahuvas-way" || showGuidedCooking);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F8F7F1] pb-24 text-[#182D25]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-36 h-[26rem] w-[26rem] rounded-full bg-[#DDE9D9]/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-28 h-[28rem] w-[28rem] rounded-full bg-[#F0E5D2]/65 blur-3xl" />

      <header className="relative z-10 border-b border-[#183D30]/10 bg-[#F8F7F1]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#183D30] font-serif text-xl text-[#F8F7F1]">a</div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Sanctos · Kitchen</p>
              <h1 className="font-serif text-2xl leading-none tracking-tight">Ahuva</h1>
            </div>
          </div>
          <span className="hidden rounded-full border border-[#183D30]/10 bg-white/70 px-3 py-2 text-[11px] font-medium text-[#64796C] sm:inline-flex">Your Kitchen Companion</span>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-4xl px-5 pb-16 pt-10 sm:px-8 sm:pt-16">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#718477]">Everyday heart-healthy cooking</p>
          <h2 className="mt-4 font-serif text-[2.7rem] leading-[1.06] tracking-tight text-[#183D30] sm:text-6xl">Your meal, made better.</h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#68796E] sm:text-lg">Start with the meal you want or the ingredients you have. Ahuva will meet you where you are.</p>
        </div>

        {!result && (
          <section className="mt-9 max-w-2xl rounded-[1.75rem] border border-[#183D30]/10 bg-white/90 p-5 shadow-[0_16px_44px_rgba(24,61,48,0.06)] sm:p-7">
            <form onSubmit={submit}>
              <label htmlFor="ahuva-start" className="block text-sm font-semibold text-[#29483B]">What are you thinking of making?</label>
              <p className="mt-1 text-xs leading-5 text-[#718477]">Describe it naturally. You can include what you have, what you usually use, or both. No exact quantities needed.</p>
              <textarea
                id="ahuva-start"
                autoFocus
                rows={5}
                maxLength={2000}
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="I want chicken and rice. I have chicken, rice, tomatoes and onions…"
                className="mt-4 w-full resize-y rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-4 text-[15px] leading-7 text-[#183D30] outline-none placeholder:text-[#9AA89D] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10"
              />

              <div className="mt-5">
                <p className="text-xs font-semibold text-[#526D5C]">I’m starting with…</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" aria-pressed={intent === "meal"} onClick={() => setIntent("meal")} className={`rounded-full border px-4 py-2 text-xs font-semibold ${intent === "meal" ? "border-[#315B49] bg-[#EAF1E8] text-[#315B49]" : "border-[#DCE4DA] bg-white text-[#718477]"}`}>A meal in mind</button>
                  <button type="button" aria-pressed={intent === "ingredients"} onClick={() => setIntent("ingredients")} className={`rounded-full border px-4 py-2 text-xs font-semibold ${intent === "ingredients" ? "border-[#315B49] bg-[#EAF1E8] text-[#315B49]" : "border-[#DCE4DA] bg-white text-[#718477]"}`}>Ingredients I have</button>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-[#E6EBE3] bg-[#F8FAF6] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#29483B]">How involved should Ahuva be?</p>
                    <p className="mt-1 text-xs leading-5 text-[#718477]">Your Way is the default. You can ask for cooking steps whenever you want.</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" aria-pressed={mode === "your-way"} onClick={() => setMode("your-way")} className={`rounded-full border px-3 py-2 text-xs font-semibold ${mode === "your-way" ? "border-[#315B49] bg-white text-[#315B49]" : "border-[#DCE4DA] text-[#718477]"}`}>Your Way</button>
                    <button type="button" aria-pressed={mode === "ahuvas-way"} onClick={() => setMode("ahuvas-way")} className={`rounded-full border px-3 py-2 text-xs font-semibold ${mode === "ahuvas-way" ? "border-[#315B49] bg-[#EAF1E8] text-[#315B49]" : "border-[#DCE4DA] text-[#718477]"}`}>Ahuva’s Way</button>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_190px] sm:items-end">
                <div>
                  <label htmlFor="ahuva-servings" className="block text-xs font-semibold text-[#526D5C]">Servings <span className="font-normal text-[#87958A]">(optional)</span></label>
                  <input id="ahuva-servings" type="number" min="1" max="8" step="1" value={servings} onChange={(event) => setServings(event.target.value)} placeholder="Not sure yet" className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm text-[#29483B] outline-none focus:border-[#789780]" />
                </div>
                <button type="submit" disabled={!details.trim() || loading} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white disabled:opacity-45">{loading ? "Ahuva is thinking…" : "Talk with Ahuva →"}</button>
              </div>
            </form>
            {error && <p role="alert" className="mt-4 rounded-xl bg-[#FFF1E9] px-4 py-3 text-sm text-[#8B4229]">{error}</p>}
          </section>
        )}

        {result && (
          <section className="mt-9 max-w-2xl rounded-[1.75rem] border border-[#183D30]/10 bg-white/90 p-5 shadow-[0_16px_44px_rgba(24,61,48,0.06)] sm:p-7" aria-live="polite">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Ahuva · Your Kitchen Companion</p>
                <h3 className="mt-2 font-serif text-2xl text-[#183D30]">Let’s work with your meal.</h3>
              </div>
              <button type="button" onClick={reset} className="shrink-0 text-xs font-semibold text-[#718477] underline underline-offset-4">New meal</button>
            </div>

            <p className="mt-5 whitespace-pre-wrap text-[15px] leading-7 text-[#29483B]">{result.assistantMessage}</p>
            {result.interpretation && <p className="mt-4 rounded-2xl bg-[#F6F8F3] p-4 text-sm leading-6 text-[#405C4D]">{result.interpretation}</p>}
            {result.status === "unavailable" && <p className="mt-4 rounded-xl border border-[#E5E9E1] bg-[#FBFCF9] p-4 text-xs leading-5 text-[#718477]">{result.reason === "sensitive_context" ? "This experience cannot assess personal medical conditions, allergies or medication-related dietary needs. Please discuss those requirements with your qualified care professional." : "The guided cooking service is not connected yet. Your message has not been sent to an external AI provider."}</p>}

            {result.questions && result.questions.length > 0 && (
              <div className="mt-5 rounded-2xl border border-[#DCE7D9] bg-[#F6F8F3] p-4">
                <p className="text-xs font-semibold text-[#315B49]">One thing to decide together</p>
                <p className="mt-2 text-sm leading-6 text-[#29483B]">{result.questions[0]}</p>
              </div>
            )}

            {guidedPlan && result.plan && (
              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Guided cooking</p>
                  <h4 className="mt-1 font-serif text-xl text-[#183D30]">Let’s prepare it together.</h4>
                </div>
                {result.plan.ingredients.length > 0 && <div className="rounded-2xl bg-[#F8F9F5] p-4"><p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Ingredients</p><div className="flex flex-wrap gap-2">{result.plan.ingredients.map((item, index) => <span key={`${item.name}-${index}`} className={`rounded-full px-3 py-2 text-xs ${item.availability === "available" ? "bg-[#E4EFE2] text-[#315B49]" : item.availability === "missing" ? "bg-[#FFF0E6] text-[#92532F]" : "bg-[#F1F0E9] text-[#68796E]"}`}>{item.name}{item.amount ? ` · ${item.amount}` : ""}</span>)}</div></div>}
                {result.plan.preparation.length > 0 && <ol className="list-decimal space-y-3 pl-5 text-sm leading-6 text-[#29483B]">{result.plan.preparation.map((step, index) => <li key={index}>{step}</li>)}</ol>}
              </div>
            )}

            {result.status !== "unavailable" && mode === "your-way" && !showGuidedCooking && (
              <button type="button" onClick={requestGuidedCooking} disabled={loading} className="mt-5 rounded-full border border-[#315B49] px-4 py-2.5 text-xs font-semibold text-[#315B49] disabled:opacity-40">{loading ? "Ahuva is thinking…" : "Show optional cooking steps"}</button>
            )}

            {result.safetyNotes && result.safetyNotes.length > 0 && <div className="mt-5 rounded-xl border border-[#E8E1D5] bg-[#FBF8F1] p-4 text-sm leading-6 text-[#6F604B]">{result.safetyNotes.map((note, index) => <p key={index}>{note}</p>)}</div>}

            {ingredientInsights.length > 0 && (
              <details className="mt-6 rounded-2xl border border-[#E2E9DF] bg-[#F8FAF6] p-4">
                <summary className="cursor-pointer text-sm font-semibold text-[#315B49]">Explore ingredient notes (optional)</summary>
                <p className="mt-3 text-xs leading-5 text-[#87958A]">General evidence-linked education, not a personal medical assessment. These starter notes still require formal clinical review before production release.</p>
                <div className="mt-4 space-y-3">
                  {ingredientInsights.map((insight) => (
                    <details key={insight.id} className="rounded-xl border border-[#E2E9DF] bg-white p-4">
                      <summary className="cursor-pointer text-sm font-semibold text-[#29483B]">{insight.title} · {insight.evidence}</summary>
                      <div className="mt-3 space-y-3 text-xs leading-5 text-[#405C4D]">
                        <p><strong>What it contains:</strong> {insight.constituents}</p>
                        <p><strong>What happens in the body:</strong> {insight.biology}</p>
                        <p><strong>Heart-health context:</strong> {insight.bloodPressure}</p>
                        <p><strong>For this meal:</strong> {insight.mealMeaning}</p>
                        {insight.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="block font-semibold text-[#315B49] underline underline-offset-2">{source.label}</a>)}
                        {getIngredientVariantGuide(insight.id) && <details className="rounded-xl bg-[#F8FAF6] p-3"><summary className="cursor-pointer font-semibold text-[#315B49]">Compare ingredient types</summary><div className="mt-3 space-y-3">{getIngredientVariantGuide(insight.id)!.variants.map((variant) => <div key={variant.name}><p className="font-semibold">{variant.name}</p><p><strong>Best for:</strong> {variant.bestFor}</p><p><strong>Practical use:</strong> {variant.practicalUse}</p><p><strong>Health context:</strong> {variant.healthContext}</p>{variant.checkBeforeUse && <p><strong>Check:</strong> {variant.checkBeforeUse}</p>}</div>)}</div></details>}
                      </div>
                    </details>
                  ))}
                </div>
                {combinedMealInsights.length > 0 && <details className="mt-3 rounded-xl border border-[#E2E9DF] bg-white p-3"><summary className="cursor-pointer text-xs font-semibold text-[#315B49]">How these ingredients work together</summary><div className="mt-3 space-y-2 text-xs leading-5 text-[#405C4D]">{combinedMealInsights.map((note, index) => <p key={index}>{note}</p>)}</div></details>}
              </details>
            )}

            {result.status !== "unavailable" && (
              <form onSubmit={submitFollowUp} className="mt-7 border-t border-[#E8ECE5] pt-5">
                <label htmlFor="ahuva-followup" className="mb-2 block text-sm font-semibold text-[#29483B]">What would you like to ask or change?</label>
                <div className="flex gap-2">
                  <input id="ahuva-followup" value={followUp} onChange={(event) => setFollowUp(event.target.value)} maxLength={1200} placeholder="Tell Ahuva what you’re thinking…" className="min-w-0 flex-1 rounded-full border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm outline-none focus:border-[#789780]" />
                  <button type="submit" disabled={!followUp.trim() || loading} className="rounded-full bg-[#183D30] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">Send</button>
                </div>
              </form>
            )}

            {result.status !== "unavailable" && (
              <div className="mt-5 border-t border-[#E8ECE5] pt-4">
                <button type="button" onClick={() => setShowServingReview((value) => !value)} className="text-sm font-semibold text-[#315B49] underline underline-offset-4">{showServingReview ? "Hide serving review" : "Optional · Review servings after cooking"}</button>
                {showServingReview && <AhuvaServingReview initialPeople={servings} mealName={details} ingredients={details} />}
              </div>
            )}

            {loading && <p role="status" className="mt-4 text-sm text-[#718477]">Ahuva is working on your follow-up…</p>}
            {error && <p role="alert" className="mt-4 rounded-xl bg-[#FFF1E9] px-4 py-3 text-sm text-[#8B4229]">{error}</p>}
          </section>
        )}
      </div>
    </main>
  );
}
