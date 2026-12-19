import Link from "next/link";
import AhuvaEatingOut from "@/components/AhuvaEatingOut";

const destinationContent: Record<string, { title: string; description: string; purpose: string }> = {
  snacking: {
    title: "Snacking",
    description: "A quicker way to understand a snack, its portion and how it fits into your day.",
    purpose: "The snack experience is being designed separately from full meal preparation so it can stay quick, useful and proportionate.",
  },
  "eating-out": {
    title: "Eating Out",
    description: "Support for making informed choices when food is prepared outside your home.",
    purpose: "This experience will account for limited control over ingredients, cooking methods and nutrition information. Unknown details will remain unknown rather than being guessed.",
  },
  "food-given-to-me": {
    title: "Food Given to Me",
    description: "Support when someone else prepares, offers or provides your food.",
    purpose: "Ahuva will work with the information you actually have, without expecting you to know every ingredient or preparation detail.",
  },
  fruits: {
    title: "Fruits",
    description: "Practical guidance for fruit choices, portions and everyday enjoyment.",
    purpose: "This will be a dedicated experience, not a generic food-review form.",
  },
  alcohol: {
    title: "Alcohol",
    description: "Understand beverage strength, amount and relevant cardiovascular and safety considerations.",
    purpose: "Guidance will be evidence-based and non-judgemental, with appropriate attention to medication and health-related risks.",
  },
};

export default function AhuvaDestination({ slug }: { slug: string }) {
  if (slug === "eating-out") return <AhuvaEatingOut />;

  const destination = destinationContent[slug];

  if (!destination) {
    return (
      <main className="min-h-screen bg-[#F8F7F1] px-5 py-16 text-[#183D30]">
        <div className="mx-auto max-w-2xl rounded-3xl border border-[#183D30]/10 bg-white p-7">
          <h1 className="font-serif text-3xl">This Ahuva destination is not available.</h1>
          <Link href="/ahuva" className="mt-6 inline-flex text-sm font-semibold text-[#315B49] underline underline-offset-4">Return to Ahuva</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 pb-24 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-3xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Ahuva · My Sanctos</p>
          <h1 className="mt-1 font-serif text-3xl">{destination.title}</h1>
        </div>
        <Link href="/ahuva" className="text-sm font-semibold text-[#315B49]">All experiences</Link>
      </header>
      <section className="mx-auto max-w-3xl pt-14 sm:pt-20">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">Ahuva · {destination.title}</p>
        <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">{destination.description}</h2>
        <div className="mt-8 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold text-[#315B49]">What this experience is for</p>
          <p className="mt-3 text-base leading-7 text-[#68796E]">{destination.purpose}</p>
          <p className="mt-5 border-t border-[#E8ECE5] pt-5 text-sm leading-6 text-[#87958A]">
            This experience is not yet available for use. No food, nutrition or health information has been inferred or recorded.
          </p>
        </div>
        <Link href="/ahuva" className="mt-7 inline-flex rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49]">Back to Ahuva</Link>
      </section>
    </main>
  );
}
