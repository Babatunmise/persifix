"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "@/supabase";
import { buildAhuvaMealBrief, SYNTHETIC_TEST_FIXTURES } from "@/lib/ahuva-conversation-policy.mjs";

type Turn = { role: "user" | "assistant"; content: string };
type Suggestion = { name: string; kind: "ingredient" | "seasoning"; reason: string };
type AhuvaRecommendation = {
  kind?: "ingredient" | "cooking_process" | "serving";
  title: string;
  detail: string;
  resources?: string[];
  resourceStatus?: "confirmed" | "conditional" | "optional";
  fallback?: string;
  timing?: string;
  quantity?: string;
  reason?: string;
};
type AhuvaResult = {
  status: "ready" | "needs_clarification" | "unavailable";
  assistantMessage: string;
  interpretation?: string;
  questions?: string[];
  recommendations?: AhuvaRecommendation[];
  safetyNotes?: string[];
  reason?: string;
};
type ClarificationAnswer = { value: string; unknown: boolean };

const fieldClass = "w-full rounded-2xl border border-[#E4E8DF] bg-white px-4 py-3.5 text-[15px] leading-6 text-[#20392F] outline-none transition placeholder:text-[#A1AAA0] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10";
const cardClass = "rounded-[26px] border border-[#E5E8DF] bg-white p-5 shadow-[0_12px_36px_rgba(35,61,47,0.035)] sm:p-6";
const testMode = process.env.NEXT_PUBLIC_SANCTOS_EXTERNAL_AI_TEST_MODE === "true";

function cleanItem(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 160);
}

function Counter({ label, value, onChange, max = 39 }: {
  label: string; value: number; onChange: (next: number) => void; max?: number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#F7F8F4] px-4 py-3">
      <span className="text-sm font-medium text-[#365444]">{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={"Reduce " + label} onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} className="h-9 w-9 rounded-full border border-[#DCE4DA] bg-white text-lg disabled:opacity-35">−</button>
        <span className="w-6 text-center text-lg font-semibold tabular-nums text-[#183D30]">{value}</span>
        <button type="button" aria-label={"Increase " + label} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} className="h-9 w-9 rounded-full border border-[#DCE4DA] bg-white text-lg disabled:opacity-35">+</button>
      </div>
    </div>
  );
}

