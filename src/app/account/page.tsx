"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabase";

export default function AccountPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signin") {
      // Browser query state is read after hydration to avoid server/client markup mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode("signin");
    }
  }, []);

  async function sendPasswordReset() {
    setError("");
    setMessage("");
    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }
    setResetLoading(true);
    try {
      const redirectTo = window.location.origin + "/auth/reset-password";
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (resetError) throw resetError;
      setMessage("If an account exists for that address, a password-reset link has been sent.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not send a reset link. Please try again.");
    } finally {
      setResetLoading(false);
    }
  }

  async function continueToProduct(_userId: string) {
    const { data: currentUser } = await supabase.auth.getUser();
    if (!currentUser.user?.email_confirmed_at) {
      router.push("/verify-email");
      return;
    }
    const { data: access, error: accessError } = await supabase.rpc("get_ahuva_assessment_access");
    router.push(!accessError && access?.reason === "subscription_active" ? "/home" : "/subscribe");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const { data: current } = await supabase.auth.getUser();
      const redirectTo = typeof window !== "undefined"
        ? window.location.origin + "/auth/callback"
        : "https://getsanctos.com/auth/callback";

      if (mode === "signup" && current.user?.is_anonymous) {
        const { data, error: updateError } = await supabase.auth.updateUser(
          { email: email.trim(), password },
          { emailRedirectTo: redirectTo },
        );
        if (updateError) throw updateError;
        if (data.user?.email_confirmed_at) {
          await continueToProduct(data.user.id);
          return;
        }
        if (data.user) {
          setMessage("Check your email to verify your account. Your three free assessments are being kept with this account.");
          router.push("/verify-email");
          return;
        }
      } else if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: redirectTo },
        });
        if (signUpError) throw signUpError;
        if (!data.session || !data.user?.email_confirmed_at) {
          router.push("/verify-email");
          return;
        }
        if (data.user) await continueToProduct(data.user.id);
        return;
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        if (data.user) await continueToProduct(data.user.id);
        return;
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not complete that request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6 py-10">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="text-2xl font-semibold text-[#244737]">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
        <p className="text-sm leading-6 text-[#718176]">{mode === "signup" ? "Your meal assessments will stay with your account." : "Sign in to return to your meal history."}</p>
        <input type="email" autoComplete="email" required placeholder="Email address" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-[#DCE5DA] px-4 py-3 text-[#20372C] outline-none focus:border-[#6F957B]" />
        <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required placeholder="Password (at least 8 characters)" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-[#DCE5DA] px-4 py-3 text-[#20372C] outline-none focus:border-[#6F957B]" />
        {mode === "signin" ? <button type="button" onClick={sendPasswordReset} disabled={resetLoading} className="w-full text-right text-xs font-semibold text-[#315B49] underline disabled:opacity-50">{resetLoading ? "Sending reset link..." : "Forgot your password?"}</button> : null}
        {error ? <p role="alert" className="text-sm text-red-600">{error}</p> : null}
        {message ? <p role="status" className="text-sm text-[#315B49]">{message}</p> : null}
        <button type="submit" disabled={loading} className="w-full rounded-full bg-[#315B49] py-3 font-semibold text-white disabled:opacity-50">{loading ? "Please wait..." : mode === "signup" ? "Create account" : "Sign in"}</button>
        <button type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); setMessage(""); }} className="w-full text-sm font-semibold text-[#315B49] underline">{mode === "signup" ? "Already have an account? Sign in" : "New to Ahuva? Create an account"}</button>
        <a href="/kitchen/cooking" className="block text-center text-xs text-[#718176] underline">Back to Kitchen Studio</a>
      </form>
    </main>
  );
}
