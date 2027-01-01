"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/supabase";

type PendingRequest = { id: string; requestedAt: string };

export default function AhuvaOwnerMetricsPage() {
  const [count, setCount] = useState<number | null>(null);
  const [pending, setPending] = useState<PendingRequest[]>([]);
  const [status, setStatus] = useState("Checking private access...");
  const [message, setMessage] = useState("");
  const [loadingRequestId, setLoadingRequestId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  async function loadMetrics(accessToken: string) {
    const response = await fetch("/api/internal/ahuva/metrics", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(response.status === 404
      ? "This session is not authorised to view founder metrics."
      : "Private metrics are temporarily unavailable.");
    setCount(result.successfulMealGenerations);
    setPending(Array.isArray(result.pendingDeletionRequests) ? result.pendingDeletionRequests : []);
    setStatus("Private founder metrics · successful saved assessments");
  }

  useEffect(() => {
    let active = true;
    async function load() {
      const { data } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (!accessToken) {
        if (active) setStatus("Founder session not found. Open Ahuva in the browser where your founder profile is saved.");
        return;
      }
      try {
        const response = await fetch("/api/internal/ahuva/metrics", {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        });
        const result = await response.json();
        if (!active) return;
        if (!response.ok) {
          setStatus(response.status === 404 ? "This session is not authorised to view founder metrics." : "Private metrics are temporarily unavailable.");
          return;
        }
        setToken(accessToken);
        setCount(result.successfulMealGenerations);
        setPending(Array.isArray(result.pendingDeletionRequests) ? result.pendingDeletionRequests : []);
        setStatus("Private founder metrics · successful saved assessments");
      } catch {
        if (active) setStatus("Private metrics are temporarily unavailable.");
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  async function fulfilRequest(requestId: string) {
    if (!token || !window.confirm("Fulfil this request? Ahuva will clear the user's Ahuva name and goals and delete saved meal assessments. Other shared profile fields, the anonymous authentication record and external AI-provider records are not deleted.")) return;
    setLoadingRequestId(requestId);
    setMessage("");
    try {
      const response = await fetch("/api/internal/ahuva/delete-request", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ requestId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The deletion request could not be fulfilled.");
      await loadMetrics(token);
      setMessage("The Ahuva name and goals were cleared and saved meal assessments were deleted. The request is marked completed.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The deletion request could not be fulfilled.");
    } finally {
      setLoadingRequestId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F7F1] px-5 py-12 text-[#20372C]">
      <section className="mx-auto max-w-xl rounded-[28px] border border-[#E4EAE3] bg-white p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789080]">Sanctos · Ahuva</p>
        <h1 className="mt-3 text-2xl font-semibold text-[#244737]">Founder metrics</h1>
        <p className="mt-2 text-sm text-[#718176]">{status}</p>
        {count !== null ? <p className="mt-8 text-5xl font-semibold tabular-nums text-[#315B49]">{count.toLocaleString()}</p> : null}
        <p className="mt-4 text-xs leading-5 text-[#87968B]">This count includes only assessments that passed AI validation and were successfully saved. It is not visible in the public Ahuva experience.</p>

        <div className="mt-8 border-t border-[#E8EDE7] pt-6">
          <h2 className="text-lg font-semibold text-[#315B49]">Pending data-deletion requests</h2>
          <p className="mt-1 text-xs leading-5 text-[#87968B]">Fulfilment clears the Ahuva name and meal goals and deletes saved meal assessments. Other shared profile fields, the anonymous authentication record and external AI-provider records remain.</p>
          {pending.length === 0 ? <p className="mt-4 text-sm text-[#718176]">No pending requests.</p> : (
            <ul className="mt-4 space-y-3">
              {pending.map((request) => (
                <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F9F5] p-4">
                  <div>
                    <p className="text-xs font-semibold text-[#315B49]">Request received</p>
                    <p className="mt-1 text-xs text-[#718176]">{new Date(request.requestedAt).toLocaleString()}</p>
                  </div>
                  <button type="button" disabled={loadingRequestId !== null} onClick={() => void fulfilRequest(request.id)} className="rounded-full border border-[#D9E4D8] bg-white px-4 py-2 text-xs font-semibold text-[#315B49] disabled:opacity-50">
                    {loadingRequestId === request.id ? "Processing..." : "Fulfil request"}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {message ? <p role="status" className="mt-4 text-xs leading-5 text-[#52665A]">{message}</p> : null}
        </div>
      </section>
    </main>
  );
}
