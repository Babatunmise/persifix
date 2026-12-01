import Link from "next/link";

const journeys = [
  {
    title: "Short-term Cooking",
    description: "For a meal you are preparing now or soon. Understand the dishes, add their ingredients and receive practical heart-health guidance.",
    href: "/kitchen/cooking/short-term",
    status: "Available",
    tone: "bg-[#E8EFE5]",
    symbol: "✳",
    active: true,
  },
  {
    title: "Long-term Cooking",
    description: "For preparing larger batches and several dishes intended to provide meals across multiple days.",
    href: "/kitchen/cooking/long-term",
    status: "In design",
    tone: "bg-[#F3EBDD]",
    symbol: "▤",
    active: false,
  },
];

export default function CookingHub() {
  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 pb-28 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Kitchen Studio</p>
          <h1 className="mt-1 font-serif text-3xl">Cooking</h1>
        </div>
        <Link href="/kitchen" className="text-sm font-semibold text-[#315B49]">Kitchen Studio</Link>
      </header>
      <section className="mx-auto max-w-4xl pt-12 sm:pt-16">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">Cook with Ahuva</p>
        <h2 className="mt-3 max-w-2xl font-serif text-4xl leading-tight sm:text-6xl">What are you preparing for?</h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#68796E] sm:text-lg">
          Choose the journey that matches your intention. Ahuva keeps the focus on your food and its heart-health implications, not on turning cooking into a questionnaire.
        </p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {journeys.map((journey) => (
            <Link key={journey.title} href={journey.href} className="group flex min-h-64 flex-col rounded-[1.75rem] border border-[#183D30]/10 bg-white p-6 shadow-[0_12px_36px_rgba(24,61,48,0.045)] transition hover:-translate-y-0.5 hover:border-[#6F927B]/50 hover:shadow-[0_18px_42px_rgba(24,61,48,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F927B] focus-visible:ring-offset-2">
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${journey.tone} font-serif text-2xl text-[#315B49]`}>{journey.symbol}</span>
                <span className={journey.active ? "rounded-full bg-[#E8EFE5] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#315B49]" : "rounded-full bg-[#F2F1EC] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#7D887F]"}>{journey.status}</span>
              </div>
              <div className="mt-auto pt-8">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-serif text-3xl">{journey.title}</h3>
                  <span aria-hidden="true" className="text-xl text-[#789080]">→</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#718477]">{journey.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
