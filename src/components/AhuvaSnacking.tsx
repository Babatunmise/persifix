"use client";

import Image from "next/image";
import { useEffect, useState, useRef, type ChangeEvent, type FormEvent } from "react";
import { calculateSnackReview } from "@/lib/snacking-math";

type PhotoFieldProps = {
  id: string;
  title: string;
  description: string;
  file: File | null;
  onChange: (file: File | null, error: string | null) => void;
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function PhotoField({ id, title, description, file, onChange }: PhotoFieldProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    if (!selected) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(selected.type)) {
      setPreview(null);
      onChange(null, "For now, use a JPEG, PNG or WebP image. HEIC photos are not supported yet.");
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_IMAGE_BYTES) {
      setPreview(null);
      onChange(null, "This image is larger than 8 MB. Choose a smaller image.");
      event.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(selected));
    onChange(selected, null);
  }

  return (
    <div className="rounded-2xl border border-[#E1E8DE] bg-[#FBFCF9] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-[#29483B]">{title}</h4>
          <p className="mt-1 text-xs leading-5 text-[#829187]">{description}</p>
        </div>
        <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8EFE5] text-lg text-[#315B49]">＋</span>
      </div>
      {preview && file ? (
        <div className="mt-4 flex items-center gap-3">
          <Image src={preview} alt={`Preview of ${title.toLowerCase()}`} width={80} height={80} unoptimized className="h-20 w-20 rounded-xl border border-[#E1E8DE] object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#29483B]">{file.name}</p>
            <p className="mt-1 text-xs text-[#829187]">{Math.max(1, Math.round(file.size / 1024))} KB · Kept on this device</p>
            <button type="button" onClick={() => { setPreview(null); onChange(null, null); if (inputRef.current) inputRef.current.value = ""; }} className="mt-2 text-xs font-semibold text-[#6A806F] underline underline-offset-4">Remove photo</button>
          </div>
        </div>
      ) : (
        <label htmlFor={id} className="mt-4 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#BFCDBF] bg-white px-3 py-3 text-sm font-semibold text-[#315B49] transition hover:border-[#789780] hover:bg-[#F5F8F2] focus-within:ring-2 focus-within:ring-[#789780]">
          <span aria-hidden="true">＋</span> Take a photo or choose an image
          <input ref={inputRef} id={id} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={handleChange} className="sr-only" />
        </label>
      )}
    </div>
  );
}

