"use client";

import Image from "next/image";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

type PhotoFieldProps = {
  id: string;
  title: string;
  description: string;
  file: File | null;
  onChange: (file: File | null, error: string | null) => void;
};

function PhotoField({ id, title, description, file, onChange }: PhotoFieldProps) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    if (!selected) {
      setPreview(null);
      onChange(null, null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"].includes(selected.type)) {
      setPreview(null);
      onChange(null, "Choose a JPEG, PNG, WebP or HEIC image.");
      event.target.value = "";
      return;
    }
    if (selected.size > 8 * 1024 * 1024) {
      setPreview(null);
      onChange(null, "Choose an image smaller than 8 MB.");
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
      {preview ? (
        <div className="mt-4 flex items-center gap-3">
          <Image src={preview} alt={`Preview of ${title.toLowerCase()}`} width={80} height={80} unoptimized className="h-20 w-20 rounded-xl border border-[#E1E8DE] object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#29483B]">{file?.name}</p>
            <p className="mt-1 text-xs text-[#829187]">{Math.max(1, Math.round((file?.size ?? 0) / 1024))} KB · Stored only in this page</p>
            <button type="button" onClick={() => { setPreview(null); onChange(null, null); }} className="mt-2 text-xs font-semibold text-[#6A806F] underline underline-offset-4">Remove photo</button>
          </div>
        </div>
      ) : (
        <label htmlFor={id} className="mt-4 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#BFCDBF] bg-white px-3 py-3 text-sm font-semibold text-[#315B49] transition hover:border-[#789780] hover:bg-[#F5F8F2] focus-within:ring-2 focus-within:ring-[#789780]">
          <span aria-hidden="true">＋</span> Take a photo or choose an image
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp,image/heic" capture="environment" onChange={handleChange} className="sr-only" />
        </label>
      )}
    </div>
  );
}

export default function AhuvaSnacking() {
  const [snack, setSnack] = useState("");
  const [frontPhoto, setFrontPhoto] = useState<File | null>(null);
  const [labelPhoto, setLabelPhoto] = useState<File | null>(null);
  const [frontError, setFrontError] = useState<string | null>(null);
  const [labelError, setLabelError] = useState<string | null>(null);
  const [reviewRequested, setReviewRequested] = useState(false);

  function updateFront(file: File | null, error: string | null) {
    setFrontPhoto(file);
    setFrontError(error);
    setReviewRequested(false);
  }

  function updateLabel(file: File | null, error: string | null) {
    setLabelPhoto(file);
    setLabelError(error);
    setReviewRequested(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (snack.trim() || frontPhoto || labelPhoto) setReviewRequested(true);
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
          <p className="mt-5 max-w-xl text-base leading-7 text-[#68796E] sm:text-lg">Tell me what you’re enjoying, or show me the packet. We’ll look at portions and the heart-health details that matter — without taking the enjoyment out of eating.</p>
        </div>

        <form onSubmit={submit} className="mt-9 max-w-2xl rounded-[1.75rem] border border-[#183D30]/10 bg-white/90 p-5 shadow-[0_16px_44px_rgba(24,61,48,0.06)] sm:p-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718477]">Start with what you want</p>
            <label htmlFor="ahuva-snack" className="mt-3 block font-serif text-2xl text-[#183D30]">What are you snacking on?</label>
            <textarea id="ahuva-snack" rows={3} maxLength={1200} value={snack} onChange={(event) => { setSnack(event.target.value); setReviewRequested(false); }} placeholder="e.g. A small packet of salted crisps, roasted nuts, yoghurt with fruit…" className="mt-3 w-full resize-y rounded-2xl border border-[#DCE4DA] bg-[#FBFCF9] px-4 py-4 text-[15px] leading-7 text-[#183D30] outline-none transition placeholder:text-[#9AA89D] focus:border-[#789780] focus:ring-4 focus:ring-[#789780]/10" />
          </div>

          <div className="my-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9AA89D]">
            <span className="h-px flex-1 bg-[#E8ECE5]" /> Or show me the packet <span className="h-px flex-1 bg-[#E8ECE5]" />
          </div>

          <p className="mb-3 text-xs leading-5 text-[#829187]">Privacy note: in this preview, photos stay on this device. They are not uploaded or sent to an AI service.</p>\n\n          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <PhotoField id="snack-front-photo" title="Front of the packet" description="Help identify the exact product and variant." file={frontPhoto} onChange={updateFront} />
              {frontError && <p role="alert" className="mt-2 text-xs text-red-700">{frontError}</p>}
            </div>
            <div>
              <PhotoField id="snack-label-photo" title="Nutrition, ingredients or barcode" description="Capture the nutrition panel, ingredient list or barcode if available." file={labelPhoto} onChange={updateLabel} />
              {labelError && <p role="alert" className="mt-2 text-xs text-red-700">{labelError}</p>}
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-[#F5F7F1] p-4">
            <p className="text-sm font-semibold text-[#29483B]">A clearer label means better guidance.</p>
            <p className="mt-1 text-xs leading-5 text-[#718477]">Try to include the serving size, sodium, saturated fat, fibre and ingredients. You can still start with just the front of the packet.</p>
          </div>

          <button type="submit" disabled={!snack.trim() && !frontPhoto && !labelPhoto} className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#183D30] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#315B49] disabled:cursor-not-allowed disabled:opacity-35">
            Prepare my snack review <span aria-hidden="true">→</span>
          </button>

          {reviewRequested && (
            <div role="status" aria-live="polite" className="mt-5 rounded-2xl border border-[#D8E3D5] bg-[#F6F9F3] p-4">
              <p className="text-sm font-semibold text-[#29483B]">Your snack details are ready for review.</p>
              <p className="mt-1 text-sm leading-6 text-[#718477]">This first build captures your description and previews your photos on this device only. Product lookup and AI analysis are not connected yet, so nothing has been uploaded or sent to an AI service. We will not invent nutrition values or give you an unverified assessment.</p>
            </div>
          )}
        </form>

        <div className="mt-8 max-w-2xl rounded-2xl border border-[#E7E9E1] bg-white/55 p-4">
          <p className="text-sm font-semibold text-[#29483B]">What Ahuva is being built to help with</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div><p className="text-xs font-bold text-[#315B49]">Portions</p><p className="mt-1 text-xs leading-5 text-[#829187]">A practical amount to enjoy.</p></div>
            <div><p className="text-xs font-bold text-[#315B49]">Your heart</p><p className="mt-1 text-xs leading-5 text-[#829187]">The relevant cardiovascular context.</p></div>
            <div><p className="text-xs font-bold text-[#315B49]">Small changes</p><p className="mt-1 text-xs leading-5 text-[#829187]">Optional ways to make it more balanced.</p></div>
          </div>
        </div>
      </div>
    </main>
  );
}
