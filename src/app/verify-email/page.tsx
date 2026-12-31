"use client";

export default function VerifyEmailPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6">
      <section className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-[#244737]">Verify your email</h1>
        <p className="mt-3 text-sm leading-6 text-[#718176]">We sent a confirmation link to your email address. Open it to finish setting up your account. Your completed trial assessments remain attached to this account.</p>
        <a href="/account?mode=signin" className="mt-6 inline-flex rounded-full bg-[#315B49] px-5 py-3 text-sm font-semibold text-white">Return to sign in</a>
      </section>
    </main>
  );
}
