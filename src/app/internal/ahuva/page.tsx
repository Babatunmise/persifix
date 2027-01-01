"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/supabase";

export default function AhuvaOwnerMetricsPage() {
  const [count, setCount] = useState<number | null>(null);
  const [status, setStatus] = useState("Checking private access...");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        if (active) setStatus("Founder session not found. Open Ahuva in the browser where your founder profile is saved.");
        return;
      }
      const response = await fetch("/api/internal/ahuva/metrics", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!active) return;
      if (!response.ok) {
        setStatus(response.status === 404 ? "This session is not authorised to view founder metrics." : "The private metric is temporarily unavailable.");
        return;
      }
      setCount(result.successfulMealGenerations);
      setStatus("Private founder metric · successful saved assessments");
    }
    void load();
    return () => { active = false; };
  }, []);

  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 py-12 text-[#20372C]">
      <section className="mx-auto max-w-xl rounded-[28px] border border-[#E4EAE3] bg-white p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-3 text-2xl font-semibold text-[#244737]">Founder metrics</h1>
        <p className="mt-2 text-sm text-[#718176]">{status}</p>
        {count !== null ? <p className="mt-8 text-5xl font-semibold tabular-nums text-[#315B49]">{count.toLocaleString()}</p> : null}
        <p className="mt-4 text-xs leading-5 text-[#87968B]">This count includes only assessments that passed AI validation and were successfully saved. It is not visible in the public Ahuva experience.</p>
      </section>
    </main>
  );
}
