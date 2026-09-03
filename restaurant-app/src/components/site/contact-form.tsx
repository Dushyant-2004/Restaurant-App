"use client";

import { useState, FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: data.get("name"),
      email: data.get("email"),
      subject: data.get("subject"),
      message: data.get("message"),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      setStatus("success");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-saffron/30 bg-char p-10 text-center">
        <CheckCircle2 className="mx-auto mb-4 text-saffron" size={40} />
        <h3 className="font-display text-2xl text-bone mb-2">Message sent</h3>
        <p className="text-smoke max-w-sm mx-auto">
          Thanks for reaching out — we typically reply within one business day.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-saffron hover:text-saffron-bright"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-smoke">
            Name
          </label>
          <input id="c-name" name="name" type="text" required placeholder="Your name" className="field-input" />
        </div>
        <div>
          <label htmlFor="c-email" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-smoke">
            Email
          </label>
          <input id="c-email" name="email" type="email" required placeholder="you@example.com" className="field-input" />
        </div>
      </div>

      <div>
        <label htmlFor="c-subject" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-smoke">
          Subject
        </label>
        <input id="c-subject" name="subject" type="text" required placeholder="Private events, press, feedback…" className="field-input" />
      </div>

      <div>
        <label htmlFor="c-message" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-smoke">
          Message
        </label>
        <textarea id="c-message" name="message" rows={5} required placeholder="Tell us a little more…" className="field-input resize-none" />
      </div>

      {error && <p className="text-sm text-ember-bright">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-saffron px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.16em] text-void transition-transform hover:scale-[1.02] disabled:opacity-60 disabled:hover:scale-100"
      >
        {status === "loading" && <Loader2 className="animate-spin" size={16} />}
        Send message
      </button>

      <style jsx global>{`
        .field-input {
          width: 100%;
          background: var(--char);
          border: 1px solid var(--hairline);
          border-radius: 0.75rem;
          padding: 0.75rem 1rem;
          color: var(--bone);
          font-size: 0.925rem;
        }
        .field-input:focus {
          border-color: var(--saffron);
          outline: none;
        }
        .field-input::placeholder {
          color: var(--smoke);
        }
      `}</style>
    </form>
  );
}
