import Link from "next/link";

export default function LongTermCooking() {
  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 pb-24 text-[#183D30] sm:px-8">
      <header className="mx-auto flex max-w-3xl items-center justify-between border-b border-[#183D30]/10 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Kitchen Studio · Cooking</p>
          <h1 className="mt-1 font-serif text-3xl">Long-term Cooking</h1>
        </div>
        <Link href="/kitchen/cooking" className="text-sm font-semibold text-[#315B49]">Cooking</Link>
      </header>
      <section className="mx-auto max-w-3xl pt-14 sm:pt-20">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#718477]">A separate cooking journey</p>
        <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">Prepare ahead, with each batch understood.</h2>
        <p className="mt-5 text-base leading-7 text-[#68796E]">
          Long-term Cooking is designed for larger batches and multiple preparations intended to provide meals across several days. Each dish will keep its own ingredients, batch yield, preparation details and availability.
        </p>
        <div className="mt-8 rounded-[1.75rem] border border-[#183D30]/10 bg-white p-6 sm:p-8">
          <h3 className="font-serif text-2xl">What this journey will support</h3>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-[#68796E]">
            <li>Separate preparations and batch quantities.</li>
            <li>Coordinated cooking where it genuinely helps.</li>
            <li>Confirmed prepared and saved states.</li>
            <li>Careful cooling, storage, reuse and food-safety guidance.</li>
          </ul>
          <p className="mt-5 border-t border-[#E8ECE5] pt-5 text-sm leading-6 text-[#87958A]">
            This journey is still being designed. No batch, storage duration or food-safety status is being recorded or assumed.
          </p>
        </div>
        <Link href="/kitchen/cooking" className="mt-7 inline-flex rounded-full bg-[#183D30] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315B49]">Back to Cooking</Link>
      </section>
    </main>
  );
}
