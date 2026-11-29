"use client";

import { useState, type FormEvent } from "react";
import { calculateHouseholdPotShares, calculateKnownAddedSodium } from "@/lib/ahuva-serving-intelligence.mjs";

type Props = {
  initialPeople: string;
  mealName: string;
  ingredients: string;
};

export default function AhuvaServingReview({ initialPeople, mealName, ingredients }: Props) {
  const [people, setPeople] = useState(/^[1-8]$/.test(initialPeople) ? initialPeople : "");
  const [potQuantity, setPotQuantity] = useState("");
  const [potUnit, setPotUnit] = useState<"ladles" | "bowls" | "cups">("ladles");
  const [showSodiumDetails, setShowSodiumDetails] = useState(false);
  const [saltAmount, setSaltAmount] = useState("");
  const [noSalt, setNoSalt] = useState(false);
  const [labelSodium, setLabelSodium] = useState("");
  const [labelServings, setLabelServings] = useState("");
  const [review, setReview] = useState<ReturnType<typeof calculateKnownAddedSodium> | null>(null);
  const [potDistribution, setPotDistribution] = useState<ReturnType<typeof calculateHouseholdPotShares> | null>(null);

  const hasRice = /\b(rice|jollof|pilaf|grain|pasta)\b/i.test(mealName + " " + ingredients);
  const hasProtein = /\b(chicken|beef|fish|turkey|pork|lamb|tofu|beans|lentils|egg)\b/i.test(ingredients);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!people) return;

    setPotDistribution(calculateHouseholdPotShares({
      totalUnits: potQuantity === "" ? null : Number(potQuantity),
      unit: potUnit,
      people: Number(people),
    }));

    if (showSodiumDetails) {
      const hasLabelPair = labelSodium !== "" && labelServings !== "";
      setReview(calculateKnownAddedSodium({
        tableSaltTeaspoons: noSalt ? 0 : saltAmount === "" ? null : Number(saltAmount),
        labelSodiumMgPerServing: hasLabelPair ? Number(labelSodium) : null,
        labelServingsUsed: hasLabelPair ? Number(labelServings) : null,
        people: Number(people),
      }));
    } else {
      setReview(null);
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-[#DCE7D9] bg-[#F7FAF5] p-4 sm:p-5">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">After cooking · Optional serving check</p>
      <h4 className="mt-1 font-serif text-xl text-[#183D30]">Share the pot fairly.</h4>
      <p className="mt-2 text-sm leading-6 text-[#68796E]">A simple household measure can help divide the food evenly. No weighing scale needed.</p>

      <form onSubmit={submit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="ahuva-pot-people" className="block text-sm font-semibold text-[#29483B]">How many people are sharing?</label>
          <select id="ahuva-pot-people" value={people} onChange={(event) => { setPeople(event.target.value); setReview(null); setPotDistribution(null); }} required className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-white px-4 py-3 text-sm text-[#29483B]">
            <option value="" disabled>Choose people sharing</option>
            {Array.from({ length: 20 }, (_, index) => String(index + 1)).map((number) => <option key={number} value={number}>{number} {number === "1" ? "person" : "people"}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="ahuva-pot-quantity" className="block text-sm font-semibold text-[#29483B]">How much food is in the pot? <span className="font-normal text-[#87958A]">(optional)</span></label>
          <p className="mt-1 text-xs leading-5 text-[#718477]">Count using the same bowl or level ladle each time.</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <input id="ahuva-pot-quantity" type="number" min="0.25" max="1000" step="0.25" value={potQuantity} onChange={(event) => { setPotQuantity(event.target.value); setPotDistribution(null); }} placeholder="e.g. 8" className="min-w-0 rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm text-[#29483B]" />
            <select aria-label="Household measure" value={potUnit} onChange={(event) => { setPotUnit(event.target.value as "ladles" | "bowls" | "cups"); setPotDistribution(null); }} className="min-w-0 rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm text-[#29483B]">
              <option value="ladles">Level ladles</option>
              <option value="bowls">Your bowls</option>
              <option value="cups">Standard cups</option>
            </select>
          </div>
        </div>

        <details className="rounded-xl border border-[#E2E9DF] bg-white p-3" open={showSodiumDetails} onToggle={(event) => setShowSodiumDetails(event.currentTarget.open)}>
          <summary className="cursor-pointer text-sm font-semibold text-[#315B49]">Add known added-sodium details (optional)</summary>
          <p className="mt-2 text-xs leading-5 text-[#718477]">Only measured fine table salt and packaged-food label values can be included. Leave unknown amounts blank; this will never estimate total meal sodium.</p>
          <div className="mt-3 space-y-3">
            <div>
              <label htmlFor="ahuva-salt-amount" className="block text-xs font-semibold text-[#526D5C]">Fine table salt used in the whole pot (teaspoons)</label>
              <input id="ahuva-salt-amount" type="number" min="0" max="30" step="0.125" value={saltAmount} disabled={noSalt} onChange={(event) => { setSaltAmount(event.target.value); setReview(null); }} placeholder="Leave blank if unknown" className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-2.5 text-sm text-[#29483B] disabled:opacity-40" />
              <label className="mt-2 flex items-center gap-2 text-xs text-[#68796E]"><input type="checkbox" checked={noSalt} onChange={(event) => { setNoSalt(event.target.checked); setSaltAmount(""); setReview(null); }} /> No fine table salt was added</label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-medium text-[#68796E]">Packaged label sodium (mg/serving)<input type="number" min="0" max="100000" step="1" value={labelSodium} onChange={(event) => { setLabelSodium(event.target.value); setReview(null); }} placeholder="Optional" className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-2.5 text-sm text-[#29483B]" /></label>
              <label className="text-xs font-medium text-[#68796E]">Label servings used<input type="number" min="0" max="100" step="0.25" value={labelServings} onChange={(event) => { setLabelServings(event.target.value); setReview(null); }} placeholder="Optional" className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-2.5 text-sm text-[#29483B]" /></label>
            </div>
            {(labelSodium === "") !== (labelServings === "") && <p className="text-xs text-[#92532F]">Enter both label values to include that packaged source. Otherwise it will be left out.</p>}
          </div>
        </details>

        <button type="submit" disabled={!people} className="w-full rounded-full bg-[#183D30] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">Work out my share</button>
      </form>

      {potDistribution?.ok && (
        <div className="mt-4 rounded-xl border border-[#DCE7D9] bg-white p-4" aria-live="polite">
          <p className="text-sm font-semibold text-[#29483B]">Your serving guide</p>
          {potDistribution.status === "measured" ? (
            <p className="mt-1 text-sm leading-6 text-[#405C4D]">Your pot fills about {potDistribution.totalUnits} {potDistribution.unit}. Shared between {potDistribution.people}, that is about <strong>{potDistribution.unitsPerPerson} {potDistribution.unit} per person</strong>.</p>
          ) : (
            <p className="mt-1 text-sm leading-6 text-[#405C4D]">Divide the cooked food into {potDistribution.people} roughly equal shares. Individual appetites and needs can differ.</p>
          )}
          {(hasRice || hasProtein) && <p className="mt-3 text-xs leading-5 text-[#718477]">{hasRice ? "Use a familiar bowl or cupped hand as a rough grain reference. " : ""}{hasProtein ? "A palm is a rough visual reference for a piece of cooked protein. " : ""}These are starting points, not limits or personalised prescriptions.</p>}
        </div>
      )}

      {review?.ok && review.status === "estimate" && (
        <div className="mt-4 rounded-xl border border-[#DCE7D9] bg-white p-4" aria-live="polite">
          <p className="text-sm font-semibold text-[#29483B]">Known added sodium estimate</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-[#183D30]">{review.knownAddedSodiumMg.toLocaleString()} mg for the pot</p>
          <p className="mt-1 text-sm text-[#68796E]">About {review.knownAddedSodiumPerShareMg.toLocaleString()} mg per equal share.</p>
          <ul className="mt-3 space-y-1 text-xs leading-5 text-[#718477]">{review.sources.map((source) => <li key={source.name}>{source.name}: {source.sodiumMg.toLocaleString()} mg · {source.basis}</li>)}</ul>
          <p className="mt-3 text-xs leading-5 text-[#87958A]">This includes only the measured sources entered. It excludes natural sodium and any unmeasured salt, stock, sauces or seasonings. It is not total meal sodium or a personal blood-pressure assessment.</p>
        </div>
      )}
      {review?.ok && review.status === "insufficient_data" && <p className="mt-4 rounded-xl bg-white p-3 text-xs leading-5 text-[#718477]">There is not enough measured information for an added-sodium estimate. I will not guess the missing amount.</p>}
      {review && !review.ok && <p role="alert" className="mt-4 text-sm text-[#92532F]">Please check the quantities and try again.</p>}
    </section>
  );
}
