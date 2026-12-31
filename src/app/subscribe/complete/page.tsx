"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/supabase";

export default function SubscribeCompletePage() {
  const router = useRouter();
  const params = useSearchParams();
  const [message, setMessage] = useState("Confirming your payment...");
  const [active, setActive] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function verify() {
      const reference = params.get("reference");
      if (!reference) {
        if (mounted) setMessage("No payment reference was provided. Return to the subscription page to try again.");
        return;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        router.replace("/account?mode=signin");
        return;
      }
      try {
        const response = await fetch("/api/payments/paystack/verify?reference=" + encodeURIComponent(reference), {
          headers: { Authorization: "Bearer " + token },
          cache: "no-store",
        });
        const result = await response.json().catch(() => null) as { active?: boolean; message?: string; error?: string } | null;
        if (!mounted) return;
        if (response.ok && result?.active) {
          setActive(true);
          setMessage("Your Ahuva subscription is active.");
        } else {
          setMessage(result?.message || result?.error || "Payment confirmation is still processing. You can check again shortly.");
        }
      } catch {
        if (mounted) setMessage("We could not confirm the payment yet. Please check again shortly.");
      }
    }
    void verify();
    return () => { mounted = false; };
  }, [params, router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6 text-[#20372C]">
      <section className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-3 text-2xl font-semibold text-[#244737]">{active ? "You're all set." : "Confirming your subscription"}</h1>
        <p className="mt-3 text-sm leading-6 text-[#718176]">{message}</p>
        {active ? <button onClick={() => router.replace("/home")} className="mt-6 w-full rounded-full bg-[#315B49] py-3 text-sm font-semibold text-white">Open Ahuva</button> : <button onClick={() => router.refresh()} className="mt-6 w-full rounded-full border border-[#DDE6DC] py-3 text-sm font-semibold text-[#315B49]">Check again</button>}
      </section>
    </main>
  );
}
