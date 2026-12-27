import Link from "next/link";

const destinations = [
  {
    title: "Kitchen Studio",
    description: "Cook with Ahuva, understand your meals and make practical improvements.",
    href: "/kitchen",
    symbol: "✳",
    tone: "bg-[#E8EFE5]",
    available: true,
  },
  {
    title: "Snacking",
    description: "Understand everyday snacks and the portions that work for you.",
    href: "/ahuva/snacking",
    symbol: "◇",
    tone: "bg-[#F3EBDD]",
    available: false,
  },
  {
    title: "Eating Out",
    description: "Understand the meal you want or choose from a menu with more confidence.",
    href: "/ahuva/eating-out",
    symbol: "↗",
    tone: "bg-[#E9EAF2]",
    available: true,
  },
  {
    title: "Food Given to Me",
    description: "Get support when a meal is prepared or chosen by someone else.",
    href: "/ahuva/food-given-to-me",
    symbol: "♡",
    tone: "bg-[#F4E9E6]",
    available: false,
  },
  {
    title: "Fruits",
    description: "Explore fruit choices, portions and practical everyday guidance.",
    href: "/ahuva/fruits",
    symbol: "◌",
    tone: "bg-[#F1EEDC]",
    available: false,
  },
  {
    title: "Alcohol",
    description: "Understand amounts, beverage strength and relevant health considerations.",
    href: "/ahuva/alcohol",
    symbol: "⌁",
    tone: "bg-[#E8EDF0]",
    available: false,
  },
];

export default function AhuvaHome() {
  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 pb-28 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-5xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">My Sanctos</p>
          <h1 className="mt-1 font-serif text-3xl leading-none">Ahuva</h1>
        </div>
        <span className="rounded-full border border-[#183D30]/10 bg-white/70 px-3 py-2 text-xs text-[#64796C]">Heart Health Guardian</span>
      </header>

      <div className="mx-auto max-w-5xl pt-10 sm:pt-16">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">Food and everyday heart health</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-6xl">Ahuva is here for the way you eat.</h2>
          <p className="mt-5 text-base leading-7 text-[#68796E] sm:text-lg">
            Whether you are cooking, choosing a snack or eating away from home, Ahuva helps you understand your food and make choices that support your heart health. You stay in control.
          </p>
        </div>

        <section className="mt-10" aria-labelledby="ahuva-destinations">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h3 id="ahuva-destinations" className="font-serif text-2xl sm:text-3xl">Where would you like to begin?</h3>
              <p className="mt-2 text-sm text-[#718477]">Choose the experience that fits what you are doing.</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
            {destinations.map((destination) => (
              <Link
                key={destination.title}
                href={destination.href}
                className="group flex min-h-48 flex-col rounded-[1.5rem] border border-[#183D30]/10 bg-white/90 p-5 shadow-[0_12px_36px_rgba(24,61,48,0.04)] transition hover:-translate-y-0.5 hover:border-[#6F927B]/50 hover:shadow-[0_18px_42px_rgba(24,61,48,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F927B] focus-visible:ring-offset-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${destination.tone} font-serif text-2xl text-[#315B49]`}>{destination.symbol}</span>
                  <span className={destination.available ? "rounded-full bg-[#E8EFE5] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#315B49]" : "rounded-full bg-[#F2F1EC] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#7D887F]"}>{destination.available ? "Available" : "In design"}</span>
                </div>
                <div className="mt-auto pt-6">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-serif text-2xl text-[#183D30]">{destination.title}</h4>
                    <span aria-hidden="true" className="text-xl text-[#789080]">→</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#718477]">{destination.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
