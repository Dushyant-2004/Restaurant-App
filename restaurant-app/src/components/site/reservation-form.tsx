"use client";

import {
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Utensils,
} from "lucide-react";

/* ============================================================
   RESERVATION TIME SLOTS
============================================================ */

const TIME_SLOTS = [
  "5:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
];

/* ============================================================
   TYPES
============================================================ */

type ReservationDetails = {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  date: string;
  time: string;
  partySize: number;
  notes?: string;
};

/* ============================================================
   RESERVATION FORM
============================================================ */

export function ReservationForm() {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [error, setError] = useState<string | null>(null);

  const [confirmation, setConfirmation] =
    useState<ReservationDetails | null>(null);

  /* ============================================================
     SUBMIT RESERVATION
  ============================================================ */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setStatus("loading");
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      partySize: formData.get("partySize"),
      date: formData.get("date"),
      time: formData.get("time"),
      notes: formData.get("notes"),
    };

    try {
      const response = await fetch(
        "/api/reservations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Something went wrong."
        );
      }

      /* ======================================================
         SAVE COMPLETE RESERVATION LOCALLY

         This is important because the user will leave this
         page and go to the menu.

         We need the checkout page to remember which table
         reservation this order belongs to.
      ====================================================== */

      const reservation: ReservationDetails = {
        id: data.reservation?.id,
        name: data.reservation.name,
        email: data.reservation.email,
        phone: data.reservation.phone,
        date: data.reservation.date,
        time: data.reservation.time,
        partySize: Number(
          data.reservation.partySize
        ),
        notes: data.reservation.notes,
      };

      localStorage.setItem(
        "ember-saffron-reservation",
        JSON.stringify(reservation)
      );

      /* ======================================================
         SHOW SUCCESS
      ====================================================== */

      setConfirmation(reservation);
      setStatus("success");

      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

      setStatus("error");
    }
  }

  /* ============================================================
     RESET
  ============================================================ */

  function makeAnotherReservation() {
    localStorage.removeItem(
      "ember-saffron-reservation"
    );

    localStorage.removeItem(
      "ember-saffron-cart"
    );

    setStatus("idle");
    setError(null);
    setConfirmation(null);
  }

  /* ============================================================
     SUCCESS SCREEN
  ============================================================ */

  if (
    status === "success" &&
    confirmation
  ) {
    return (
      <div className="rounded-2xl border border-saffron/30 bg-char p-6 text-center sm:p-10">

        <CheckCircle2
          size={40}
          className="mx-auto mb-4 text-saffron"
        />

        <h3 className="mb-2 font-display text-2xl text-bone">
          Table requested
        </h3>

        <p className="mx-auto max-w-sm text-smoke">
          Thank you,{" "}
          {confirmation.name}. We&apos;ve noted your
          table for {confirmation.partySize} on{" "}
          {confirmation.date} at{" "}
          {confirmation.time}. A member of our
          team will confirm by email shortly.
        </p>

        {/* ==================================================
            ADD DISHES
        ================================================== */}

        <Link
          href="/menu"
          className="mx-auto mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-saffron px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-void transition-transform hover:scale-[1.03]"
        >
          <Utensils size={16} />
          Add dishes
        </Link>

        {/* ==================================================
            NEW RESERVATION
        ================================================== */}

        <button
          type="button"
          onClick={makeAnotherReservation}
          className="mx-auto mt-6 block text-sm font-semibold uppercase tracking-[0.14em] text-saffron hover:text-saffron-bright"
        >
          Make another reservation
        </button>
      </div>
    );
  }

  /* ============================================================
     RESERVATION FORM
  ============================================================ */

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      noValidate
    >

      {/* NAME + PHONE */}

      <div className="grid gap-6 sm:grid-cols-2">

        <Field
          label="Full name"
          htmlFor="name"
        >
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="Priya Sharma"
            className="field-input"
          />
        </Field>

        <Field
          label="Phone"
          htmlFor="phone"
        >
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="+91 98765 43210"
            className="field-input"
          />
        </Field>

      </div>

      {/* EMAIL */}

      <Field
        label="Email"
        htmlFor="email"
      >
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className="field-input"
        />
      </Field>

      {/* DATE / TIME / PARTY SIZE */}

      <div className="grid gap-6 sm:grid-cols-3">

        <Field
          label="Date"
          htmlFor="date"
        >
          <input
            id="date"
            name="date"
            type="date"
            required
            min={
              new Date()
                .toISOString()
                .split("T")[0]
            }
            className="field-input"
          />
        </Field>

        <Field
          label="Time"
          htmlFor="time"
        >
          <select
            id="time"
            name="time"
            required
            defaultValue=""
            className="field-input"
          >
            <option
              value=""
              disabled
            >
              Select
            </option>

            {TIME_SLOTS.map(
              (time) => (
                <option
                  key={time}
                  value={time}
                >
                  {time}
                </option>
              )
            )}
          </select>
        </Field>

        <Field
          label="Party size"
          htmlFor="partySize"
        >
          <input
            id="partySize"
            name="partySize"
            type="number"
            min={1}
            max={20}
            defaultValue={2}
            required
            className="field-input"
          />
        </Field>

      </div>

      {/* NOTES */}

      <Field
        label="Notes (optional)"
        htmlFor="notes"
      >
        <textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="Anniversary, dietary needs, seating preference…"
          className="field-input resize-none"
        />
      </Field>

      {/* ERROR */}

      {error && (
        <p className="text-sm text-ember-bright">
          {error}
        </p>
      )}

      {/* SUBMIT */}

      <button
        type="submit"
        disabled={
          status === "loading"
        }
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-saffron px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.16em] text-void transition-transform hover:scale-[1.02] disabled:opacity-60 disabled:hover:scale-100 sm:w-auto"
      >
        {status === "loading" && (
          <Loader2
            size={16}
            className="animate-spin"
          />
        )}

        Request table
      </button>

      {/* FIELD STYLES */}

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

        .field-input option {
          background: var(--char);
          color: var(--bone);
        }
      `}</style>

    </form>
  );
}

/* ============================================================
   FIELD COMPONENT
============================================================ */

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-smoke"
      >
        {label}
      </label>

      {children}
    </div>
  );
}