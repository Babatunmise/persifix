"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase";

export default function SubscribeCompletePage() {
  const router = useRouter();
  const [message, setMessage] = useState("Checking whether Paddle has confirmed your subscription...");
  const [active, setActive] = useState(false);
  const [checking, setChecking] = useState(true);

  const checkSubscription = useCallback(async () => {
    setChecking(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      router.replace("/account?mode=signin");
      return;
    }

    try {
      const { data: access, error } = await supabase.rpc("get_ahuva_assessment_access");
      if (error) throw error;
      if (access?.reason === "subscription_active") {
        setActive(true);
        setMessage("Your Ahuva subscription is active.");
      } else {
        setMessage("Paddle is still confirming your subscription. Your access will appear here once the secure payment notification has been processed.");
      }
    } catch {
      setMessage("We could not check your subscription yet. Please try again shortly.");
    } finally {
      setChecking(false);
    }
  }, [router]);

  useEffect(() => {
    void checkSubscription();
  }, [checkSubscription]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6 text-[#20372C]">
      <section className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-3 text-2xl font-semibold text-[#244737]">{active ? "You're all set." : "Confirming your subscription"}</h1>
        <p className="mt-3 text-sm leading-6 text-[#718176]">{message}</p>
        {active ? (
          <button onClick={() => router.replace("/home")} className="mt-6 w-full rounded-full bg-[#315B49] py-3 text-sm font-semibold text-white">Open Ahuva</button>
        ) : (
          <button onClick={() => void checkSubscription()} disabled={checking} className="mt-6 w-full rounded-full border border-[#DDE6DC] py-3 text-sm font-semibold text-[#315B49] disabled:opacity-50">
            {checking ? "Checking..." : "Check again"}
          </button>
        )}
      </section>
    </main>
  );
}
