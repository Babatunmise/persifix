"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/supabase";

type HistoryItem = {
  meal_description: string;
  assessment: unknown;
  created_at: string;
};

type Pattern = {
  id: string;
  title: string;
  description: string;
  terms: RegExp;
};

const PATTERNS: Pattern[] = [
  {
    id: "plants",
    title: "Fibre & whole plants",
    description: "Plant foods, fibre and whole-grain contributions.",
    terms: /fibre|fiber|whole grain|wholegrain|legume|beans?|lentils?|vegetables?|fruit|plant foods?/i,
  },
  {
    id: "fats",
    title: "Cooking fats",
    description: "The types of fats and oils appearing in your meals.",
    terms: /saturated fat|unsaturated fat|olive oil|palm oil|butter|margarine|cooking oil|fat profile/i,
  },
  {
    id: "sodium",
    title: "Seasoning & sodium",
    description: "Salt, stock, bouillon, sauces and other seasoning choices.",
    terms: /sodium|salt|seasoning|bouillon|stock cube|soy sauce/i,
  },
];

function collectAssessmentText(value: unknown): string[] {
  if (!value || typeof value !== "object") return [];
  const data = value as Record<string, unknown>;
  const strings: string[] = [];
  const overview = data.overview && typeof data.overview === "object"
    ? data.overview as Record<string, unknown> : {};
  const bigger = data.biggerPicture && typeof data.biggerPicture === "object"
    ? data.biggerPicture as Record<string, unknown> : {};
  if (typeof overview.understanding === "string") strings.push(overview.understanding);
  if (Array.isArray(overview.priorityConsiderations)) {
    strings.push(...overview.priorityConsiderations.filter((item): item is string => typeof item === "string"));
  }
  if (Array.isArray(overview.strengths)) {
    for (const item of overview.strengths) {
      if (!item || typeof item !== "object") continue;
      const entry = item as Record<string, unknown>;
      if (typeof entry.title === "string") strings.push(entry.title);
      if (typeof entry.explanation === "string") strings.push(entry.explanation);
    }
  }
  if (typeof bigger.summary === "string") strings.push(bigger.summary);
  if (Array.isArray(data.ingredientCards)) {
    for (const item of data.ingredientCards) {
      if (!item || typeof item !== "object") continue;
      const entry = item as Record<string, unknown>;
      if (typeof entry.name === "string") strings.push(entry.name);
      if (typeof entry.contribution === "string") strings.push(entry.contribution);
      if (typeof entry.heartRelevance === "string") strings.push(entry.heartRelevance);
    }
  }
  return strings;
}

function makePatternSummary(pattern: Pattern, history: HistoryItem[]) {
  const matches = history.flatMap((item) => {
    const excerpt = collectAssessmentText(item.assessment).find((line) => pattern.terms.test(line));
    return excerpt ? [{ meal: item.meal_description, excerpt }] : [];
  });
  return { count: matches.length, excerpt: matches[0]?.excerpt ?? "" };
}

