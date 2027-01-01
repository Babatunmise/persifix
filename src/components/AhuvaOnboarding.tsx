"use client";

import { useEffect, useState, type FormEvent } from "react";
import AhuvaMealIntelligenceStudio from "@/components/AhuvaMealIntelligenceStudio";
import { supabase } from "@/supabase";

const GOALS = [
  {
    value: "weight_management",
    label: "Manage my weight",
    description: "Work towards a healthier weight, including gradual weight loss where appropriate.",
  },
  {
    value: "blood_pressure",
    label: "Lower or maintain healthy blood pressure",
    description: "Make everyday food choices that support healthier blood pressure.",
  },
  {
    value: "cardiovascular_health",
    label: "Manage a cardiovascular condition or reduce my risk",
    description: "Support your heart and blood vessels, whether you are managing an existing condition or thinking about future risk.",
  },
] as const;

const CARDIOVASCULAR_CONDITIONS = [
  { value: "hypertension", label: "High blood pressure (hypertension)" },
  { value: "coronary_artery_disease", label: "Coronary artery disease or angina" },
  { value: "previous_heart_attack", label: "Previous heart attack" },
  { value: "heart_failure", label: "Heart failure" },
  { value: "atrial_fibrillation", label: "Atrial fibrillation" },
  { value: "other_arrhythmia", label: "Another heart rhythm disorder" },
  { value: "stroke_tia", label: "Previous stroke or transient ischaemic attack (TIA)" },
  { value: "peripheral_artery_disease", label: "Peripheral artery disease" },
  { value: "heart_valve_disease", label: "Heart valve disease" },
  { value: "cardiomyopathy", label: "Cardiomyopathy" },
  { value: "congenital_heart_disease", label: "Congenital heart disease" },
  { value: "high_cholesterol", label: "High cholesterol or dyslipidaemia" },
  { value: "other_condition", label: "Another cardiovascular condition" },
  { value: "unsure_condition", label: "I'm not sure of the exact condition" },
] as const;

const CONDITION_PREFIX = "cv_condition:";

type Profile = { name: string; goals: string[] };

