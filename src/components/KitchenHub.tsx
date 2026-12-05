"use client";

import Link from "next/link";

const destinations = [
  {
    title: "Cooking",
    description: "Prepare a meal with Ahuva, from understanding the dishes to practical heart-health guidance.",
    href: "/kitchen/cooking",
    symbol: "✳",
    tone: "bg-[#E8EFE5]",
  },
  {
    title: "Pantry",
    description: "Keep track of ingredients you confirm are currently available in your kitchen.",
    href: "/kitchen/pantry",
    symbol: "▤",
    tone: "bg-[#F3EBDD]",
  },
  {
    title: "Grocery Intelligence",
    description: "Make informed choices about the food you bring home.",
    href: "/kitchen/grocery-intelligence",
    symbol: "⌕",
    tone: "bg-[#E9EAF2]",
  },
  {
    title: "Saved Meals",
    description: "Return to meals you have reviewed and deliberately saved.",
    href: "/kitchen/saved-preparations",
    symbol: "♡",
    tone: "bg-[#F1E9E4]",
  },
];

export default function KitchenHub() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F8F7F1] pb-28 text-[#182D25]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-36 h-[26rem] w-[26rem] rounded-full bg-[#DDE9D9]/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-28 h-[28rem] w-[28rem] rounded-full bg-[#F0E5D2]/65 blur-3xl" />
      <header className="relative z-10 border-b border-[#183D30]/10 bg-[#F8F7F1]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Ahuva · My Sanctos</p>
            <h1 className="font-serif text-3xl leading-none tracking-tight">Kitchen Studio</h1>
          </div>
          <Link href="/ahuva" className="rounded-full border border-[#183D30]/10 bg-white/70 px-4 py-2 text-xs font-semibold text-[#315B49]">Ahuva home</Link>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-4xl px-5 pb-16 pt-10 sm:px-8 sm:pt-16">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#718477]">Your kitchen, understood</p>
          <h2 className="mt-3 font-serif text-4xl leading-[1.05] tracking-tight text-[#183D30] sm:text-6xl">A place for the food you prepare.</h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#68796E] sm:text-lg">
            Cooking is at the centre. Your Pantry, grocery choices and saved preparations help Ahuva understand what is available and make each cooking experience easier.
          </p>
        </div>

        <section className="mt-9 rounded-[1.5rem] border border-[#183D30]/10 bg-white/80 p-5 sm:p-6" aria-labelledby="kitchen-status">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Kitchen overview</p>
              <h3 id="kitchen-status" className="mt-1 font-serif text-2xl">Kitchen Status</h3>
            </div>
            <span className="rounded-full bg-[#F2F1EC] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#7D887F]">Awaiting connection</span>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#718477]">
            Your kitchen overview will reflect ingredients and saved preparations you have confirmed. Nothing is assumed to be available, used or running low.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#F7F8F4] p-4">
              <p className="text-xs font-semibold text-[#526B5A]">Pantry</p>
              <p className="mt-1 font-serif text-xl">Pantry connection pending</p>
            </div>
            <div className="rounded-2xl bg-[#F7F8F4] p-4">
              <p className="text-xs font-semibold text-[#526B5A]">Available preparations</p>
              <p className="mt-1 font-serif text-xl">Saved preparations connection pending</p>
            </div>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="kitchen-destinations">
          <h3 id="kitchen-destinations" className="font-serif text-2xl sm:text-3xl">Your Kitchen Studio</h3>
          <p className="mt-2 text-sm text-[#718477]">Four connected spaces, each with a clear purpose.</p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
            {destinations.map((destination, index) => (
              <Link key={destination.title} href={destination.href} className="group flex min-h-52 flex-col rounded-[1.5rem] border border-[#183D30]/10 bg-white/90 p-5 shadow-[0_12px_36px_rgba(24,61,48,0.04)] transition hover:-translate-y-0.5 hover:border-[#6F927B]/50 hover:shadow-[0_18px_42px_rgba(24,61,48,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F927B] focus-visible:ring-offset-2">
                <div className="flex items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${destination.tone} font-serif text-2xl text-[#315B49]`}>{destination.symbol}</span>
                  <span className="text-sm text-[#789080]">{index + 1} / 3</span>
                </div>
                <div className="mt-auto pt-7">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-serif text-2xl text-[#183D30]">{destination.title}</h4>
                    <span aria-hidden="true" className="text-xl text-[#789080]">→</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#718477]">{destination.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10" aria-labelledby="available-food">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Reviewed and saved by you</p>
              <h3 id="available-food" className="mt-1 font-serif text-2xl sm:text-3xl">Saved Meals</h3>
            </div>
            <Link href="/kitchen/saved-preparations" className="text-xs font-semibold text-[#315B49] underline underline-offset-4">View all</Link>
          </div>
          <div className="mt-4 rounded-[1.5rem] border border-dashed border-[#B8C5B8] bg-white/55 px-5 py-7 text-center">
            <p className="font-serif text-xl text-[#315B49]">Your saved meals will appear here.</p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#87958A]">
              Only meals you explicitly save from Cooking will appear here. Saving a meal does not mark it as cooked or add its ingredients to Pantry.
            </p>
            <Link href="/kitchen/cooking" className="mt-4 inline-flex rounded-full bg-[#183D30] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#315B49]">Go to Cooking</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
