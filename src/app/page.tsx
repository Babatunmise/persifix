"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase";

export default function AppEntry() {
  const router = useRouter();
  const [message, setMessage] = useState("Opening Kitchen Studio...");

  useEffect(() => {
    let active = true;
    async function enter() {
      const { data: sessionData } = await supabase.auth.getSession();
      let user = sessionData.session?.user ?? null;

      if (!user) {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (error || !data.user) {
          if (active) setMessage("Kitchen Studio is temporarily unavailable. Please try again or sign in.");
          return;
        }
        user = data.user;
      }

      if (!active) return;
      if (user.is_anonymous) {
        router.replace("/kitchen/cooking");
        return;
      }

      const { data: access, error: accessError } = await supabase.rpc("get_ahuva_assessment_access");
      router.replace(!accessError && access?.reason === "subscription_active" ? "/home" : "/subscribe");
    }

    void enter();
    return () => { active = false; };
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6">
      <div className="w-full max-w-sm text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-3 text-3xl font-semibold text-[#244737]">Kitchen Studio</h1>
        <p className="mt-3 text-sm text-[#718176]">{message}</p>
        <a href="/account?mode=signin" className="mt-6 inline-block text-sm font-semibold text-[#315B49] underline">Already have an account? Sign in</a>
      </div>
    </main>
  );
}
