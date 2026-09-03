
import type { Metadata } from "next";
import { ReservationHistory } from "@/components/site/reservation-history";

// ==========================================================
// Page metadata (Browser title)
// ==========================================================
export const metadata: Metadata = {
  title: "My Reservations — Ember & Saffron",
};

// ==========================================================
// Reservations Page
// This page only displays the heading and loads the form.
// The order/menu feature will be added inside ReservationForm.
// ==========================================================
export default function ReservationsPage() {
  return (
    <main className="pt-40 pb-28">
      <div className="container-page">
        <div className="mx-auto mb-12 max-w-xl text-center">
          <span className="eyebrow mb-6 justify-center">
            Your visits
          </span>

          <h1 className="font-display text-5xl text-bone">
            My reservations
          </h1>

          <p className="mt-5 text-sm text-smoke">
            See your upcoming and previous tables, then reserve your next
            evening below.
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          <ReservationHistory />
        </div>
      </div>
    </main>
  );
}