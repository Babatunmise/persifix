"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase";

export default function SubscribePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function check() {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user || user.is_anonymous) {
        router.replace("/account?mode=signup");
        return;
      }
      if (!user.email_confirmed_at) {
        router.replace("/verify-email");
        return;
      }
      const { data: access, error: accessError } = await supabase.rpc("get_ahuva_assessment_access");
      if (!active) return;
      if (!accessError && access?.reason === "subscription_active") {
        router.replace("/home");
        return;
      }
      setChecking(false);
    }
    void check();
    return () => { active = false; };
  }, [router]);

  async function subscribe() {
    setLoading(true);
    setError("");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        router.replace("/account?mode=signin");
        return;
      }
      const response = await fetch("/api/payments/paystack/initialize", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      });
      const result = await response.json().catch(() => null) as { authorizationUrl?: string; alreadyActive?: boolean; error?: string } | null;
      if (result?.alreadyActive) {
        router.replace("/home");
        return;
      }
      if (!response.ok || !result?.authorizationUrl) throw new Error(result?.error || "Checkout is temporarily unavailable. Please try again.");
      window.location.assign(result.authorizationUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout is temporarily unavailable. Please try again.");
      setLoading(false);
    }
  }

  if (checking) return <main className="min-h-screen bg-[#F7F8F4]" />;

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6 py-10 text-[#20372C]">
      <section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-3 text-3xl font-semibold text-[#244737]">Keep exploring your meals.</h1>
        <p className="mt-3 text-sm leading-6 text-[#718176]">Your three free assessments are complete. Your completed results remain saved to this account.</p>
        <div className="mt-7 rounded-2xl bg-[#F5F8F3] p-5">
          <p className="text-sm font-semibold text-[#315B49]">Ahuva monthly</p>
          <p className="mt-2 text-4xl font-semibold text-[#244737]">US$5<span className="ml-1 text-sm font-normal text-[#718176]">/ month</span></p>
          <p className="mt-3 text-sm leading-6 text-[#718176]">Continue using Kitchen Studio and keep building your meal history.</p>
        </div>
        {error ? <p role="alert" className="mt-5 rounded-xl bg-[#FFF8F5] p-3 text-sm text-[#8D4A3C]">{error}</p> : null}
        <button onClick={subscribe} disabled={loading} className="mt-6 w-full rounded-full bg-[#315B49] py-4 text-sm font-semibold text-white disabled:opacity-50">
          {loading ? "Opening secure checkout..." : "Continue to payment"}
        </button>
        <button onClick={() => router.push("/home")} className="mt-4 w-full text-sm font-semibold text-[#718176] underline">Return to my saved meals</button>
      </section>
    </main>
  );
}
