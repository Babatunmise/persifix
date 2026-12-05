"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/supabase";

type PantryItem = {
  id: string;
  display_name: string;
  quantity: number | null;
  unit_code: string | null;
  storage_location: string | null;
  expires_on: string | null;
};
type UnitOption = { unit_code: string; unit_name: string; dimension: string };
type GroceryItem = { id: string; display_name: string; quantity: number | null; unit_code: string | null; is_purchased: boolean; pantry_item_id: string | null; purchased_at: string | null };
type SavedRecipe = {
  id: string;
  title: string;
  recipe_snapshot: Record<string, unknown>;
  updated_at: string;
};

const sections = {
  pantry: {
    title: "Pantry",
    eyebrow: "What you have",
    description: "Keep track of ingredients you confirm are currently available.",
    detail: "Add only what is actually in your kitchen. Ahuva will not treat a planned purchase or suggested ingredient as available.",
  },
  "grocery-intelligence": {
    title: "Grocery Intelligence",
    eyebrow: "What you may obtain",
    description: "Keep track of the ingredients you intend to buy.",
    detail: "Add what you need. When you mark an item purchased, Ahuva adds it to your Pantry. We do not invent brands, prices, store availability or local stock.",
  },
  "saved-preparations": {
    title: "Saved Meals",
    eyebrow: "Meals you chose to keep",
    description: "Return to meals you have reviewed and deliberately saved.",
    detail: "A saved meal is a reusable plan, not proof that it has already been cooked or that any ingredients remain in your Pantry.",
  },
} as const;

