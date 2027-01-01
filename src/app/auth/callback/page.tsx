"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Verifying your account...");

  useEffect(() => {
    let active = true;
    async function finish() {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session?.user) {
        if (active) setMessage("We could not verify this session. Please sign in again.");
        return;
      }
      const user = data.session.user;
      if (!user.email_confirmed_at) {
        if (active) setMessage("Email verification is still pending. Please open the latest confirmation email.");
        return;
      }
      const { data: access, error: accessError } = await supabase.rpc("get_ahuva_assessment_access");
      router.replace(!accessError && access?.reason === "subscription_active" ? "/home" : "/subscribe");
    }
    void finish();
    return () => { active = false; };
  }, [router]);

  return <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6"><p className="text-sm text-[#52665A]">{message}</p></main>;
}
