"use client";

import { useEffect, useState, type FormEvent } from "react";
import AhuvaMealIntelligenceStudio from "@/components/AhuvaMealIntelligenceStudio";
import { supabase } from "@/supabase";

const GOALS = [
  "Understand what goes into my meals",
  "Make meals more balanced",
  "Include more fibre and plant foods",
  "Be more mindful of salt and sodium",
  "Make heart-conscious choices without giving up favourite meals",
  "Build consistency with everyday meals",
  "Keep meals satisfying and enjoyable",
];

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
        if (data?.name?.trim() && Array.isArray(data.goals) && data.goals.length) {
          setProfile({ name: data.name, goals: data.goals });
        } else {
          setName(data?.name ?? "");
          setGoals(Array.isArray(data?.goals) ? data.goals : []);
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
        <p className="mt-3 text-sm leading-6 text-[#718176]">{editing ? "Update your name or goals whenever they change." : "A few details help Ahuva understand what matters to you and make its meal guidance more relevant. You can change these choices later."}</p>
        <form onSubmit={saveProfile} className="mt-8 space-y-7">
          <div>
            <label htmlFor="ahuva-name" className="block text-sm font-semibold text-[#315B49]">What should Ahuva call you?</label>
            <input id="ahuva-name" autoComplete="given-name" maxLength={80} required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="mt-2 w-full rounded-xl border border-[#DCE5DA] bg-[#FBFCF9] px-4 py-3 text-base outline-none focus:border-[#6F957B]" />
          </div>
          <fieldset>
            <legend className="text-sm font-semibold text-[#315B49]">What would you like your meals to help you with?</legend>
            <p className="mt-1 text-xs leading-5 text-[#718176]">Choose all that feel relevant. These are goals, not rules.</p>
            <div className="mt-4 space-y-2">
              {GOALS.map((goal) => <label key={goal} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-3 text-sm leading-5 transition-colors ${goals.includes(goal) ? "border-[#789A7C] bg-[#F2F7EF] text-[#315B49]" : "border-[#E6EBE4] text-[#52665A]"}`}>
                <input type="checkbox" checked={goals.includes(goal)} onChange={(event) => setGoals((current) => event.target.checked ? [...current, goal] : current.filter((item) => item !== goal))} className="mt-0.5 h-4 w-4 accent-[#315B49]" />
                <span>{goal}</span>
              </label>)}
            </div>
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