export default function KitchenStudioSection({ section }: { section: keyof typeof sections }) {
  const item = sections[section];
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [units, setUnits] = useState<UnitOption[]>([]);
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const [displayName, setDisplayName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitCode, setUnitCode] = useState("");
  const [storageLocation, setStorageLocation] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function accessToken() {
    const { data, error: authError } = await supabase.auth.getSession();
    if (authError || !data.session?.access_token) throw new Error("Please sign in to use your Kitchen Studio.");
    return data.session.access_token;
  }

  async function loadSection() {
    setLoading(true);
    setError(null);
    try {
      const token = await accessToken();
      if (section === "pantry") {
        const [itemsResponse, unitResult] = await Promise.all([
          fetch("/api/kitchen/pantry", { headers: { Authorization: `Bearer ${token}` } }),
          supabase.from("ahuva_unit_definitions").select("unit_code,unit_name,dimension").order("unit_name"),
        ]);
        const itemsPayload = await itemsResponse.json();
        if (!itemsResponse.ok) throw new Error(itemsPayload?.error ?? "Pantry could not be loaded.");
        if (unitResult.error) throw new Error("Measurement units could not be loaded.");
        setPantryItems(Array.isArray(itemsPayload.items) ? itemsPayload.items : []);
        setUnits((unitResult.data ?? []) as UnitOption[]);
      } else if (section === "grocery-intelligence") {
        const [itemsResponse, unitResult] = await Promise.all([
          fetch("/api/kitchen/grocery", { headers: { Authorization: "Bearer " + token } }),
          supabase.from("ahuva_unit_definitions").select("unit_code,unit_name,dimension").order("unit_name"),
        ]);
        const itemsPayload = await itemsResponse.json();
        if (!itemsResponse.ok) throw new Error(itemsPayload?.error ?? "Your grocery list could not be loaded.");
        if (unitResult.error) throw new Error("Measurement units could not be loaded.");
        setGroceryItems((Array.isArray(itemsPayload.items) ? itemsPayload.items : []) as GroceryItem[]);
        setUnits((unitResult.data ?? []) as UnitOption[]);
      } else if (section === "saved-preparations") {
        const { data, error: queryError } = await supabase
          .from("ahuva_saved_recipes")
          .select("id,title,recipe_snapshot,updated_at")
          .is("archived_at", null)
          .order("updated_at", { ascending: false })
          .limit(100);
        if (queryError) throw new Error("Saved Meals could not be loaded.");
        setSavedRecipes((data ?? []) as SavedRecipe[]);
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "This Kitchen Studio area is temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSection();
    // Each Studio section loads once when opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  async function addPantryItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!displayName.trim() || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const token = await accessToken();
      const response = await fetch("/api/kitchen/pantry", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          displayName: displayName.trim(),
          quantity: quantity.trim() ? Number(quantity) : null,
          unitCode: unitCode || null,
          storageLocation: storageLocation.trim() || null,
          expiresOn: expiresOn || null,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error ?? "This ingredient could not be saved.");
      setDisplayName("");
      setQuantity("");
      setUnitCode("");
      setStorageLocation("");
      setExpiresOn("");
      setNotice("Ingredient added to your Pantry.");
      await loadSection();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "This ingredient could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function removePantryItem(itemId: string) {
    setError(null);
    setNotice(null);
    try {
      const token = await accessToken();
      const response = await fetch("/api/kitchen/pantry", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ itemId }),
      });
      const payload = await response.json();
      if (!response.ok || payload?.ok !== true) throw new Error(payload?.error ?? "This ingredient could not be removed.");
      setPantryItems((current) => current.filter((entry) => entry.id !== itemId));
      setNotice("Ingredient removed from your Pantry.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "This ingredient could not be removed.");
    }
  }

  async function addGroceryItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!displayName.trim() || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const token = await accessToken();
      const response = await fetch("/api/kitchen/grocery", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({
          displayName: displayName.trim(),
          quantity: quantity.trim() ? Number(quantity) : null,
          unitCode: unitCode || null,
        }),
      });
      const payload = await response.json();
      if (!response.ok || payload?.ok !== true) throw new Error(payload?.error ?? "This item could not be added.");
      setDisplayName("");
      setQuantity("");
      setUnitCode("");
      setNotice("Added to your grocery list.");
      await loadSection();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "This item could not be added.");
    } finally {
      setSaving(false);
    }
  }

  async function markGroceryPurchased(itemId: string) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const token = await accessToken();
      const response = await fetch("/api/kitchen/grocery", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ itemId }),
      });
      const payload = await response.json();
      if (!response.ok || payload?.ok !== true) throw new Error(payload?.error ?? "This item could not be moved to your Pantry.");
      setNotice("Marked purchased and added to your Pantry.");
      await loadSection();
    } catch (purchaseError) {
      setError(purchaseError instanceof Error ? purchaseError.message : "This item could not be moved to your Pantry.");
    } finally {
      setSaving(false);
    }
  }

  async function removeGroceryItem(itemId: string) {
    setError(null);
    setNotice(null);
    try {
      const token = await accessToken();
      const response = await fetch("/api/kitchen/grocery", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ itemId }),
      });
      const payload = await response.json();
      if (!response.ok || payload?.ok !== true) throw new Error(payload?.error ?? "This item could not be removed.");
      setGroceryItems((current) => current.filter((entry) => entry.id !== itemId));
      setNotice("Item removed from your grocery list.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "This item could not be removed.");
    }
  }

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
        <p className="mt-4 text-sm leading-6 text-[#68796E]">{item.detail}</p>

        {error && <p className="mt-5 rounded-xl bg-[#FFF1EF] p-3 text-sm text-red-800" role="alert">{error}</p>}
        {notice && <p className="mt-5 rounded-xl bg-[#F0F6ED] p-3 text-sm text-[#315B49]" role="status">{notice}</p>}

        {section === "pantry" && (
          <>
            <form onSubmit={addPantryItem} className="mt-8 rounded-[1.5rem] border border-[#183D30]/10 bg-white p-5 sm:p-6">
              <h3 className="font-serif text-2xl">Add an ingredient</h3>
              <label className="mt-4 block text-sm font-medium">
                Ingredient
                <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={120} required placeholder="e.g. tomatoes" className="mt-2 w-full rounded-xl border border-[#DCE4DA] px-3 py-3 text-sm outline-none focus:border-[#789780]" />
              </label>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Quantity (optional)
                  <input type="number" min="0.001" step="any" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="Amount" className="mt-2 w-full rounded-xl border border-[#DCE4DA] px-3 py-3 text-sm outline-none focus:border-[#789780]" />
                </label>
                <label className="block text-sm font-medium">
                  Unit
                  <select value={unitCode} onChange={(event) => setUnitCode(event.target.value)} disabled={!quantity} className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-white px-3 py-3 text-sm outline-none focus:border-[#789780] disabled:opacity-50">
                    <option value="">Choose a unit</option>
                    {units.map((unit) => <option key={unit.unit_code} value={unit.unit_code}>{unit.unit_name}</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Where do you keep it? (optional)
                  <input value={storageLocation} onChange={(event) => setStorageLocation(event.target.value)} maxLength={80} placeholder="e.g. fridge, cupboard" className="mt-2 w-full rounded-xl border border-[#DCE4DA] px-3 py-3 text-sm outline-none focus:border-[#789780]" />
                </label>
                <label className="block text-sm font-medium">
                  Best-before / expiry date (optional)
                  <input type="date" value={expiresOn} onChange={(event) => setExpiresOn(event.target.value)} className="mt-2 w-full rounded-xl border border-[#DCE4DA] px-3 py-3 text-sm outline-none focus:border-[#789780]" />
                </label>
              </div>
              <button type="submit" disabled={saving || !displayName.trim() || (Boolean(quantity) && !unitCode)} className="mt-5 rounded-full bg-[#183D30] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">{saving ? "Saving…" : "Add to Pantry"}</button>
            </form>

            <section className="mt-8" aria-labelledby="pantry-list-title">
              <div className="flex items-center justify-between gap-3">
                <h3 id="pantry-list-title" className="font-serif text-2xl">Your ingredients</h3>
                <span className="text-xs text-[#718477]">{pantryItems.length} items</span>
              </div>
              {loading ? <p className="mt-4 text-sm text-[#718477]">Loading your Pantry…</p> : pantryItems.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-[#B8C5B8] bg-white/60 p-6 text-center">
                  <p className="font-serif text-xl">Your Pantry is ready.</p>
                  <p className="mt-2 text-sm text-[#718477]">Add an ingredient when you have it available. Nothing is added automatically.</p>
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {pantryItems.map((pantryItem) => (
                    <li key={pantryItem.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5EAE2] bg-white p-4">
                      <div className="min-w-0">
                        <p className="font-medium">{pantryItem.display_name}</p>
                        <p className="mt-1 text-xs text-[#718477]">
                          {pantryItem.quantity !== null ? `${pantryItem.quantity} ${pantryItem.unit_code ?? ""}` : "Quantity not recorded"}
                          {pantryItem.storage_location ? ` · ${pantryItem.storage_location}` : ""}
                          {pantryItem.expires_on ? ` · Date: ${pantryItem.expires_on}` : ""}
                        </p>
                      </div>
                      <button type="button" onClick={() => void removePantryItem(pantryItem.id)} className="shrink-0 text-xs font-semibold text-[#8A4B3B] underline underline-offset-4">Remove</button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {section === "saved-preparations" && (
          <section className="mt-8" aria-labelledby="saved-meals-title">
            <div className="flex items-center justify-between gap-3">
              <h3 id="saved-meals-title" className="font-serif text-2xl">Your Saved Meals</h3>
              <Link href="/kitchen/cooking" className="text-xs font-semibold text-[#315B49] underline underline-offset-4">Start cooking</Link>
            </div>
            {loading ? <p className="mt-4 text-sm text-[#718477]">Loading Saved Meals…</p> : savedRecipes.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-[#B8C5B8] bg-white/60 p-6 text-center">
                <p className="font-serif text-xl">Your saved meals will appear here.</p>
                <p className="mt-2 text-sm text-[#718477]">Review a meal in Cooking and choose “Save to Saved Meals”.</p>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {savedRecipes.map((recipe) => {
                  const snapshot = recipe.recipe_snapshot ?? {};
                  const preparations = Array.isArray(snapshot.preparations) ? snapshot.preparations as Array<{name?: string; ingredients?: Array<{name?: string;amount?:string}>}> : [];
                  return (
                    <li key={recipe.id} className="rounded-2xl border border-[#E5EAE2] bg-white p-5">
                      <h4 className="font-serif text-xl">{recipe.title}</h4>
                      <p className="mt-1 text-xs text-[#718477]">Saved {new Date(recipe.updated_at).toLocaleDateString()}</p>
                      {preparations.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {preparations.map((preparation, index) => (
                            <li key={`${recipe.id}-${index}`} className="rounded-xl bg-[#F7F8F4] p-3">
                              <p className="text-sm font-semibold">{preparation.name ?? "Preparation"}</p>
                              <p className="mt-1 text-xs leading-5 text-[#718477]">
                                {(preparation.ingredients ?? []).map((ingredient) => `${ingredient.name ?? "Ingredient"}${ingredient.amount ? ` · ${ingredient.amount}` : ""}`).join(", ") || "No ingredients recorded"}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-[#87958A]">Saved as a meal plan. It is not marked as cooked or added to Pantry.</p>
                        <Link
                          href={`/kitchen/cooking?savedRecipeId=${encodeURIComponent(recipe.id)}`}
                          className="rounded-full bg-[#183D30] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Use this meal in Cooking
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {section === "grocery-intelligence" && (
          <div className="mt-8 space-y-6">
            <form onSubmit={addGroceryItem} className="rounded-[1.5rem] border border-[#183D30]/10 bg-white p-5 sm:p-6">
              <h3 className="font-serif text-2xl">Add to your grocery list</h3>
              <label className="mt-4 block text-sm font-medium">
                Ingredient or item
                <input
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  maxLength={120}
                  required
                  placeholder="e.g. tomatoes, oats or olive oil"
                  className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm outline-none focus:border-[#789780]"
                />
              </label>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Quantity (optional)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    placeholder="e.g. 2"
                    className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm outline-none focus:border-[#789780]"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Unit
                  <select
                    value={unitCode}
                    onChange={(event) => setUnitCode(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#DCE4DA] bg-[#FBFCF9] px-3 py-3 text-sm outline-none focus:border-[#789780]"
                  >
                    <option value="">Choose a unit</option>
                    {units.map((unit) => <option key={unit.unit_code} value={unit.unit_code}>{unit.unit_name}</option>)}
                  </select>
                </label>
              </div>
              <button
                type="submit"
                disabled={saving || !displayName.trim()}
                className="mt-4 rounded-full bg-[#183D30] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40"
              >
                {saving ? "Adding…" : "Add to list"}
              </button>
            </form>

            <section aria-labelledby="grocery-todo-title">
              <div className="flex items-center justify-between gap-3">
                <h3 id="grocery-todo-title" className="font-serif text-2xl">To buy</h3>
                <span className="text-xs text-[#718477]">{groceryItems.filter((entry) => !entry.is_purchased).length} items</span>
              </div>
              {loading ? <p className="mt-4 text-sm text-[#718477]">Loading your grocery list…</p> : groceryItems.filter((entry) => !entry.is_purchased).length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-[#B8C5B8] bg-white/60 p-6 text-center">
                  <p className="font-serif text-xl">Your list is clear.</p>
                  <p className="mt-2 text-sm text-[#718477]">Add ingredients you want to pick up.</p>
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {groceryItems.filter((entry) => !entry.is_purchased).map((entry) => (
                    <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5EAE2] bg-white p-4">
                      <div>
                        <p className="text-sm font-semibold">{entry.display_name}</p>
                        <p className="mt-1 text-xs text-[#718477]">{entry.quantity !== null ? entry.quantity + " " + (entry.unit_code ?? "") : "Quantity not specified"}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" disabled={saving} onClick={() => void markGroceryPurchased(entry.id)} className="rounded-full bg-[#E8EFE5] px-3 py-2 text-xs font-semibold text-[#315B49] disabled:opacity-40">Mark purchased</button>
                        <button type="button" onClick={() => void removeGroceryItem(entry.id)} className="text-xs font-semibold text-[#8A4B3B] underline underline-offset-4">Remove</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="grocery-purchased-title">
              <h3 id="grocery-purchased-title" className="font-serif text-2xl">Purchased</h3>
              {groceryItems.filter((entry) => entry.is_purchased).length === 0 ? (
                <p className="mt-3 text-sm text-[#718477]">Items you mark purchased will be added to your Pantry and appear here.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {groceryItems.filter((entry) => entry.is_purchased).map((entry) => (
                    <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5EAE2] bg-white p-4">
                      <div>
                        <p className="text-sm font-semibold">{entry.display_name}</p>
                        <p className="mt-1 text-xs text-[#718477]">{entry.quantity !== null ? entry.quantity + " " + (entry.unit_code ?? "") : "Quantity not specified"} · Added to Pantry</p>
                      </div>
                      <button type="button" onClick={() => void removeGroceryItem(entry.id)} className="text-xs font-semibold text-[#8A4B3B] underline underline-offset-4">Remove from list</button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-[11px] leading-5 text-[#87958A]">Removing an item from this list does not remove its Pantry entry.</p>
            </section>
          </div>
        )}

        <div className="mt-8">
          <Link href="/kitchen" className="text-sm font-semibold text-[#315B49] underline underline-offset-4">Back to Kitchen Studio</Link>
        </div>
      </section>
    </main>
  );
}
