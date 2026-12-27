"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type Experience = "home" | "meal" | "menu";

const mealSections = [
  { title: "Understanding the meal", detail: "A plain-language explanation of the dish and what it commonly contains." },
  { title: "Ingredients and preparation", detail: "Typical ingredients and cooking methods, clearly separated from what is known about a particular restaurant's version." },
  { title: "What to expect", detail: "Meal-specific considerations such as salty ingredients, added fats, sauces and cooking methods—without invented nutrient figures." },
  { title: "Questions to ask", detail: "A short list of useful questions you can ask the restaurant before ordering." },
  { title: "Making an informed choice", detail: "Practical, conditional suggestions that preserve the meal you actually want." },
];

export default function AhuvaEatingOut() {
  const [experience, setExperience] = useState<Experience>("home");
  const [meal, setMeal] = useState("");
  const [menu, setMenu] = useState("");
  const [craving, setCraving] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function openExperience(next: Experience) {
    setExperience(next);
    setSubmitted(false);
  }

  function submitMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (meal.trim()) setSubmitted(true);
  }

  function submitMenu(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if ((menu.trim() || photoName) && craving.trim()) setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 pb-28 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Ahuva · My Sanctos</p>
          <h1 className="mt-1 font-serif text-3xl">Eating Out</h1>
        </div>
        <Link href="/ahuva" className="rounded-full border border-[#183D30]/10 bg-white/70 px-4 py-2 text-xs font-semibold text-[#315B49]">All experiences</Link>
      </header>

      <div className="mx-auto max-w-4xl pt-9 sm:pt-14">
        {experience === "home" && (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">When someone else prepares the food</p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">Enjoy what you want. Understand your choices.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#68796E] sm:text-base">Ahuva helps you understand a meal you are craving or choose from a menu. The goal is not to replace your choice, but to help you make it with better information.</p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <button type="button" onClick={() => openExperience("meal")} className="group rounded-[1.6rem] border border-[#183D30]/10 bg-white p-6 text-left shadow-[0_12px_36px_rgba(24,61,48,0.04)] transition hover:-translate-y-0.5 hover:border-[#789780]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F927B]">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EFE5] font-serif text-2xl text-[#315B49]">♡</span>
                <h3 className="mt-6 font-serif text-2xl">I want to eat this</h3>
                <p className="mt-2 text-sm leading-6 text-[#718477]">Tell Ahuva the meal you have in mind. Understand what is usually in it and what may be worth asking before you order.</p>
                <span className="mt-5 inline-flex text-sm font-semibold text-[#315B49]">Explore this meal <span className="ml-2">→</span></span>
              </button>

              <button type="button" onClick={() => openExperience("menu")} className="group rounded-[1.6rem] border border-[#183D30]/10 bg-white p-6 text-left shadow-[0_12px_36px_rgba(24,61,48,0.04)] transition hover:-translate-y-0.5 hover:border-[#789780]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F927B]">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E9EAF2] font-serif text-2xl text-[#49536C]">≡</span>
                <h3 className="mt-6 font-serif text-2xl">Help me choose from a menu</h3>
                <p className="mt-2 text-sm leading-6 text-[#718477]">Share a menu and tell Ahuva what you are craving. Compare relevant options without losing sight of what you actually want.</p>
                <span className="mt-5 inline-flex text-sm font-semibold text-[#315B49]">Explore a menu <span className="ml-2">→</span></span>
              </button>
            </div>

            <p className="mt-7 max-w-2xl text-xs leading-6 text-[#87958A]">Ahuva does not rank foods as simply good or bad. Restaurant recipes and preparation methods can vary, so unknown details stay clearly identified as unknown.</p>
          </>
        )}

        {experience === "meal" && (
          <>
            <button type="button" onClick={() => openExperience("home")} className="text-xs font-semibold text-[#718477] underline underline-offset-4">← Eating Out</button>
            <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">I want to eat this</p>
            <h2 className="mt-2 font-serif text-4xl leading-tight">What are you craving?</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#718477]">Name the meal or describe it in your own words. You do not need to know its ingredients or how the restaurant prepares it.</p>

            <form onSubmit={submitMeal} className="mt-6 rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.04)] sm:p-7">
              <label htmlFor="ahuva-meal-craving" className="text-sm font-semibold text-[#315B49]">The meal I have in mind</label>
              <textarea id="ahuva-meal-craving" required rows={4} value={meal} onChange={(event) => { setMeal(event.target.value); setSubmitted(false); }} placeholder="e.g. Grilled chicken with jollof rice and fried plantain..." className="mt-3 w-full rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm leading-6 outline-none focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
              <button type="submit" className="mt-4 w-full rounded-full bg-[#183D30] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315B49]">Review this meal <span aria-hidden="true">→</span></button>
            </form>

            {submitted && (
              <section className="mt-5 rounded-[1.6rem] border border-[#DCE4DA] bg-white p-5 sm:p-7" aria-live="polite">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Your meal</p>
                <h3 className="mt-2 font-serif text-2xl">{meal}</h3>
                <div className="mt-4 rounded-xl bg-[#FFF6E9] p-4 text-xs leading-6 text-[#805C38]"><strong>Preview limitation:</strong> The meal-review interface is built, but its analysis service is not connected yet. This entry has not been sent to an external AI service and no restaurant-specific assessment has been generated.</div>
                <h4 className="mt-6 text-sm font-semibold text-[#315B49]">What Ahuva’s review will cover</h4>
                <div className="mt-3 space-y-3">{mealSections.map((section, index) => <div key={section.title} className="rounded-xl bg-[#F7F9F5] p-4"><p className="text-xs font-semibold text-[#315B49]">{index + 1}. {section.title}</p><p className="mt-1 text-xs leading-5 text-[#718477]">{section.detail}</p></div>)}</div>
                <button type="button" onClick={() => setSubmitted(false)} className="mt-5 text-xs font-semibold text-[#315B49] underline underline-offset-4">Edit meal</button>
              </section>
            )}
          </>
        )}

        {experience === "menu" && (
          <>
            <button type="button" onClick={() => openExperience("home")} className="text-xs font-semibold text-[#718477] underline underline-offset-4">← Eating Out</button>
            <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">Help me choose from a menu</p>
            <h2 className="mt-2 font-serif text-4xl leading-tight">Let’s look at the options.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#718477]">Share the menu first. Then tell Ahuva what you feel like eating so the comparison starts with your craving.</p>

            <form onSubmit={submitMenu} className="mt-6 space-y-4 rounded-[1.6rem] border border-[#183D30]/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,61,48,0.04)] sm:p-7">
              <div>
                <label htmlFor="ahuva-menu-photo" className="text-sm font-semibold text-[#315B49]">Menu photo (optional)</label>
                <label htmlFor="ahuva-menu-photo" className="mt-2 flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-[#AABBAA] bg-[#FBFCF9] px-4 py-6 text-center focus-within:ring-2 focus-within:ring-[#789780]">
                  <span className="text-2xl text-[#789080]">＋</span>
                  <span className="mt-2 text-xs font-semibold text-[#315B49]">Choose a menu photo</span>
                  <span className="mt-1 text-[11px] text-[#87958A]">Select an image from your device</span>
                  <input id="ahuva-menu-photo" type="file" accept="image/*" className="sr-only" onChange={(event) => { setPhotoName(event.target.files?.[0]?.name ?? ""); setSubmitted(false); }} />
                </label>
                {photoName && <p className="mt-2 text-xs text-[#718477]">Selected: {photoName}</p>}
              </div>

              <div>
                <label htmlFor="ahuva-menu-text" className="text-sm font-semibold text-[#315B49]">Or paste/type the menu</label>
                <textarea id="ahuva-menu-text" rows={5} value={menu} onChange={(event) => { setMenu(event.target.value); setSubmitted(false); }} placeholder={"Jollof rice and grilled chicken\nGrilled fish with vegetables\nBeef shawarma"} className="mt-2 w-full rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm leading-6 outline-none focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
              </div>

              <div>
                <label htmlFor="ahuva-craving" className="text-sm font-semibold text-[#315B49]">What are you in the mood for?</label>
                <textarea id="ahuva-craving" required rows={3} value={craving} onChange={(event) => { setCraving(event.target.value); setSubmitted(false); }} placeholder="e.g. Something filling, savoury and grilled..." className="mt-2 w-full rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-3 text-sm leading-6 outline-none focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
              </div>

              <p className="text-xs leading-5 text-[#87958A]">You can provide a photo, a written menu, or both. Ahuva will ask what you crave after the menu is supplied.</p>
              <button type="submit" disabled={!(menu.trim() || photoName) || !craving.trim()} className="w-full rounded-full bg-[#183D30] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-40">Review these options <span aria-hidden="true">→</span></button>
            </form>

            {submitted && (
              <section className="mt-5 rounded-[1.6rem] border border-[#DCE4DA] bg-white p-5 sm:p-7" aria-live="polite">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Your menu and craving</p>
                <p className="mt-2 text-sm font-semibold text-[#315B49]">What you’re looking for</p>
                <p className="mt-1 text-sm leading-6 text-[#718477]">{craving}</p>
                <div className="mt-4 rounded-xl bg-[#FFF6E9] p-4 text-xs leading-6 text-[#805C38]"><strong>Preview limitation:</strong> Menu reading and option comparison are not connected yet. The menu and craving remain in this screen; no image or text has been sent to an external service.</div>
                <h4 className="mt-6 text-sm font-semibold text-[#315B49]">What Ahuva’s shortlist will show</h4>
                <div className="mt-3 space-y-3">
                  <div className="rounded-xl bg-[#F7F9F5] p-4"><p className="text-xs font-semibold text-[#315B49]">Closest match to your craving</p><p className="mt-1 text-xs leading-5 text-[#718477]">The exact dish you want, if it appears on the menu, will be considered first.</p></div>
                  <div className="rounded-xl bg-[#F7F9F5] p-4"><p className="text-xs font-semibold text-[#315B49]">Relevant alternatives</p><p className="mt-1 text-xs leading-5 text-[#718477]">Only options that genuinely fit what you asked for, with the reason each one stands out.</p></div>
                  <div className="rounded-xl bg-[#F7F9F5] p-4"><p className="text-xs font-semibold text-[#315B49]">Trade-offs and ordering tips</p><p className="mt-1 text-xs leading-5 text-[#718477]">What may be worth checking, what remains unknown and practical ways to customise your order.</p></div>
                </div>
                <button type="button" onClick={() => setSubmitted(false)} className="mt-5 text-xs font-semibold text-[#315B49] underline underline-offset-4">Edit menu and craving</button>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
