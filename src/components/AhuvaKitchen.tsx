"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";

type Preparation = {
  id: string;
  name: string;
  ingredients: string[];
  ingredientDraft: string;
};

function identifyPreparations(description: string): string[] {
  const commaSeparated = description
    .split(/[;,\\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  // Only split a conjunction when the second phrase clearly names a separate
  // cooking preparation. This avoids routinely splitting compound dishes
  // such as "rice and beans" or "macaroni and cheese".
  return commaSeparated.flatMap((part) => {
    const match = part.match(
      /^(.*?)(?:\\s+and\\s+)((?:(?:grilled|roasted|baked|fried|steamed|boiled|stewed|braised|poached)\\s+).+)$/i,
    );
    return match
      ? [match[1].trim(), match[2].trim()].filter(Boolean)
      : [part];
  });
}

function makePreparation(name: string, id: string): Preparation {
  return { id, name, ingredients: [], ingredientDraft: "" };
}

export default function AhuvaKitchen() {
  const [mealDescription, setMealDescription] = useState("");
  const [preparations, setPreparations] = useState<Preparation[]>([]);
  const [stage, setStage] = useState<"entry" | "review" | "ingredients">("entry");
  const [savedInSession, setSavedInSession] = useState(false);
  const idCounter = useRef(0);

  const newId = () => {
    idCounter.current += 1;
    return `preparation-${idCounter.current}`;
  };

  const canContinue = mealDescription.trim().length > 0;
  const ingredientCount = useMemo(
    () => preparations.reduce((total, preparation) => total + preparation.ingredients.length, 0),
    [preparations],
  );

  function beginMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue) return;
    const identified = identifyPreparations(mealDescription);
    setPreparations(identified.map((name) => makePreparation(name, newId())));
    setStage("review");
  }

  function updatePreparation(id: string, name: string) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === id ? { ...preparation, name } : preparation,
      ),
    );
  }

  function addPreparation() {
    setPreparations((current) => [...current, makePreparation("", newId())]);
  }

  function removePreparation(id: string) {
    setPreparations((current) => current.filter((preparation) => preparation.id !== id));
  }

  function addIngredient(preparationId: string) {
    setPreparations((current) =>
      current.map((preparation) => {
        if (preparation.id !== preparationId) return preparation;
        const ingredient = preparation.ingredientDraft.trim();
        if (!ingredient) return preparation;
        const duplicate = preparation.ingredients.some(
          (item) => item.toLocaleLowerCase() === ingredient.toLocaleLowerCase(),
        );
        return {
          ...preparation,
          ingredients: duplicate ? preparation.ingredients : [...preparation.ingredients, ingredient],
          ingredientDraft: "",
        };
      }),
    );
  }

  function removeIngredient(preparationId: string, ingredient: string) {
    setPreparations((current) =>
      current.map((preparation) =>
        preparation.id === preparationId
          ? { ...preparation, ingredients: preparation.ingredients.filter((item) => item !== ingredient) }
          : preparation,
      ),
    );
  }

  function reset() {
    setMealDescription("");
    setPreparations([]);
    setStage("entry");
    setSavedInSession(false);
    idCounter.current = 0;
  }

  const allPreparationsNamed = preparations.length > 0 &&
    preparations.every((preparation) => preparation.name.trim().length > 0);

  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 pb-20 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Sanctos · Kitchen Studio</p>
          <h1 className="mt-1 font-serif text-3xl leading-none">Ahuva</h1>
        </div>
        <span className="rounded-full border border-[#183D30]/10 bg-white/70 px-3 py-2 text-xs text-[#64796C]">Heart Health Guardian</span>
      </header>

      <div className="mx-auto max-w-3xl pt-10 sm:pt-14">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#718477]">Your meal, made better.</p>
        <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          Let’s start with what you want to prepare.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#68796E]">
          Tell Ahuva about the whole meal. If it includes several dishes, you can review each one separately. You stay in control.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Cooking duration">
          <div className="rounded-2xl border border-[#315B49] bg-[#EEF4EB] p-4">
            <p className="text-sm font-semibold">Short-term Cooking</p>
            <p className="mt-1 text-sm leading-6 text-[#68796E]">For a meal you’re preparing now or soon.</p>
            <span className="mt-3 inline-flex rounded-full bg-[#DCE9D8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#315B49]">Available now</span>
          </div>
          <div className="rounded-2xl border border-[#E1E7DE] bg-white/65 p-4">
            <p className="text-sm font-semibold text-[#64796C]">Long-term Cooking</p>
            <p className="mt-1 text-sm leading-6 text-[#87958A]">For larger batches prepared across several meals or days.</p>
            <span className="mt-3 inline-flex rounded-full bg-[#F1F0E9] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#7B857D]">Not available yet</span>
          </div>
        </div>

        {stage === "entry" && (
          <form onSubmit={beginMeal} className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7">
            <label htmlFor="ahuva-meal" className="block text-sm font-semibold">What would you like to prepare?</label>
            <p className="mt-1 text-sm leading-6 text-[#718477]">Describe the complete meal in your own words. You don’t need to list every ingredient yet.</p>
            <textarea
              id="ahuva-meal"
              autoFocus
              rows={4}
              value={mealDescription}
              onChange={(event) => setMealDescription(event.target.value)}
              placeholder="For example: Jollof rice, vegetable soup and grilled chicken."
              className="mt-4 w-full resize-y rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-4 text-[15px] leading-7 outline-none transition placeholder:text-[#9AA89D] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10"
            />
            <div className="mt-5 flex justify-end">
              <button type="submit" disabled={!canContinue} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-40">
                Review my meal <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        )}

        {stage === "review" && (
          <section className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7" aria-labelledby="preparation-review-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Step 1 · Check the meal</p>
                <h3 id="preparation-review-title" className="mt-2 font-serif text-2xl">Does this look right?</h3>
                <p className="mt-2 text-sm leading-6 text-[#718477]">These are suggested preparations based on how your description was separated. Rename, remove or add one if needed.</p>
              </div>
              <button type="button" onClick={() => setStage("entry")} className="text-sm font-semibold text-[#315B49] underline underline-offset-4">Edit meal description</button>
            </div>
            <div className="mt-5 space-y-3">
              {preparations.map((preparation, index) => (
                <div key={preparation.id} className="flex items-center gap-3 rounded-2xl border border-[#E5EAE2] bg-[#FBFCF9] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8EFE5] text-xs font-semibold text-[#315B49]">{index + 1}</span>
                  <input
                    aria-label={`Preparation ${index + 1} name`}
                    value={preparation.name}
                    onChange={(event) => updatePreparation(preparation.id, event.target.value)}
                    placeholder="Name this preparation"
                    className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm font-medium outline-none placeholder:text-[#A0AAA1]"
                  />
                  <button type="button" onClick={() => removePreparation(preparation.id)} aria-label={`Remove preparation ${index + 1}`} className="rounded-full px-2 py-1 text-lg text-[#87958A] hover:bg-[#F0F3ED] hover:text-[#8A4B3B]">×</button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addPreparation} className="mt-4 rounded-full border border-dashed border-[#AABBAA] px-4 py-2.5 text-sm font-semibold text-[#315B49] hover:bg-[#F5F8F2]">+ Add another preparation</button>
            <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-[#E8ECE5] pt-5">
              <button type="button" onClick={reset} className="text-sm font-semibold text-[#718477]">Start over</button>
              <button type="button" disabled={!allPreparationsNamed} onClick={() => setStage("ingredients")} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-40">Continue to ingredients →</button>
            </div>
          </section>
        )}

        {stage === "ingredients" && (
          <section className="mt-6 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.05)] sm:p-7" aria-labelledby="ingredients-title">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Step 2 · Ingredients and seasonings</p>
            <h3 id="ingredients-title" className="mt-2 font-serif text-2xl">What goes into each preparation?</h3>
            <p className="mt-2 text-sm leading-6 text-[#718477]">Add what you intend to use under the dish it belongs to. The same ingredient can be added separately to more than one dish. Quantities are optional.</p>
            <div className="mt-5 space-y-5">
              {preparations.map((preparation, index) => (
                <div key={preparation.id} className="rounded-2xl border border-[#E5EAE2] bg-[#FBFCF9] p-4">
                  <h4 className="font-semibold">{preparation.name}</h4>
                  <div className="mt-3 flex gap-2">
                    <input
                      aria-label={`Ingredient for ${preparation.name}`}
                      value={preparation.ingredientDraft}
                      onChange={(event) => setPreparations((current) => current.map((item) => item.id === preparation.id ? { ...item, ingredientDraft: event.target.value } : item))}
                      onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addIngredient(preparation.id); } }}
                      placeholder="Add an ingredient or seasoning"
                      className="min-w-0 flex-1 rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780]"
                    />
                    <button type="button" onClick={() => addIngredient(preparation.id)} className="rounded-xl bg-[#E8EFE5] px-4 text-sm font-semibold text-[#315B49] hover:bg-[#DCE9D8]">Add</button>
                  </div>
                  {preparation.ingredients.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {preparation.ingredients.map((ingredient) => (
                        <li key={ingredient} className="inline-flex items-center gap-2 rounded-full bg-[#E8EFE5] px-3 py-1.5 text-xs text-[#315B49]">
                          {ingredient}
                          <button type="button" onClick={() => removeIngredient(preparation.id, ingredient)} aria-label={`Remove ${ingredient} from ${preparation.name}`} className="font-bold">×</button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-[#87958A]">No ingredients added yet.</p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8ECE5] pt-5">
              <button type="button" onClick={() => setStage("review")} className="text-sm font-semibold text-[#315B49]">← Back to preparations</button>
              <button type="button" onClick={() => setSavedInSession(true)} className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49]">Review what I entered</button>
            </div>
            {savedInSession && (
              <div className="mt-5 rounded-2xl border border-[#DCE4DA] bg-[#F5F8F2] p-4" aria-live="polite">
                <p className="text-sm font-semibold">Your meal details are ready for the next step.</p>
                <p className="mt-1 text-sm leading-6 text-[#68796E]">{preparations.length} preparations and {ingredientCount} ingredients have been entered in this session. These are intended ingredients, not confirmation that they were used.</p>
                <p className="mt-2 text-xs leading-5 text-[#87958A]">Nutrition assessment and heart-health guidance are not connected in this first slice. No nutrient estimates have been generated.</p>
              </div>
            )}
          </section>
        )}

        <p className="mt-8 border-l-2 border-[#C8D3C7] pl-4 text-xs leading-6 text-[#87958A]">
          You decide what to cook. Ahuva helps you understand the heart-health choices around it.
        </p>
      </div>
    </main>
  );
}
