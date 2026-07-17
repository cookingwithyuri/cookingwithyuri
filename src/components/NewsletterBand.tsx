"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

/** §11 "Postcards from my kitchen" — posts to /api/newsletter (Buttondown). */
export function NewsletterBand() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error ?? "Something went wrong, try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setErrorMessage("Something went wrong, try again.");
      setStatus("error");
    }
  }

  return (
    <div className="rounded-card bg-flour-deep p-8 text-center">
      <p className="font-display text-h2">Postcards from my kitchen</p>
      <p className="mx-auto mt-2 max-w-md text-body text-slate">
        One email a month: new recipes, what I&apos;m cooking, where it&apos;s from.
      </p>
      {status === "success" ? (
        <p className="mt-5 text-body text-terracotta-deep">
          Check your inbox — first postcard coming soon.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mx-auto mt-5 flex max-w-sm gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="min-w-0 flex-1 rounded-full border border-linen bg-white px-4 py-2.5 text-body text-ink placeholder:text-stone focus:border-terracotta focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="shrink-0 rounded-full bg-espresso px-5 py-2.5 text-body font-medium text-flour min-h-11 disabled:opacity-60"
          >
            {status === "loading" ? "Sending…" : "Subscribe"}
          </button>
        </form>
      )}
      {status === "error" && <p className="mt-3 text-caption text-terracotta-deep">{errorMessage}</p>}
    </div>
  );
}