function EntrySection({ kind, values, draft, setDraft, onAdd, onRemove, suggestions, onSuggest, suggestionLoading, consent, disabled }: {
  kind: "ingredient" | "seasoning";
  values: string[];
  draft: string;
  setDraft: (value: string) => void;
  onAdd: (value: string) => void;
  onRemove: (index: number) => void;
  suggestions: Suggestion[];
  onSuggest: () => void;
  suggestionLoading: boolean;
  consent: boolean;
  disabled: boolean;
}) {
  const isIngredient = kind === "ingredient";
  const title = isIngredient ? "Ingredients" : "Seasonings & flavour";
  const description = isIngredient
    ? "Add the ingredients you have available for this meal, one at a time."
    : "Add sauces, herbs, spices, stock and other flavourings separately.";
  return (
    <section className={cardClass}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#849084]">{isIngredient ? "01 · What goes into it" : "02 · The flavour profile"}</p>
          <h3 className="mt-1 font-serif text-2xl text-[#183D30]">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-[#718076]">{description}</p>
        </div>
        <button type="button" onClick={onSuggest} disabled={!consent || disabled} className="shrink-0 rounded-xl border border-[#DCE4DA] bg-[#F7F8F4] px-4 py-2.5 text-xs font-semibold text-[#365444] disabled:opacity-40">
          {suggestionLoading ? "Thinking…" : "Ask Ahuva for ideas"}
        </button>
      </div>
      <div className="mt-5 min-h-12">
        {values.length ? (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {values.map((item, index) => (
              <span key={item + index} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#F1F4EE] px-3 py-2.5 text-sm text-[#365444]">
                {item}
                <button type="button" onClick={() => onRemove(index)} aria-label={"Remove " + item} className="text-base leading-none text-[#91A092] hover:text-[#9A4E38]">×</button>
              </span>
            ))}
          </div>
        ) : <p className="py-2 text-sm text-[#9AA69A]">{isIngredient ? "Add ingredients if you want, or describe them in your meal note above." : "Add seasonings if you want, or describe them in your meal note above."}</p>}
      </div>
      <form onSubmit={(event) => { event.preventDefault(); onAdd(draft); }} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={160} placeholder={isIngredient ? "Add one ingredient…" : "Add one seasoning or sauce…"} className={fieldClass} />
        <button type="submit" disabled={!draft.trim()} className="rounded-2xl bg-[#183D30] px-5 py-3 text-sm font-semibold text-white disabled:opacity-35">Add</button>
      </form>
      {suggestions.length > 0 && (
        <div className="mt-4 rounded-2xl bg-[#F7F8F4] p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#849084]">Ahuva&apos;s suggestions · choose what you like</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((item) => (
              <button key={item.name} type="button" onClick={() => onAdd(item.name)} title={item.reason} className="rounded-xl border border-[#DCE4DA] bg-white px-3 py-2 text-left text-xs text-[#365444] hover:border-[#789780]">
                <span className="font-semibold">+ {item.name}</span>
                <span className="mt-1 block max-w-52 text-[11px] leading-4 text-[#849084]">{item.reason}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default function AhuvaCookingStudio() {
  const [meal, setMeal] = useState("");
  const [ingredientDraft, setIngredientDraft] = useState("");
  const [seasoningDraft, setSeasoningDraft] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [seasonings, setSeasonings] = useState<string[]>([]);
  const [availableEquipment, setAvailableEquipment] = useState("");
  const [requestedHelp, setRequestedHelp] = useState<"make-healthier" | "cook" | "review">("make-healthier");
  const [intentSelected, setIntentSelected] = useState(false);
  const [peopleEating, setPeopleEating] = useState(2);
  const [personalServings, setPersonalServings] = useState(1);
  const [externalAiConsent, setExternalAiConsent] = useState(false);
  const [ingredientSuggestions, setIngredientSuggestions] = useState<Suggestion[]>([]);
  const [seasoningSuggestions, setSeasoningSuggestions] = useState<Suggestion[]>([]);
  const [suggestionLoading, setSuggestionLoading] = useState<"ingredients" | "seasonings" | null>(null);
  const [result, setResult] = useState<AhuvaResult | null>(null);
  const [details, setDetails] = useState("");
  const [conversation, setConversation] = useState<Turn[]>([]);
  const [followUp, setFollowUp] = useState("");
  const [clarificationAnswers, setClarificationAnswers] = useState<Record<number, ClarificationAnswer>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const totalPortions = Math.max(1, peopleEating - 1 + personalServings);

  function addItem(kind: "ingredient" | "seasoning", value: string) {
    const item = cleanItem(value);
    if (!item) return;
    const currentItems = kind === "ingredient" ? ingredients : seasonings;
    if (currentItems.some((entry) => entry.toLocaleLowerCase() === item.toLocaleLowerCase())) return;
    if (currentItems.length >= 30) {
      setError("You have reached the 30-entry limit for this section.");
      return;
    }
    const setter = kind === "ingredient" ? setIngredients : setSeasonings;
    setter((current) => current.length >= 30 || current.some((entry) => entry.toLocaleLowerCase() === item.toLocaleLowerCase()) ? current : [...current, item]);
    setError("");
    if (kind === "ingredient") setIngredientDraft("");
    else setSeasoningDraft("");
  }

  function removeItem(kind: "ingredient" | "seasoning", index: number) {
    const setter = kind === "ingredient" ? setIngredients : setSeasonings;
    setter((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function getSessionToken() {
    try {
      const response = await supabase.auth.getSession();
      return response.data.session?.access_token ?? null;
    } catch {
      return null;
    }
  }

  async function requestSuggestions(kind: "ingredients" | "seasonings") {
    if (!externalAiConsent || !meal.trim() || suggestionLoading) return;
    setSuggestionLoading(kind);
    setError("");
    try {
      const token = await getSessionToken();
      if (!token) {
        setError("Please sign in again before asking Ahuva. Your meal is still here.");
        return;
      }
      const requestDetails = [
        "Meal the user wants to make: " + meal.trim(),
        "Confirmed ingredients: " + (ingredients.join("; ") || "None added yet"),
        "Confirmed seasonings: " + (seasonings.join("; ") || "None added yet"),
        "Suggest optional " + kind + " only. Do not repeat confirmed items.",
      ].join("\n");
      const response = await fetch("/api/kitchen", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({
          intent: "ingredients",
          mode: "your-way",
          details: requestDetails,
          servings: String(totalPortions),
          conversation: [{ role: "user", content: requestDetails }],
          externalAiConsent: true,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !Array.isArray(data?.suggestions)) {
        setError(response.status === 503
          ? "Ahuva's external-AI service is not enabled for real meal details yet. You can continue adding items manually."
          : data?.error ?? "Ahuva couldn't prepare suggestions. Please try again.");
        return;
      }
      const suggestions = data.suggestions as Suggestion[];
      if (kind === "ingredients") setIngredientSuggestions(suggestions.filter((item) => item.kind === "ingredient"));
      else setSeasoningSuggestions(suggestions.filter((item) => item.kind === "seasoning"));
    } catch {
      setError("Ahuva couldn't reach the suggestions service. Your entries are still here.");
    } finally {
      setSuggestionLoading(null);
    }
  }

  async function requestAhuva(turns: Turn[], requestDetails: string, synthetic = false) {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const token = await getSessionToken();
      if (!token) {
        setError("Please sign in again before asking Ahuva. Your meal is still here.");
        return;
      }
      const response = await fetch("/api/kitchen", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({
          intent: "meal",
          mode: "your-way",
          details: requestDetails,
          servings: String(synthetic ? 1 : totalPortions),
          conversation: turns,
          externalAiConsent: true,
          ...(synthetic ? { syntheticTest: true } : {}),
        }),
      });
      const data = await response.json().catch(() => null);
      if (data && typeof data === "object" && typeof data.assistantMessage === "string") {
        setDetails(requestDetails);
        setConversation(turns);
        setResult(data as AhuvaResult);
        return;
      }
      if (response.status === 401) setError("Your session has expired. Sign in again. Your meal is still here.");
      else if (response.status === 429) setError("Ahuva is busy right now. Wait a moment and try again.");
      else if (response.status === 503) setError("Ahuva's real-meal AI service is not enabled yet. You can still keep editing your meal.");
      else setError(data?.error ?? "Ahuva couldn't complete that request. Your meal is still here.");
    } catch {
      setError("Ahuva couldn't be reached. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function cook() {
    if (!meal.trim() || !externalAiConsent || loading) return;
    const brief = buildAhuvaMealBrief({ meal: meal.trim(), ingredients, seasonings, peopleEating, personalServings, availableEquipment, requestedHelp });
    await requestAhuva([{ role: "user", content: brief }], brief);
  }

  async function runSyntheticDemo() {
    if (!externalAiConsent || loading) return;
    const fixture = SYNTHETIC_TEST_FIXTURES[0];
    setMeal(fixture.meal);
    setIngredients(fixture.ingredients);
    setSeasonings(fixture.seasonings);
    setPeopleEating(fixture.peopleEating);
    setPersonalServings(fixture.personalServings);
    await requestAhuva([{ role: "user", content: fixture.details }], fixture.details, true);
  }

  async function submitClarificationBatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const questions = result?.questions ?? [];
    if (!questions.length || !details || !result || loading) return;
    const unanswered = questions.some((_, index) => {
      const answer = clarificationAnswers[index];
      return !answer?.unknown && !answer?.value.trim();
    });
    if (unanswered) return;

    const answers = questions.map((question, index) => {
      const answer = clarificationAnswers[index];
      return `${index + 1}. ${question}\nAnswer: ${answer.unknown ? "I don't know" : answer.value.trim()}`;
    }).join("\n\n");
    const turns = [
      ...conversation,
      { role: "assistant" as const, content: result.assistantMessage + "\n" + questions.map((question, index) => `${index + 1}. ${question}`).join("\n") },
      { role: "user" as const, content: "My answers to the complete clarification batch:\n" + answers + "\n\nPlease complete the meal review now. Do not ask another clarification round." },
    ];
    await requestAhuva(turns, details, details === SYNTHETIC_TEST_FIXTURES[0].details);
    setClarificationAnswers({});
  }

  async function submitFollowUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!followUp.trim() || !details || !result || loading) return;
    const turns = [
      ...conversation,
      { role: "assistant" as const, content: result.assistantMessage },
      { role: "user" as const, content: followUp.trim() },
    ];
    await requestAhuva(turns, details, details === SYNTHETIC_TEST_FIXTURES[0].details);
    setFollowUp("");
  }

  function startAgain() {
    setResult(null);
    setIntentSelected(false);
    setDetails("");
    setConversation([]);
    setClarificationAnswers({});
    setFollowUp("");
    setError("");
  }

  return (
    <main className="min-h-screen bg-[#F7F6F0] pb-28 text-[#20392F]">
      <header className="sticky top-0 z-20 border-b border-[#20392F]/10 bg-[#F7F6F0]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#183D30] font-serif text-xl text-white">a</div>
            <div><p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#7C897D]">Sanctos · Kitchen</p><h1 className="font-serif text-[22px] leading-none tracking-tight">Ahuva</h1></div>
          </div>
          <div className="hidden rounded-full border border-[#DCE4DA] bg-white/70 px-3 py-2 text-xs text-[#68796E] sm:block">Your cooking studio</div>
          <button type="button" onClick={startAgain} className="text-xs font-semibold text-[#627568] transition hover:text-[#183D30]">New meal ↗</button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 pt-7 sm:pt-10 lg:px-8">
        {!result && !intentSelected ? (
          <section className="mx-auto max-w-3xl rounded-[28px] border border-[#DDE5D9] bg-white p-6 shadow-[0_14px_40px_rgba(24,61,48,0.055)] sm:p-9">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#718477]">Ahuva · Your kitchen companion</p>
            <h2 className="mt-3 font-serif text-[2.5rem] leading-[1.05] tracking-tight text-[#183D30] sm:text-5xl">What would you like Ahuva to help you with today?</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#68796E] sm:text-base">Choose what you need. Ahuva will shape the meal experience around your intention.</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {([
                ["make-healthier", "Make my meal healthier", "Keep the meal I want and find practical ways to make it more heart-friendly."],
                ["cook", "Help me cook a meal", "Work with the ingredients and equipment I have to prepare the meal."],
                ["review", "Review a meal", "Understand a meal I am planning or have already eaten."],
              ] as const).map(([value, label, description]) => (
                <button key={value} type="button" aria-pressed={requestedHelp === value} onClick={() => setRequestedHelp(value)} className={"rounded-2xl border p-4 text-left transition " + (requestedHelp === value ? "border-[#789780] bg-[#EAF1E8] ring-2 ring-[#789780]/15" : "border-[#DCE4DA] bg-[#FBFCF9] hover:border-[#A8BBA8]")}>
                  <span className="block text-sm font-semibold text-[#183D30]">{label}</span>
                  <span className="mt-2 block text-xs leading-5 text-[#718076]">{description}</span>
                </button>
              ))}
            </div>
            <div className="mt-7 flex justify-end">
              <button type="button" onClick={() => setIntentSelected(true)} className="min-h-12 rounded-2xl bg-[#183D30] px-7 py-3 text-sm font-semibold text-white">Continue →</button>
            </div>
          </section>
        ) : !result ? (
          <>
            <div className="mb-7 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#718477]">Your kitchen, your rhythm</p>
                <h2 className="mt-2 font-serif text-[2.5rem] leading-[1.02] tracking-tight text-[#183D30] sm:text-5xl">What are we making?</h2>
              </div>
              <button type="button" onClick={() => setIntentSelected(false)} className="shrink-0 rounded-full border border-[#DCE4DA] bg-white px-3 py-2 text-xs font-semibold text-[#536A59]">Change goal</button>
            </div>
            <textarea value={meal} onChange={(event) => setMeal(event.target.value)} maxLength={2000} rows={3} placeholder="Tell Ahuva what you want to make. Use your own words—describe the dish, ingredients, quantities, or anything else that matters…" className="mt-4 w-full resize-y rounded-2xl border border-[#DDE4DA] bg-white/70 px-4 py-4 text-base leading-7 text-[#20392F] outline-none placeholder:text-[#AEB8AC] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" aria-label="Describe the meal you want to make" />
            {/* Intention is selected before the meal workflow and remains attached to this request. */}
            <div className="hidden">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#718477]">Your kitchen, your rhythm</p>
              <h2 className="mt-2 font-serif text-[2.5rem] leading-[1.02] tracking-tight text-[#183D30] sm:text-5xl">What are we making?</h2>
              <textarea value={meal} onChange={(event) => setMeal(event.target.value)} maxLength={2000} rows={3} placeholder="Tell Ahuva what you want to make. Use your own words—describe the dish, ingredients, quantities, or anything else that matters…" className="mt-4 w-full resize-y rounded-2xl border border-[#DDE4DA] bg-white/70 px-4 py-4 text-base leading-7 text-[#20392F] outline-none placeholder:text-[#AEB8AC] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" aria-label="Describe the meal you want to make" />
            </div>

            <div className="space-y-4">
              <EntrySection kind="ingredient" values={ingredients} draft={ingredientDraft} setDraft={setIngredientDraft} onAdd={(value) => addItem("ingredient", value)} onRemove={(index) => removeItem("ingredient", index)} suggestions={ingredientSuggestions} onSuggest={() => requestSuggestions("ingredients")} suggestionLoading={suggestionLoading === "ingredients"} consent={externalAiConsent} disabled={suggestionLoading !== null || !meal.trim()} />
              <EntrySection kind="seasoning" values={seasonings} draft={seasoningDraft} setDraft={setSeasoningDraft} onAdd={(value) => addItem("seasoning", value)} onRemove={(index) => removeItem("seasoning", index)} suggestions={seasoningSuggestions} onSuggest={() => requestSuggestions("seasonings")} suggestionLoading={suggestionLoading === "seasonings"} consent={externalAiConsent} disabled={suggestionLoading !== null || !meal.trim()} />
              <section className={cardClass}>
                <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#849084]">03 · Your cooking setup</p>
                <h3 className="mt-1 font-serif text-2xl text-[#183D30]">What equipment do you have?</h3>
                <p className="mt-1 text-sm leading-6 text-[#718076]">Optional. Ahuva will only treat equipment listed here as confirmed available.</p>
                <textarea value={availableEquipment} onChange={(event) => setAvailableEquipment(event.target.value)} maxLength={500} rows={2} placeholder="For example: stovetop, oven, grill, air fryer, microwave…" className={fieldClass + " mt-4"} aria-label="Cooking equipment available" />
              </section>
            </div>

            <section className={cardClass + " mt-4"}>
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#849084]">03 · Around the table</p>
              <h3 className="mt-1 font-serif text-2xl text-[#183D30]">Who is eating?</h3>
              <p className="mt-1 text-sm leading-6 text-[#718076]">Tell Ahuva how many people are eating, then how many servings you want for yourself.</p>
              <div className="mt-4 space-y-3">
                <Counter label="People eating (including you)" value={peopleEating} onChange={setPeopleEating} max={20} />
                <Counter label="Servings for you" value={personalServings} onChange={setPersonalServings} max={20} />
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#183D30] px-4 py-3 text-white">
                <span className="text-sm text-white/80">Total portions to prepare</span>
                <span className="text-xl font-semibold tabular-nums">{totalPortions}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-[#899589]">One portion is included for each other person; your servings are counted separately.</p>
            </section>

            <section className="mt-4 rounded-[24px] border border-[#DCE7D9] bg-[#F4F8F1] p-5">
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={externalAiConsent} onChange={(event) => setExternalAiConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-[#365D45]" />
                <span>
                  <span className="block text-sm font-semibold text-[#365444]">Allow Ahuva to send this meal to DeepSeek for an AI response</span>
                  <span className="mt-1 block text-xs leading-5 text-[#718076]">If you continue, the meal description, ingredients, seasonings and conversation replies you provide will be sent to DeepSeek to generate Ahuva’s response. Do not include diagnoses, allergies, medication details or other personal medical information.</span>
                </span>
              </label>
              {testMode && <p className="mt-3 text-xs leading-5 text-[#718076]">The fictional test remains available for engineering checks. It does not limit the meals you can enter here.</p>}
            </section>

            {error && <p role="alert" className="mt-4 rounded-xl border border-[#EBD9CF] bg-[#FFF7F1] px-4 py-3 text-sm leading-6 text-[#8B4229]">{error}</p>}

            <div className="mt-5 flex flex-col gap-3 rounded-[24px] bg-[#183D30] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div><p className="font-serif text-xl">Ready when you are.</p><p className="mt-1 text-xs text-white/65">Your meal. Your choices. Ahuva&apos;s guidance.</p></div>
              <button type="button" onClick={cook} disabled={!meal.trim() || !externalAiConsent || loading} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-2xl bg-[#E7EBDD] px-6 py-3 text-sm font-bold text-[#183D30] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-45">{loading ? "Ahuva is thinking…" : "Continue with Ahuva"} <span aria-hidden="true">↗</span></button>
            </div>
            {testMode && (
              <button type="button" onClick={runSyntheticDemo} disabled={!externalAiConsent || loading} className="mt-3 w-full rounded-xl border border-[#DCE4DA] bg-white px-4 py-3 text-xs font-semibold text-[#536A59] disabled:opacity-40">Run fictional AI preview test · oats and cinnamon</button>
            )}
          </>
        ) : (
          <section className="mx-auto max-w-3xl">
            <div className="mb-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#718477]">Your cooking studio · Ahuva&apos;s review</p>
              <h2 className="mt-2 font-serif text-4xl tracking-tight text-[#183D30] sm:text-5xl">{meal}</h2>
              <p className="mt-2 text-sm text-[#718076]">{totalPortions} {totalPortions === 1 ? "portion" : "portions"} · {ingredients.length} {ingredients.length === 1 ? "ingredient" : "ingredients"} · {seasonings.length} {seasonings.length === 1 ? "seasoning" : "seasonings"}</p>
            </div>
            <section className={cardClass}>
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#849084]">Ahuva&apos;s understanding</p>
              <h3 className="mt-2 font-serif text-2xl text-[#183D30]">Your meal, made better.</h3>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#405C4D]">{result.assistantMessage}</p>
              {result.interpretation && <div className="mt-4 rounded-2xl bg-[#F6F8F3] p-4"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#849084]">The meal we understand</p><p className="mt-2 text-sm leading-6 text-[#365444]">{result.interpretation}</p></div>}
            </section>
            {result.questions?.length ? (
              <section className="mt-4 rounded-[26px] border border-[#DCE7D9] bg-[#F4F8F1] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#718477]">One review · all the details that matter</p>
                <h3 className="mt-2 font-serif text-xl text-[#183D30]">A few things will help me get this right.</h3>
                <p className="mt-2 text-sm leading-6 text-[#718076]">Answer what you can. If you are unsure, choose “I don&apos;t know”. You can submit everything together.</p>
                <form onSubmit={submitClarificationBatch} className="mt-4 space-y-4">
                  {result.questions.map((question, index) => {
                    const answer = clarificationAnswers[index] ?? { value: "", unknown: false };
                    return (
                      <div key={index} className="rounded-2xl border border-[#E0E8DC] bg-white p-4">
                        <label htmlFor={`ahuva-clarification-${index}`} className="block text-sm font-semibold leading-6 text-[#365444]">{question}</label>
                        <input
                          id={`ahuva-clarification-${index}`}
                          value={answer.value}
                          onChange={(event) => setClarificationAnswers((current) => ({ ...current, [index]: { value: event.target.value, unknown: false } }))}
                          disabled={answer.unknown}
                          maxLength={500}
                          placeholder="Your answer…"
                          className={fieldClass + " mt-3"}
                        />
                        <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-[#718076]">
                          <input
                            type="checkbox"
                            checked={answer.unknown}
                            onChange={(event) => setClarificationAnswers((current) => ({ ...current, [index]: { value: "", unknown: event.target.checked } }))}
                            className="h-4 w-4 accent-[#365D45]"
                          />
                          I don&apos;t know
                        </label>
                      </div>
                    );
                  })}
                  <button
                    type="submit"
                    disabled={loading || result.questions.some((_, index) => {
                      const answer = clarificationAnswers[index];
                      return !answer?.unknown && !answer?.value.trim();
                    })}
                    className="w-full rounded-2xl bg-[#183D30] px-6 py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {loading ? "Ahuva is reviewing…" : "Submit all answers →"}
                  </button>
                </form>
              </section>
            ) : null}
            {result.status === "ready" && <p className="mb-4 rounded-2xl border border-[#DCE7D9] bg-[#F4F8F1] px-4 py-3 text-sm font-medium text-[#365444]">Ahuva&apos;s review is complete. Your meal is ready for your next cooking decision.</p>}
            {result.recommendations?.length ? <section className={cardClass + " mt-4"}><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#849084]">Your cooking directive</p><div className="mt-3 space-y-3">{result.recommendations.map((item, index) => <article key={index} className="rounded-2xl bg-[#F7F8F4] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-[#365444]">{item.title}</p><span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#718076]">{item.kind === "cooking_process" ? "Cooking process" : item.kind === "serving" ? "Serving" : "Ingredient"}</span></div>
              <p className="mt-2 text-sm leading-6 text-[#405C4D]">{item.detail}</p>
              {item.resourceStatus && <p className="mt-2 text-[11px] font-semibold text-[#657C69]">{item.resourceStatus === "confirmed" ? "Uses resources you confirmed" : item.resourceStatus === "optional" ? "Optional idea" : "Conditional · only if available"}</p>}
              {item.resources?.length ? <p className="mt-1 text-xs leading-5 text-[#718076]">Resources: {item.resources.join(", ")}</p> : null}
              {item.quantity ? <p className="mt-2 text-xs leading-5 text-[#536A59]"><strong>Amount:</strong> {item.quantity}</p> : null}
              {item.timing ? <p className="mt-1 text-xs leading-5 text-[#536A59]"><strong>When:</strong> {item.timing}</p> : null}
              {item.fallback ? <p className="mt-3 rounded-xl bg-white p-3 text-xs leading-5 text-[#536A59]"><strong>If unavailable:</strong> {item.fallback}</p> : null}
              {item.reason ? <p className="mt-2 text-xs leading-5 text-[#718076]"><strong>Why:</strong> {item.reason}</p> : null}
            </article>)}</div></section> : null}
            {result.safetyNotes?.length ? <section className="mt-4 rounded-2xl border border-[#E8E1D5] bg-[#FBF8F1] p-4 text-xs leading-6 text-[#6F604B]">{result.safetyNotes.map((note, index) => <p key={index}>{note}</p>)}</section> : null}
            {result.status !== "unavailable" && !result.questions?.length && result.status !== "ready" && <form onSubmit={submitFollowUp} className={cardClass + " mt-4"}><label htmlFor="studio-followup" className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#849084]">Continue the conversation</label><div className="mt-3 flex flex-col gap-2 sm:flex-row"><input id="studio-followup" value={followUp} onChange={(event) => setFollowUp(event.target.value)} maxLength={1200} placeholder="Tell Ahuva…" className={fieldClass + " min-w-0 flex-1"} /><button type="submit" disabled={!followUp.trim() || loading} className="rounded-2xl bg-[#183D30] px-6 py-3 text-xs font-semibold text-white disabled:opacity-40">{loading ? "Working…" : "Send →"}</button></div></form>}
            {error && <p role="alert" className="mt-4 rounded-xl border border-[#EBD9CF] bg-[#FFF7F1] px-4 py-3 text-sm leading-6 text-[#8B4229]">{error}</p>}
            <button type="button" onClick={startAgain} className="mt-5 rounded-full border border-[#DCE4DA] bg-white px-4 py-2.5 text-xs font-semibold text-[#536A59]">← Back to my meal</button>
          </section>
        )}
      </div>
    </main>
  );
}
