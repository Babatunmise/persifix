export const metadata = {
  title: "Privacy and data | Ahuva",
  description: "How Ahuva uses and protects information in its meal experience.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl bg-[#F8F7F1] px-5 py-12 text-[#20372C] sm:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
      <h1 className="mt-3 font-serif text-4xl text-[#244737]">Privacy and your data</h1>
      <p className="mt-4 text-sm leading-7 text-[#617569]">Ahuva uses a small amount of information to provide and improve your meal assessment. This page explains what is involved.</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold text-[#315B49]">Information saved by Ahuva</h2>
        <p className="text-sm leading-7 text-[#52665A]">Your preferred name and meal goals are saved in your anonymous Ahuva profile. When you complete an assessment, Ahuva saves the meal description, ingredients, clarification answers and resulting assessment so the experience can retain your meal history.</p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-[#315B49]">AI processing</h2>
        <p className="text-sm leading-7 text-[#52665A]">When you agree to an assessment, the meal description, ingredient list, clarification answers, preferred name and meal goals are sent to DeepSeek to generate the response. Do not include medical records, diagnoses, medication details, allergies or other sensitive personal information in the cooking fields. DeepSeek&apos;s own privacy and data-handling terms also apply to information it processes.</p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-[#315B49]">Browser-based profile</h2>
        <p className="text-sm leading-7 text-[#52665A]">Ahuva does not require signup. Your profile is linked to an anonymous browser session. It normally persists when you return using the same browser, but clearing site data, losing the session or changing devices can make the profile unavailable. Ahuva does not currently provide cross-device profile recovery.</p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-[#315B49]">Abuse prevention</h2>
        <p className="text-sm leading-7 text-[#52665A]">Ahuva applies invisible request safeguards to protect the service from automated abuse and sudden traffic spikes. A platform-provided client IP address is converted to a keyed one-way hash for short-window rate limiting; Ahuva does not store the raw address in its rate-limit table. These safeguards are not a subscription or ordinary-use quota.</p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-[#315B49]">Deletion requests</h2>
        <p className="text-sm leading-7 text-[#52665A]">You can submit a request from the Ahuva kitchen using “Request data deletion”. The request is recorded for the Sanctos team to review and process. Once fulfilled, the Ahuva name and meal-goal fields are cleared and saved meal assessments are deleted. Other shared profile fields and the anonymous authentication record are retained, along with a minimal deletion-request status record. Information already processed by an external AI provider is not automatically removed. Submitting a request is not instant deletion.</p>
        <p className="text-sm leading-7 text-[#52665A]">Ahuva does not use your profile or meal history as a public profile. The overall successful-assessment total is kept private and is not shown to users.</p>
      </section>

      <a href="/kitchen/cooking" className="mt-10 inline-flex rounded-full bg-[#315B49] px-6 py-3 text-sm font-semibold text-white">Return to Ahuva</a>
    </main>
  );
}
