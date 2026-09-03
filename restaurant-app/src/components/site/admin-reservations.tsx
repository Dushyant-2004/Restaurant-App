"use client";

import { startTransition, useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

type Reservation = {
  id: string;
  name: string;
  email: string;
  date: string;
  time: string;
  partySize: number;
  status: string;
};

export function AdminReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadReservations() {
    const response = await fetch("/api/admin/reservations", { cache: "no-store" });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to load reservations.");
    }

    startTransition(() => {
      setReservations(data.reservations ?? []);
    });
  }

  useEffect(() => {
    loadReservations()
      .catch((loadError) => {
        startTransition(() => {
          setError(loadError.message);
        });
      })
      .finally(() => {
        startTransition(() => {
          setLoading(false);
        });
      });
  }, []);

  async function confirmReservation(id: string) {
    const response = await fetch("/api/admin/reservations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "confirmed" }),
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Unable to confirm reservation.");
      return;
    }

    setReservations((current) =>
      current.map((reservation) =>
        reservation.id === id
          ? { ...reservation, status: "confirmed" }
          : reservation
      )
    );
  }

  if (loading) {
    return <div className="flex items-center gap-3 text-sm text-smoke"><Loader2 size={18} className="animate-spin text-saffron" /> Loading reservations...</div>;
  }

  if (error) {
    return <p className="text-sm text-red-300">{error}</p>;
  }

  if (reservations.length === 0) {
    return <div className="rounded-2xl border border-hairline bg-char p-10 text-center text-sm text-smoke">No reservation requests yet.</div>;
  }

  return (
    <div className="space-y-4">
      {reservations.map((reservation) => (
        <article key={reservation.id} className="flex flex-col gap-5 rounded-2xl border border-hairline bg-char p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl text-bone">{reservation.name}</h2>
            <p className="mt-1 text-sm text-smoke">{reservation.email}</p>
            <p className="mt-3 text-sm text-smoke">
              {reservation.date} at {reservation.time} · {reservation.partySize} guests
            </p>
          </div>
          {reservation.status === "confirmed" ? (
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-saffron"><Check size={16} /> Confirmed</span>
          ) : (
            <button type="button" onClick={() => confirmReservation(reservation.id)} className="rounded-full bg-saffron px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-void hover:bg-saffron-bright">Confirm</button>
          )}
        </article>
      ))}
    </div>
  );
}