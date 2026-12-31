"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase";
import BottomNav from "@/components/BottomNav";

type SavedAssessment = {
  id: string;
  meal_description: string;
  assessment: {
    overview?: {
      understanding?: string;
      verdict?: string;
      strengths?: Array<{ title: string; explanation: string }>;
      priorityConsiderations?: string[];
    };
    biggerPicture?: { summary?: string; confidenceNote?: string };
    opportunities?: Array<{ title: string }>;
  };
  created_at: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [assessments, setAssessments] = useState<SavedAssessment[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user || user.is_anonymous) {
        router.replace("/kitchen/cooking");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("id, name")
        .eq("id", user.id)
        .maybeSingle();
      if (!profile) {
        router.replace("/onboarding");
        return;
      }

      const { data, error: historyError } = await supabase
        .from("ahuva_assessments")
        .select("id, meal_description, assessment, created_at")
        .order("created_at", { ascending: false });

      if (!active) return;
      setName(profile.name || "");
      if (historyError) setError("Your meal history could not be loaded. Please refresh.");
      else setAssessments((data ?? []) as SavedAssessment[]);
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, [router]);

  if (loading) return <main className="min-h-screen bg-[#F7F8F4]" />;

  return (
    <main className="mx-auto min-h-screen max-w-md bg-[#F7F8F4] px-5 pb-28 pt-8 text-[#20372C]">
      <header className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#244737]">Home</h1>
        <p className="mt-2 text-sm text-[#718176]">{name ? `Your cooking history, ${name.split(" ")[0]}.` : "Your cooking history, all in one place."}</p>
      </header>

      <section className="rounded-[26px] bg-[#244737] p-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/65">Your meal history</p>
        <div className="mt-2 flex items-end gap-2">
          <span className="text-4xl font-semibold tabular-nums">{assessments.length}</span>
          <span className="pb-1 text-sm text-white/70">{assessments.length === 1 ? "assessment saved" : "assessments saved"}</span>
        </div>
        <p className="mt-3 text-sm leading-6 text-white/75">A record of the meals you&apos;ve explored with Ahuva.</p>
        <button onClick={() => router.push("/kitchen/cooking")} className="mt-5 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#244737]">Assess another meal</button>
      </section>

      {error ? <p role="alert" className="mt-5 rounded-xl bg-white p-4 text-sm text-red-600">{error}</p> : null}

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#244737]">Meals you&apos;ve explored</h2>
          <span className="text-xs text-[#87968B]">{assessments.length} total</span>
        </div>

        {assessments.length ? <div className="space-y-3">
          {assessments.map((item) => {
            const overview = item.assessment?.overview;
            const summary = item.assessment?.biggerPicture?.summary;
            return (
              <article key={item.id} className="rounded-2xl border border-[#E4EAE3] bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="min-w-0 text-base font-semibold text-[#315B49]">{item.meal_description}</h3>
                  <span className="shrink-0 text-[10px] text-[#87968B]">{formatDate(item.created_at)}</span>
                </div>
                {overview?.verdict ? <p className="mt-3 inline-flex rounded-full bg-[#F1F5EF] px-3 py-1 text-[11px] font-semibold text-[#52665A]">{overview.verdict}</p> : null}
                {overview?.understanding ? <p className="mt-3 text-sm leading-6 text-[#52665A]">{overview.understanding}</p> : null}
                {summary ? <p className="mt-2 text-sm leading-6 text-[#718176]">{summary}</p> : null}
                {overview?.strengths?.length ? <p className="mt-3 text-xs text-[#789080]">{overview.strengths.length} strengths identified</p> : null}
              </article>
            );
          })}
        </div> : <div className="rounded-2xl border border-dashed border-[#D5E0D3] bg-white p-6 text-center">
          <h3 className="font-semibold text-[#315B49]">Your meal history starts here.</h3>
          <p className="mt-2 text-sm leading-6 text-[#718176]">Completed cooking assessments will appear here.</p>
          <button onClick={() => router.push("/kitchen/cooking")} className="mt-4 rounded-full bg-[#315B49] px-5 py-3 text-sm font-semibold text-white">Open Kitchen Studio</button>
        </div>}
      </section>

      <BottomNav />
    </main>
  );
}
