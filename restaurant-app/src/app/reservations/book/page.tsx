import type { Metadata } from "next";
import { ReservationForm } from "@/components/site/reservation-form";

export const metadata: Metadata = {
  title: "Reserve a Table — Ember & Saffron",
};

export default function BookReservationPage() {
  return (
    <main className="pt-40 pb-28">
      <div className="container-page">
        <div className="mx-auto mb-12 max-w-xl text-center">
          <span className="eyebrow mb-6 justify-center">
            Book a table
          </span>

          <h1 className="font-display text-5xl text-bone">
            Reserve your evening
          </h1>

          <p className="mt-5 text-sm text-smoke">
            We hold tables for fifteen minutes past the reserved time. For
            parties larger than eight, please call us directly.
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          <ReservationForm />
        </div>
      </div>
    </main>
  );
}