function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
  placeholder = "0",
}: {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[#496354]">{label} <span className="font-normal text-[#87958B]">({unit})</span></label>
      <input id={id} type="number" inputMode="decimal" min="0" step="any" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm text-[#183D30] outline-none transition placeholder:text-[#A3AEA5] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
    </div>
  );
}

function validNumber(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function formatAmount(value: number, unit: string): string {
  return `${Number(value.toFixed(2)).toLocaleString(undefined, { maximumFractionDigits: 2 })} ${unit}`;
}

export default function AhuvaSnacking() {
  const [snack, setSnack] = useState("");
  const [brand, setBrand] = useState("");
  const [labelBasis, setLabelBasis] = useState<"serving" | "100g">("serving");
  const [servingSize, setServingSize] = useState("");
  const [servingsEaten, setServingsEaten] = useState("1");
  const [plannedPortionGrams, setPlannedPortionGrams] = useState("");
  const [sodium, setSodium] = useState("");
  const [salt, setSalt] = useState("");
  const [saturatedFat, setSaturatedFat] = useState("");
  const [fibre, setFibre] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [frontPhoto, setFrontPhoto] = useState<File | null>(null);
  const [labelPhoto, setLabelPhoto] = useState<File | null>(null);
  const [frontError, setFrontError] = useState<string | null>(null);
  const [labelError, setLabelError] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [showPortionPrompt, setShowPortionPrompt] = useState(false);

  const servingGrams = validNumber(servingSize);
  const eaten = validNumber(servingsEaten);
  const plannedGrams = validNumber(plannedPortionGrams);
  const sodiumMg = validNumber(sodium);
  const saltGrams = validNumber(salt);
  const saturatedFatG = validNumber(saturatedFat);
  const fibreG = validNumber(fibre);
  const review = calculateSnackReview({
    basis: labelBasis,
    servingSizeGrams: servingGrams,
    servingsPlanned: eaten,
    plannedPortionGrams: plannedGrams,
    sodiumMgPerBasis: sodiumMg,
    saltGramsPerBasis: saltGrams,
    saturatedFatGramsPerBasis: saturatedFatG,
    fibreGramsPerBasis: fibreG,
  });
  const portionGrams = review?.portionGrams ?? null;

  const hasLabelData = sodiumMg !== null || saltGrams !== null || saturatedFatG !== null || fibreG !== null;
  const canReview = Boolean(snack.trim() || brand.trim() || ingredients.trim() || frontPhoto || labelPhoto || hasLabelData);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canReview) return;
    if (portionGrams === null) {
      setShowReview(false);
      setShowPortionPrompt(true);
      return;
    }
    setShowPortionPrompt(false);
    setShowReview(true);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F8F7F1] pb-28 text-[#182D25]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-36 h-[26rem] w-[26rem] rounded-full bg-[#DDE9D9]/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-28 h-[28rem] w-[28rem] rounded-full bg-[#F0E5D2]/65 blur-3xl" />

      <header className="relative z-10 border-b border-[#183D30]/10 bg-[#F8F7F1]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-5 py-4 sm:px-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#183D30] font-serif text-xl text-[#F8F7F1]">a</div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#718477]">Sanctos · Kitchen</p>
            <h1 className="font-serif text-2xl leading-none tracking-tight">Ahuva</h1>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-4xl px-5 pb-16 pt-10 sm:px-8 sm:pt-16">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#718477]">A little more heart in every bite</p>
          <h2 className="mt-4 font-serif text-[2.8rem] leading-[1.05] tracking-tight text-[#183D30] sm:text-6xl">Enjoy your snack. Make it work better for your heart.</h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#68796E] sm:text-lg">Tell me what you’re enjoying, or show me the packet. We’ll make sense of the portion and the label together — without taking the enjoyment out of eating.</p>
        </div>

        <form onSubmit={submit} className="mt-9 max-w-2xl rounded-[1.75rem] border border-[#183D30]/10 bg-white/90 p-5 shadow-[0_16px_44px_rgba(24,61,48,0.06)] sm:p-7">
          <section>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">First, the snack</p>
            <label htmlFor="ahuva-snack" className="mt-3 block font-serif text-2xl text-[#183D30]">What are you snacking on?</label>
            <textarea id="ahuva-snack" rows={2} maxLength={1200} value={snack} onChange={(event) => { setSnack(event.target.value); setShowReview(false); }} placeholder="e.g. salted crisps, roasted nuts, yoghurt with fruit…" className="mt-3 w-full resize-y rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-4 text-[15px] leading-7 text-[#183D30] outline-none transition placeholder:text-[#9AA89D] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
            <label htmlFor="ahuva-brand" className="mt-4 block text-xs font-semibold text-[#496354]">Brand or product name <span className="font-normal text-[#87958B]">· optional</span></label>
            <input id="ahuva-brand" value={brand} onChange={(event) => { setBrand(event.target.value); setShowReview(false); }} maxLength={160} placeholder="Name on the packet" className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-white px-4 py-3 text-sm text-[#183D30] outline-none focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
          </section>

          <div className="my-7 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9AA89D]">
            <span className="h-px flex-1 bg-[#E8ECE5]" /> Add a photo if you like <span className="h-px flex-1 bg-[#E8ECE5]" />
          </div>
          <p className="mb-3 text-xs leading-5 text-[#829187]">Photos stay on this page for your reference only. They are not uploaded, identified or analysed. You can continue with the details you enter below.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <PhotoField id="snack-front-photo" title="Front of the packet" description="Keep the product name and variant visible." file={frontPhoto} onChange={(file, error) => { setFrontPhoto(file); setFrontError(error); setShowReview(false); }} />
              {frontError && <p role="alert" className="mt-2 text-xs text-red-700">{frontError}</p>}
            </div>
            <div>
              <PhotoField id="snack-label-photo" title="Nutrition or ingredients panel" description="Capture the serving size and nutrition table clearly." file={labelPhoto} onChange={(file, error) => { setLabelPhoto(file); setLabelError(error); setShowReview(false); }} />
              {labelError && <p role="alert" className="mt-2 text-xs text-red-700">{labelError}</p>}
            </div>
          </div>

          <section className="mt-8 border-t border-[#E8ECE5] pt-7">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Use the packet&apos;s nutrition label</p>
            <h3 className="mt-2 font-serif text-2xl text-[#183D30]">Let’s get the serving right.</h3>
            <p className="mt-2 text-xs leading-5 text-[#829187]">Choose the basis printed on your packet. Enter only values you can read clearly; leave the rest blank.</p>

            <div role="group" aria-label="Nutrition label basis" className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#F1F4EE] p-1">
              <button type="button" aria-pressed={labelBasis === "serving"} onClick={() => { setLabelBasis("serving"); setSodium(""); setSalt(""); setSaturatedFat(""); setFibre(""); setShowReview(false); }} className={labelBasis === "serving" ? "rounded-lg bg-white px-3 py-2.5 text-xs font-semibold text-[#244B39] shadow-sm" : "rounded-lg px-3 py-2.5 text-xs font-medium text-[#718477]"}>Per serving</button>
              <button type="button" aria-pressed={labelBasis === "100g"} onClick={() => { setLabelBasis("100g"); setSodium(""); setSalt(""); setSaturatedFat(""); setFibre(""); setShowReview(false); }} className={labelBasis === "100g" ? "rounded-lg bg-white px-3 py-2.5 text-xs font-semibold text-[#244B39] shadow-sm" : "rounded-lg px-3 py-2.5 text-xs font-medium text-[#718477]"}>Per 100 g</button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {labelBasis === "serving" ? (
                <>
                  <NumberField id="snack-serving-size" label="Serving size on the packet" unit="grams" value={servingSize} onChange={(value) => { setServingSize(value); setShowReview(false); }} placeholder="e.g. 30" />
                  <NumberField id="snack-servings-eaten" label="How many servings will you eat?" unit="servings" value={servingsEaten} onChange={(value) => { setServingsEaten(value); setShowReview(false); }} placeholder="1" />
                </>
              ) : (
                <NumberField id="snack-planned-portion" label="How much will you eat?" unit="grams" value={plannedPortionGrams} onChange={(value) => { setPlannedPortionGrams(value); setShowReview(false); }} placeholder="e.g. 30" />
              )}
              <NumberField id="snack-sodium" label="Sodium" unit={labelBasis === "serving" ? "mg per serving" : "mg per 100 g"} value={sodium} onChange={(value) => { setSodium(value); setShowReview(false); }} />
              <NumberField id="snack-salt" label="Salt (if shown instead of sodium)" unit={labelBasis === "serving" ? "g per serving" : "g per 100 g"} value={salt} onChange={(value) => { setSalt(value); setShowReview(false); }} />
              <NumberField id="snack-saturated-fat" label="Saturated fat" unit={labelBasis === "serving" ? "g per serving" : "g per 100 g"} value={saturatedFat} onChange={(value) => { setSaturatedFat(value); setShowReview(false); }} />
              <NumberField id="snack-fibre" label="Fibre" unit={labelBasis === "serving" ? "g per serving" : "g per 100 g"} value={fibre} onChange={(value) => { setFibre(value); setShowReview(false); }} />
            </div>
            <p className="mt-3 text-xs leading-5 text-[#829187]">If the label lists salt rather than sodium, use the salt field; 1 g of salt is approximately 400 mg of sodium. If both are entered, the printed sodium value is used. Changing the label basis clears nutrient entries to prevent mixing per-serving and per-100-g values. A packet serving is a reference, not a personal target.</p>
            <label htmlFor="snack-ingredients" className="mt-5 block text-xs font-semibold text-[#496354]">Ingredients <span className="font-normal text-[#87958B]">· optional</span></label>
            <textarea id="snack-ingredients" rows={2} maxLength={2000} value={ingredients} onChange={(event) => { setIngredients(event.target.value); setShowReview(false); }} placeholder="You can add the ingredients here if useful…" className="mt-2 w-full resize-y rounded-xl border border-[#DCE4DA] bg-white px-4 py-3 text-sm leading-6 text-[#183D30] outline-none focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
          </section>

          <button type="submit" disabled={!canReview} className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#183D30] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-35">
            Review my portion <span aria-hidden="true">→</span>
          </button>

          {showPortionPrompt && (
            <p role="status" aria-live="polite" className="mt-4 rounded-xl border border-[#E5DCC8] bg-[#FBF7EF] px-4 py-3 text-sm leading-6 text-[#6D6049]">I have your snack details, but this preview cannot identify products or analyse photos yet. To calculate your portion, choose the label basis above and enter the packet serving size plus servings planned, or your planned portion in grams. Add any readable nutrition values to see their amounts.</p>
          )}

          {showReview && review && (
            <section role="status" aria-live="polite" className="mt-6 rounded-2xl border border-[#D8E3D5] bg-[#F6F9F3] p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#718477]">Your portion summary</p>
              <h3 className="mt-2 font-serif text-2xl text-[#183D30]">{snack.trim() || brand.trim() || "Your snack"}</h3>
              {brand.trim() && snack.trim() && <p className="mt-1 text-sm text-[#718477]">{brand}</p>}
              <p className="mt-4 text-sm leading-6 text-[#496354]">Your planned portion is <strong>{formatAmount(review.portionGrams, "g")}</strong>.</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {review.sodiumMg !== null && <div className="rounded-xl bg-white p-3"><p className="text-xs text-[#829187]">Sodium</p><p className="mt-1 text-lg font-semibold text-[#183D30]">{formatAmount(review.sodiumMg, "mg")}</p></div>}
                {review.saturatedFatGrams !== null && <div className="rounded-xl bg-white p-3"><p className="text-xs text-[#829187]">Saturated fat</p><p className="mt-1 text-lg font-semibold text-[#183D30]">{formatAmount(review.saturatedFatGrams, "g")}</p></div>}
                {review.fibreGrams !== null && <div className="rounded-xl bg-white p-3"><p className="text-xs text-[#829187]">Fibre</p><p className="mt-1 text-lg font-semibold text-[#183D30]">{formatAmount(review.fibreGrams, "g")}</p></div>}
              </div>
              <div className="mt-4 space-y-2 text-sm leading-6 text-[#496354]">
                {review.sodiumMg !== null && <p><strong>Sodium:</strong> this is the amount in the portion you entered{review.sodiumFromSalt ? " (converted from the salt value on your label)" : ""}. Sodium is relevant to blood pressure, so it helps to consider this alongside the rest of your day’s food.</p>}
                {review.saturatedFatGrams !== null && <p><strong>Saturated fat:</strong> this is the amount in your portion. Saturated fat can affect LDL cholesterol, but its relevance depends on your overall eating pattern, not one snack in isolation.</p>}
                {review.fibreGrams !== null && <p><strong>Fibre:</strong> this is the amount in your portion. Fibre-rich foods can support a heart-healthy eating pattern.</p>}
                {!hasLabelData && <p>Add any readable label values to see the corresponding amounts for your portion.</p>}
              </div>
              {ingredients.trim() && <p className="mt-4 border-t border-[#DCE6D8] pt-3 text-xs leading-5 text-[#718477]"><strong>Ingredients you entered:</strong> {ingredients}</p>}
              <p className="mt-4 border-t border-[#DCE6D8] pt-3 text-xs leading-5 text-[#829187]">Calculated directly from the values you entered, assuming the label values use the selected basis. Check the packet before relying on the result. This is food-label support, not a personalised medical assessment.</p>
            </section>
          )}
        </form>

        <div className="mt-8 max-w-2xl rounded-2xl border border-[#E7E9E1] bg-white/55 p-4">
          <p className="text-sm font-semibold text-[#29483B]">What Ahuva is here to support</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div><p className="text-xs font-bold text-[#315B49]">Enjoyment</p><p className="mt-1 text-xs leading-5 text-[#829187]">Your snack, without guilt.</p></div>
            <div><p className="text-xs font-bold text-[#315B49]">Understanding</p><p className="mt-1 text-xs leading-5 text-[#829187]">Clear portions and label details.</p></div>
            <div><p className="text-xs font-bold text-[#315B49]">Choice</p><p className="mt-1 text-xs leading-5 text-[#829187]">Practical options, always yours.</p></div>
          </div>
        </div>
      </div>
    </main>
  );
}
