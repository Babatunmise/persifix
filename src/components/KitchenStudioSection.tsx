import Link from "next/link";

const sections = {
  pantry: {
    title: "Pantry",
    eyebrow: "What you have",
    description: "Your Pantry is the record of ingredients you confirm are currently available.",
    detail: "You will be able to add ingredients directly or confirm items obtained through Grocery Intelligence. An agreed shopping item will never be treated as purchased.",
    next: "Cooking can use confirmed Pantry information to reduce repeated entry, while you remain in control of what goes into a meal.",
  },
  "grocery-intelligence": {
    title: "Grocery Intelligence",
    eyebrow: "What you may obtain",
    description: "Ahuva helps you identify practical, heart-supportive foods and ingredients to include in your regular groceries.",
    detail: "Suggestions will account for relevant health context, food preferences, region, access and affordability. You decide what to obtain; recommendations are not purchase records.",
    next: "Only items you confirm you actually obtained can be added to Pantry. Store availability and product details will not be invented.",
  },
  "saved-preparations": {
    title: "Available Food",
    eyebrow: "What you prepared",
    description: "Your saved preparations make food you have already prepared easier to reuse in future meals.",
    detail: "A preparation appears here only after you confirm it was made and choose to save it. Planned meals and ingredient selections do not create saved food.",
    next: "Each batch keeps its own identity and status. Reusing part of a batch will not automatically mark the whole preparation as finished.",
  },
} as const;

export default function KitchenStudioSection({ section }: { section: keyof typeof sections }) {
  const item = sections[section];
  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 pb-24 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-3xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Kitchen Studio</p>
          <h1 className="mt-1 font-serif text-3xl">{item.title}</h1>
        </div>
        <Link href="/kitchen" className="text-sm font-semibold text-[#315B49]">Kitchen Studio</Link>
      </header>
      <section className="mx-auto max-w-3xl pt-12 sm:pt-16">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">{item.eyebrow}</p>
        <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{item.description}</h2>
        <div className="mt-8 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-6 sm:p-8">
          <p className="text-sm leading-7 text-[#68796E]">{item.detail}</p>
          <p className="mt-5 border-t border-[#E8ECE5] pt-5 text-sm leading-7 text-[#68796E]">{item.next}</p>
          <p className="mt-5 rounded-xl bg-[#F7F8F4] p-4 text-xs leading-5 text-[#87958A]">
            This area is not yet connected to persistent records. No ingredients, purchases, preparations, quantities or availability have been created or assumed.
          </p>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/kitchen/cooking" className="rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49]">Open Cooking</Link>
          <Link href="/kitchen" className="rounded-full border border-[#183D30]/15 px-6 py-3 text-sm font-semibold text-[#315B49] hover:bg-white">Back to Kitchen Studio</Link>
        </div>
      </section>
    </main>
  );
}
