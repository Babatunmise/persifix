"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase";
import BottomNav from "@/components/BottomNav";

type Profile = {
  name: string | null;
  gender: string | null;
  date_of_birth: string | null;
  height: number | null;
  height_unit: string | null;
  weight: number | null;
  weight_unit: string | null;
  goals: string[] | null;
};

const GOAL_LABELS: Record<string, string> = {
  lose_weight: "Weight management",
  lower_bp: "Lower blood pressure",
  reduce_stress: "Reduce stress",
  healthy_habits: "Build healthy habits",
  sleep_better: "Sleep better",
};

function display(value: string | null | undefined) {
  return value ? value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase()) : "Not provided";
}

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user || user.is_anonymous) {
        router.replace("/kitchen/cooking");
        return;
      }
      const { data, error } = await supabase
        .from("profiles")
        .select("name, gender, date_of_birth, height, height_unit, weight, weight_unit, goals")
        .eq("id", user.id)
        .maybeSingle();
      if (!active) return;
      if (error || !data) {
        router.replace("/onboarding");
        return;
      }
      setEmail(user.email || "");
      setProfile(data as Profile);
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, [router]);

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/");
  }

  if (loading || !profile) return <main className="min-h-screen bg-[#F7F8F4]" />;

  const goals = profile.goals ?? [];
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col bg-[#F7F8F4] px-5 pb-28 pt-8 text-[#20372C]">
      <header className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#244737]">Profile</h1>
        <p className="mt-2 text-sm text-[#718176]">Your account and the information you shared during onboarding.</p>
      </header>

      <section className="rounded-[26px] bg-white p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF1E8] text-[#315B49]">
          <span className="material-symbols-outlined text-[28px]">person</span>
        </div>
        <h2 className="mt-4 text-xl font-semibold text-[#244737]">{profile.name || "Your account"}</h2>
        <p className="mt-1 text-sm text-[#718176]">{email}</p>
      </section>

      <section className="mt-4 rounded-[26px] bg-white p-5">
        <h2 className="text-base font-semibold text-[#315B49]">Personal information</h2>
        <dl className="mt-4 space-y-4">
          <div className="flex justify-between gap-4"><dt className="text-sm text-[#87968B]">Gender</dt><dd className="text-right text-sm font-medium text-[#40584A]">{display(profile.gender)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-sm text-[#87968B]">Date of birth</dt><dd className="text-right text-sm font-medium text-[#40584A]">{profile.date_of_birth || "Not provided"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-sm text-[#87968B]">Height</dt><dd className="text-right text-sm font-medium text-[#40584A]">{profile.height == null ? "Not provided" : `${profile.height} ${profile.height_unit || "cm"}`}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-sm text-[#87968B]">Weight</dt><dd className="text-right text-sm font-medium text-[#40584A]">{profile.weight == null ? "Not provided" : `${profile.weight} ${profile.weight_unit || "kg"}`}</dd></div>
        </dl>
      </section>

      <section className="mt-4 rounded-[26px] bg-white p-5">
        <h2 className="text-base font-semibold text-[#315B49]">Your goals</h2>
        {goals.length ? <div className="mt-4 flex flex-wrap gap-2">{goals.map((goal) => <span key={goal} className="rounded-full bg-[#F1F5EF] px-3 py-2 text-xs font-medium text-[#52665A]">{GOAL_LABELS[goal] || display(goal)}</span>)}</div> : <p className="mt-3 text-sm text-[#87968B]">No goals added.</p>}
      </section>

      <button onClick={signOut} className="mt-6 w-full rounded-full border border-[#E4CFC9] bg-white py-3 text-sm font-semibold text-[#9A5143]">Sign out</button>
      <BottomNav />
    </main>
  );
}
