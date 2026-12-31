"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [sessionReady, setSessionReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSessionReady(Boolean(data.session));
      setChecking(false);
    });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Use a password with at least eight characters.");
      return;
    }
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const { data, error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      if (!data.user) throw new Error("Your password could not be updated. Request a new reset link.");
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", data.user.id)
        .maybeSingle();
      router.replace(profile ? "/home" : "/onboarding");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your password could not be updated. Request a new reset link.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6"><p className="text-sm text-[#718176]">Checking your reset link...</p></main>;
  }

  if (!sessionReady) {
    return <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6"><section className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-sm"><h1 className="text-2xl font-semibold text-[#244737]">Reset link unavailable</h1><p className="mt-3 text-sm leading-6 text-[#718176]">This link may have expired or already been used. Request a new password-reset email to continue.</p><a href="/account?mode=signin" className="mt-6 inline-flex rounded-full bg-[#315B49] px-5 py-3 text-sm font-semibold text-white">Return to sign in</a></section></main>;
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6 py-10">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="text-2xl font-semibold text-[#244737]">Choose a new password</h1>
        <p className="text-sm leading-6 text-[#718176]">Your reset link is verified. Enter a new password for your account.</p>
        <input type="password" autoComplete="new-password" minLength={8} required placeholder="New password (at least 8 characters)" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-[#DCE5DA] px-4 py-3 text-[#20372C] outline-none focus:border-[#6F957B]" />
        <input type="password" autoComplete="new-password" minLength={8} required placeholder="Confirm new password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="w-full rounded-xl border border-[#DCE5DA] px-4 py-3 text-[#20372C] outline-none focus:border-[#6F957B]" />
        {error ? <p role="alert" className="text-sm text-red-600">{error}</p> : null}
        <button type="submit" disabled={loading} className="w-full rounded-full bg-[#315B49] py-3 font-semibold text-white disabled:opacity-50">{loading ? "Updating password..." : "Update password"}</button>
      </form>
    </main>
  );
}