export default function AhuvaOnboarding() {
  const [userId, setUserId] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [deletionLoading, setDeletionLoading] = useState(false);
  const [deletionMessage, setDeletionMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function initialise() {
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        let user = sessionData.session?.user ?? null;
        if (!user) {
          const result = await supabase.auth.signInAnonymously();
          if (result.error || !result.data.user) throw result.error ?? new Error("Ahuva could not start a private session.");
          user = result.data.user;
        }
        if (!active) return;
        setUserId(user.id);
        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("name, goals")
          .eq("id", user.id)
          .maybeSingle();
        if (profileError) throw profileError;
        if (!active) return;
        const savedGoals = Array.isArray(data?.goals) ? data.goals : [];
        const hasCurrentGoals = savedGoals.length > 0 && savedGoals.every(
          (goal: string) => GOALS.some((option) => option.value === goal)
            || (typeof goal === "string" && goal.startsWith(CONDITION_PREFIX)
              && CARDIOVASCULAR_CONDITIONS.some((condition) => condition.value === goal.slice(CONDITION_PREFIX.length))),
        ) && (!savedGoals.some((goal: string) => goal.startsWith(CONDITION_PREFIX)) || savedGoals.includes("cardiovascular_health"));
        if (data?.name?.trim() && hasCurrentGoals) {
          setProfile({ name: data.name, goals: savedGoals });
        } else {
          // Existing users with the previous broad goal list are invited to
          // choose from the new cardiovascular-specific goals once.
          setName(data?.name ?? "");
          setGoals(savedGoals.filter((goal: string) => GOALS.some((option) => option.value === goal)
            || (typeof goal === "string" && goal.startsWith(CONDITION_PREFIX)
              && CARDIOVASCULAR_CONDITIONS.some((condition) => condition.value === goal.slice(CONDITION_PREFIX.length)))));
        }
      } catch {
        if (active) setError("Ahuva is temporarily unavailable. Please refresh and try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void initialise();
    return () => { active = false; };
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId || !name.trim() || !goals.length) return;
    setSaving(true);
    setError("");
    try {
      const values = { id: userId, name: name.trim().slice(0, 80), goals };
      const { error: saveError } = await supabase.from("profiles").upsert(values, { onConflict: "id" });
      if (saveError) throw saveError;
      setProfile({ name: values.name, goals });
      setEditing(false);
    } catch {
      setError("We couldn't save your preferences. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="flex min-h-screen items-center justify-center bg-[#F8F7F1] text-sm text-[#718176]">Preparing your kitchen...</main>;
  if (!profile || editing) return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 py-12 text-[#20372C]">
      <section className="mx-auto max-w-xl rounded-[28px] border border-[#E4EAE3] bg-white p-6 shadow-sm sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-[#244737]">{editing ? "Your meal preferences." : "Let’s make this yours."}</h1>
        <p className="mt-3 text-sm leading-6 text-[#718176]">{editing ? "Update your name or cardiovascular health goals whenever they change." : "Ahuva is built around preserving cardiovascular health through everyday food choices. These goals help it make meal guidance more relevant. These choices help shape the guidance around what matters to you. You can change them later."}</p>
        <form onSubmit={saveProfile} className="mt-8 space-y-7">
          <div>
            <label htmlFor="ahuva-name" className="block text-sm font-semibold text-[#315B49]">What should Ahuva call you?</label>
            <input id="ahuva-name" autoComplete="given-name" maxLength={80} required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="mt-2 w-full rounded-xl border border-[#DCE5DA] bg-[#FBFCF9] px-4 py-3 text-base outline-none focus:border-[#6F957B]" />
          </div>
          <fieldset>
            <legend className="text-sm font-semibold text-[#315B49]">What would you like your meals to help you with?</legend>
            <p className="mt-1 text-xs leading-5 text-[#718176]">Choose all that feel relevant. These are goals, not rules.</p>
            <div className="mt-4 space-y-3">
              {GOALS.map((goal) => <label key={goal.value} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-4 transition-colors ${goals.includes(goal.value) ? "border-[#789A7C] bg-[#F2F7EF]" : "border-[#E6EBE4] bg-white"}`}>
                <input type="checkbox" checked={goals.includes(goal.value)} onChange={(event) => setGoals((current) => event.target.checked
                  ? [...current, goal.value]
                  : current.filter((item) => item !== goal.value && !(goal.value === "cardiovascular_health" && item.startsWith(CONDITION_PREFIX))))} className="mt-1 h-4 w-4 shrink-0 accent-[#315B49]" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-5 text-[#315B49]">{goal.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-[#718176]">{goal.description}</span>
                </span>
              </label>)}
            </div>
            {goals.includes("cardiovascular_health") ? (
              <div className="mt-4 rounded-2xl border border-[#DCE5DA] bg-[#FBFCF9] p-4">
                <p className="text-sm font-semibold text-[#315B49]">Are you managing an existing cardiovascular condition?</p>
                <p className="mt-1 text-xs leading-5 text-[#718176]">Select any that apply. This helps Ahuva make its food education more relevant. You can skip this if your goal is prevention or you prefer not to say.</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {CARDIOVASCULAR_CONDITIONS.map((condition) => {
                    const value = CONDITION_PREFIX + condition.value;
                    return <label key={condition.value} className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-3 text-xs leading-5 ${goals.includes(value) ? "border-[#789A7C] bg-[#F2F7EF]" : "border-[#E6EBE4] bg-white"}`}>
                      <input type="checkbox" checked={goals.includes(value)} onChange={(event) => setGoals((current) => event.target.checked ? [...current, value] : current.filter((item) => item !== value))} className="mt-0.5 h-4 w-4 shrink-0 accent-[#315B49]" />
                      <span className="text-[#52665A]">{condition.label}</span>
                    </label>;
                  })}
                </div>
              </div>
            ) : null}
          </fieldset>
          {error ? <p role="alert" className="text-sm text-[#8D4A3C]">{error}</p> : null}
          <button type="submit" disabled={saving || !name.trim() || !goals.length} className="w-full rounded-full bg-[#315B49] px-6 py-4 text-sm font-semibold text-white disabled:opacity-45">{saving ? "Saving your preferences..." : editing ? "Save changes" : "Continue to Ahuva"}</button>
          {editing ? <button type="button" onClick={() => { setName(profile?.name ?? ""); setGoals(profile?.goals ?? []); setEditing(false); setError(""); }} className="w-full rounded-full border border-[#DCE5DA] px-6 py-3 text-sm font-semibold text-[#315B49]">Cancel</button> : <p className="text-center text-xs leading-5 text-[#8B978E]">No account or signup needed. Your preferences are saved to this browser’s anonymous Ahuva profile.</p>}
          <p className="text-center text-xs"><a href="/privacy" className="font-medium text-[#52745D] underline">Privacy and data information</a></p>
        </form>
      </section>
    </main>
  );

  async function requestDeletion() {
    if (!window.confirm("Request deletion of your Ahuva profile and saved meal assessments? This submits a request for the Sanctos team to process.")) return;
    setDeletionLoading(true);
    setDeletionMessage("");
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your Ahuva session is unavailable.");
      const response = await fetch("/api/kitchen/delete-data", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ confirm: true }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The request could not be submitted.");
      setDeletionMessage(result.alreadyPending ? "A deletion request is already pending." : "Your deletion request has been submitted.");
    } catch (requestError) {
      setDeletionMessage(requestError instanceof Error ? requestError.message : "The request could not be submitted.");
    } finally {
      setDeletionLoading(false);
    }
  }

  return (
    <>
      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#718176]">Welcome back, <span className="font-semibold text-[#315B49]">{profile.name}</span>.</p>
          <button type="button" onClick={() => { setName(profile.name); setGoals(profile.goals); setEditing(true); }} className="rounded-full border border-[#DCE5DA] bg-white px-4 py-2 text-xs font-semibold text-[#315B49]">Edit preferences</button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <a href="/privacy" className="font-medium text-[#52745D] underline">Privacy and data</a>
          <button type="button" onClick={requestDeletion} disabled={deletionLoading} className="font-medium text-[#8D4A3C] underline disabled:opacity-50">{deletionLoading ? "Submitting request..." : "Request data deletion"}</button>
        </div>
        {deletionMessage ? <p role="status" className="mt-2 text-xs text-[#52665A]">{deletionMessage}</p> : null}
      </div>
      <AhuvaMealIntelligenceStudio />
    </>
  );
}