export default function KitchenHub() {
  const [name, setName] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyAvailable, setHistoryAvailable] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadKitchen() {
      try {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData.user) throw userError ?? new Error("Session unavailable");
        const userId = userData.user.id;
        const [profileResult, historyResult] = await Promise.all([
          supabase.from("profiles").select("name").eq("id", userId).maybeSingle(),
          supabase.from("ahuva_assessments").select("meal_description, assessment, created_at")
            .eq("user_id", userId).order("created_at", { ascending: false }).limit(5),
        ]);
        if (!active) return;
        if (profileResult.data?.name) setName(profileResult.data.name);
        if (historyResult.error) {
          setHistoryAvailable(false);
        } else {
          setHistory((historyResult.data ?? []) as HistoryItem[]);
        }
      } catch {
        if (active) setHistoryAvailable(false);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadKitchen();
    return () => { active = false; };
  }, []);

  const summaries = useMemo(
    () => PATTERNS.map((pattern) => ({ ...pattern, ...makePatternSummary(pattern, history) })),
    [history],
  );
  const historyCount = history.length;

  return (
    <main className="min-h-screen bg-[#FEF9F0] pb-28 text-[#1D2D24]">
      <header className="border-b border-[#E6E2D9] bg-[#FEF9F0]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B4332] font-display text-xl text-white">S</span>
            <div><p className="font-label text-[10px] font-bold uppercase tracking-[0.2em] text-[#748E7B]">Sanctos</p><h1 className="font-display text-2xl leading-none text-[#1B4332]">Kitchen</h1></div>
          </div>
          <span className="hidden font-label text-xs text-[#748176] sm:block">Everyday cardiovascular self-care</span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <section className="max-w-3xl">
          <p className="font-label text-[10px] font-bold uppercase tracking-[0.2em] text-[#748E7B]">Your everyday kitchen companion</p>
          <h2 className="mt-4 font-display text-[42px] leading-[1.06] tracking-tight text-[#1B4332] sm:text-[58px]">{name ? "Welcome to your kitchen, " + name + "." : "Your meal, made better."}</h2>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#68796E] sm:text-[17px]">Understand the food you cook, explore what it contributes and make everyday choices with more context. Your food stays yours.</p>
        </section>

        <section aria-labelledby="overview-title" className="mt-10 rounded-[24px] border border-[#E5E1D8] bg-white p-5 shadow-[0_14px_42px_rgba(29,62,43,0.045)] sm:mt-14 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="font-label text-[10px] font-bold uppercase tracking-[0.18em] text-[#748E7B]">A look across your meals</p><h3 id="overview-title" className="mt-2 font-display text-2xl text-[#1B4332] sm:text-[30px]">Your heart-health overview</h3></div>
            {loading ? <span className="text-xs text-[#87968B]">Loading your history…</span> : historyAvailable ? <span className="rounded-full bg-[#EBF3EC] px-3 py-1.5 font-label text-[10px] font-bold text-[#315B49]">{historyCount} of 5 recent meals</span> : null}
          </div>

          {loading ? <div className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Loading meal overview"><div className="h-32 animate-pulse rounded-xl bg-[#F3F1E9]"/><div className="h-32 animate-pulse rounded-xl bg-[#F3F1E9]"/><div className="h-32 animate-pulse rounded-xl bg-[#F3F1E9]"/></div> :
            !historyAvailable ? <div className="mt-6 rounded-xl bg-[#F8F7F1] p-5 text-sm leading-6 text-[#68796E]">Your meal overview is temporarily unavailable. Your Cooking Studio is still ready to use.</div> :
            historyCount === 0 ? <div className="mt-6 rounded-xl bg-[#F8F7F1] p-5 sm:p-6"><p className="font-display text-xl text-[#1B4332]">Your first meal assessment will start your overview.</p><p className="mt-2 max-w-2xl text-sm leading-6 text-[#68796E]">As you explore meals with Ahuva, this space will surface food and nutrition themes mentioned in your five most recent assessments. It is a text-based snapshot, not a calculation of nutrient totals or a clinical trend.</p></div> :
            <><p className="mt-3 text-xs leading-5 text-[#87968B]">{historyCount < 5 ? "An early picture based on the " + historyCount + " meal " + (historyCount === 1 ? "assessment" : "assessments") + " available so far." : "Themes mentioned in your five most recent cooking assessments."}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">{summaries.map((item) => <article key={item.id} className="flex min-h-36 flex-col rounded-xl border border-[#E7E6DE] bg-[#FBFAF6] p-4"><h4 className="font-display text-xl text-[#1B4332]">{item.title}</h4>{item.count ? <><p className="mt-3 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-[#748E7B]">{item.count} of {historyCount} recent {historyCount === 1 ? "meal" : "meals"}</p><p className="mt-2 line-clamp-4 text-xs leading-5 text-[#68796E]">{item.excerpt}</p></> : <p className="mt-3 text-xs leading-5 text-[#87968B]">Not enough information from these meals yet. This area will become clearer as you explore more dishes.</p>}</article>)}</div>
            </>}
        </section>

        <section aria-labelledby="explore-title" className="mt-12 sm:mt-16">
          <div className="flex items-end justify-between gap-4"><div><p className="font-label text-[10px] font-bold uppercase tracking-[0.18em] text-[#748E7B]">Explore Kitchen</p><h3 id="explore-title" className="mt-2 font-display text-2xl text-[#1B4332] sm:text-[30px]">Where would you like to begin?</h3></div></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Link href="/kitchen/cooking" className="group flex min-h-64 flex-col rounded-[20px] border border-[#DCE5D9] bg-[#EBF3EC] p-5 transition hover:-translate-y-0.5 hover:border-[#91AA94] hover:shadow-[0_14px_32px_rgba(29,62,43,0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315B49] sm:p-6">
              <div className="flex items-center justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-white font-display text-xl text-[#315B49]">✳</span><span className="rounded-full bg-white/80 px-3 py-1.5 font-label text-[9px] font-bold uppercase tracking-[0.12em] text-[#315B49]">Available</span></div>
              <div className="mt-auto pt-8"><h4 className="font-display text-3xl text-[#1B4332]">Cooking</h4><p className="mt-2 text-sm leading-6 text-[#617569]">Understand your meal, explore its nutritional composition and discover how it relates to cardiovascular health.</p><span className="mt-5 inline-flex items-center gap-2 font-label text-xs font-bold text-[#315B49]">Open Cooking Studio <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span></span></div>
            </Link>
            <article className="flex min-h-64 flex-col rounded-[20px] border border-[#E8E2D5] bg-[#F8F2E8] p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 font-display text-xl text-[#8B7655]">↗</span><span className="rounded-full bg-white/80 px-3 py-1.5 font-label text-[9px] font-bold uppercase tracking-[0.12em] text-[#8B7655]">Coming next</span></div><div className="mt-auto pt-8"><h4 className="font-display text-3xl text-[#5D4B34]">Eating out</h4><p className="mt-2 text-sm leading-6 text-[#85745C]">Make sense of menus and explore satisfying choices when you're away from home.</p></div></article>
            <article className="flex min-h-64 flex-col rounded-[20px] border border-[#E2E4E9] bg-[#F0F1F4] p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/80 font-display text-xl text-[#6D7487]">◇</span><span className="rounded-full bg-white/80 px-3 py-1.5 font-label text-[9px] font-bold uppercase tracking-[0.12em] text-[#6D7487]">Coming next</span></div><div className="mt-auto pt-8"><h4 className="font-display text-3xl text-[#424A5D]">Snacking</h4><p className="mt-2 text-sm leading-6 text-[#737B8D]">Explore everyday snack choices and the small decisions between meals.</p></div></article>
          </div>
        </section>

        <footer className="mt-12 border-t border-[#E6E2D9] pt-5 text-xs leading-5 text-[#87968B]">Ahuva is an educational self-care companion. Your anonymous browser profile is saved on this device; it does not automatically transfer to another browser or device. <Link href="/privacy" className="font-semibold text-[#52745D] underline">Privacy details</Link>.</footer>
      </div>
    </main>
  );
}
