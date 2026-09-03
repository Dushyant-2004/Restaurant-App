"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock3, Loader2, Users } from "lucide-react";

type Reservation = {
  id: string;
  email?: string;
  date: string;
  time: string;
  partySize: number;
  status: "pending" | "confirmed" | "cancelled";
};

export function ReservationHistory() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function getSavedReservation(): Reservation | null {
      try {
        const saved = localStorage.getItem("ember-saffron-reservation");
        const parsed = saved ? JSON.parse(saved) : null;

        if (!parsed?.id || !parsed.date || !parsed.time) {
          return null;
        }

        return {
          id: parsed.id,
          email: parsed.email,
          date: parsed.date,
          time: parsed.time,
          partySize: Number(parsed.partySize),
          status: parsed.status ?? "pending",
        };
      } catch {
        return null;
      }
    }

    async function loadReservations() {
      try {
        const savedReservation = getSavedReservation();
        const savedUser = JSON.parse(
          localStorage.getItem("ember-saffron-user") || "null"
        ) as { email?: string } | null;
        const email = savedUser?.email || savedReservation?.email;
        const query = email
          ? `?email=${encodeURIComponent(email)}`
          : "";

        const response = await fetch(`/api/reservations${query}`, {
          cache: "no-store",
        });
        const data = await response.json();

        if (response.status === 401) {
          setSignedIn(false);
          if (savedReservation) {
            setReservations([savedReservation]);
          }
          return;
        }

        if (!response.ok) {
          throw new Error(data.error || "Unable to load reservations.");
        }

        const loadedReservations = data.reservations ?? [];
        if (
          savedReservation &&
          !loadedReservations.some(
            (reservation: Reservation) => reservation.id === savedReservation.id
          )
        ) {
          loadedReservations.unshift(savedReservation);
        }

        setReservations(loadedReservations);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load reservations."
        );
      } finally {
        setLoading(false);
      }
    }

    loadReservations();

    const refreshTimer = window.setInterval(loadReservations, 10000);

    return () => window.clearInterval(refreshTimer);
  }, []);

  return (
    <section aria-labelledby="reservation-history-heading">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow mb-3 block">Your table history</span>
          <h2
            id="reservation-history-heading"
            className="font-display text-3xl text-bone"
          >
            Reservations
          </h2>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-hairline bg-char p-10 text-sm text-smoke">
          <Loader2 size={18} className="animate-spin text-saffron" />
          Loading your reservations...
        </div>
      )}

      {!loading && !signedIn && reservations.length === 0 && (
        <div className="rounded-2xl border border-hairline bg-char p-8 text-center">
          <p className="text-sm text-smoke">
            Sign in to see your reservation history.
          </p>
        </div>
      )}

      {!loading && signedIn && error && (
        <div className="rounded-2xl border border-red-400/30 bg-char p-8 text-center text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && reservations.length === 0 && (
        <div className="rounded-2xl border border-hairline bg-char p-8 text-center">
          <p className="text-sm text-smoke">
            No reservations yet. Your next table starts below.
          </p>
        </div>
      )}

      {!loading && !error && reservations.length > 0 && (
        <div className="space-y-3">
          {reservations.map((reservation) => (
            <article
              key={reservation.id}
              className="flex flex-col gap-4 rounded-2xl border border-hairline bg-char p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-display text-xl text-bone">
                  {reservation.date}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-smoke">
                  <span className="flex items-center gap-2">
                    <Clock3 size={14} className="text-saffron" />
                    {reservation.time}
                  </span>
                  <span className="flex items-center gap-2">
                    <Users size={14} className="text-saffron" />
                    {reservation.partySize} guests
                  </span>
                  <span className="flex items-center gap-2">
                    <CalendarDays size={14} className="text-saffron" />
                    Table request
                  </span>
                </div>
              </div>

              <span className="w-fit rounded-full border border-saffron/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-saffron">
                {reservation.status}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}