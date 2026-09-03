"use client";

import {
  startTransition,
  useEffect,
  useState,
} from "react";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Lock,
  X,
} from "lucide-react";

type PaymentMethodModalProps = {
  open: boolean;
  amount: number;
  onClose: () => void;
  onRazorpay: () => void;
  onDummyCardSuccess: () => void;
};

type PaymentScreen =
  | "methods"
  | "card"
  | "card-success";

export function PaymentMethodModal({
  open,
  amount,
  onClose,
  onRazorpay,
  onDummyCardSuccess,
}: PaymentMethodModalProps) {
  const [screen, setScreen] =
    useState<PaymentScreen>("methods");

  const [cardNumber, setCardNumber] =
    useState("");

  const [cardHolder, setCardHolder] =
    useState("");

  const [month, setMonth] =
    useState("");

  const [year, setYear] =
    useState("");

  const [cvv, setCvv] =
    useState("");

  const [error, setError] =
    useState("");

  const [processing, setProcessing] =
    useState(false);

  /*
   * Reset modal every time it opens.
   */

  useEffect(() => {
    if (open) {
      startTransition(() => {
        setScreen("methods");
        setCardNumber("");
        setCardHolder("");
        setMonth("");
        setYear("");
        setCvv("");
        setError("");
        setProcessing(false);
      });
    }
  }, [open]);

  if (!open) {
    return null;
  }

  /*
   * Format card number:
   * 1234 5678 9012 3456
   */

  function formatCardNumber(
    value: string
  ) {
    const digits = value
      .replace(/\D/g, "")
      .slice(0, 16);

    return digits
      .replace(/(.{4})/g, "$1 ")
      .trim();
  }

  function handleCardNumberChange(
    value: string
  ) {
    setCardNumber(
      formatCardNumber(value)
    );
    setError("");
  }

  function handleCvvChange(
    value: string
  ) {
    setCvv(
      value
        .replace(/\D/g, "")
        .slice(0, 3)
    );
    setError("");
  }

  function handleCardPayment() {
    setError("");

    const cleanCardNumber =
      cardNumber.replace(/\s/g, "");

    if (
      cleanCardNumber.length !== 16
    ) {
      setError(
        "Please enter a 16-digit card number."
      );
      return;
    }

    if (
      cardHolder.trim().length < 2
    ) {
      setError(
        "Please enter the card holder name."
      );
      return;
    }

    if (!month || !year) {
      setError(
        "Please select the expiration date."
      );
      return;
    }

    if (cvv.length !== 3) {
      setError(
        "Please enter a 3-digit CVV."
      );
      return;
    }

    /*
     * IMPORTANT:
     *
     * This is ONLY a demo payment.
     *
     * The card information is NOT sent
     * anywhere.
     */

    setProcessing(true);

    window.setTimeout(() => {
      setProcessing(false);
      setScreen("card-success");
    }, 1200);
  }

  function finishDummyPayment() {
    onDummyCardSuccess();
  }

  /*
   * Mask card number for preview.
   */

  const displayCardNumber =
    cardNumber
      ? cardNumber
      : "#### #### #### ####";

  const displayHolder =
    cardHolder || "CARD HOLDER";

  const displayMonth =
    month || "MM";

  const displayYear =
    year || "YY";

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-saffron/20 bg-char shadow-2xl">

        {/* ==================================================
            CLOSE BUTTON
        ================================================== */}

        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-void/50 text-smoke transition-all hover:border-saffron/40 hover:text-saffron"
          aria-label="Close payment window"
        >
          <X size={18} />
        </button>

        {/* ==================================================
            PAYMENT METHODS
        ================================================== */}

        {screen === "methods" && (
          <div className="p-7 sm:p-10">

            <div className="text-center">

              <span className="eyebrow justify-center">
                Secure checkout
              </span>

              <h2 className="mt-4 font-display text-3xl text-bone sm:text-4xl">
                Choose your payment
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-smoke">
                Select how you would like to
                complete your order.
              </p>

            </div>

            {/* ==================================================
                RAZORPAY
            ================================================== */}

            <button
              type="button"
              onClick={() => {
                onClose();
                onRazorpay();
              }}
              className="group mt-8 flex w-full items-center gap-5 rounded-2xl border border-hairline bg-void/40 p-5 text-left transition-all duration-300 hover:border-saffron/50 hover:bg-saffron/5"
            >

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-saffron text-void">
                <Lock size={22} />
              </div>

              <div className="flex-1">

                <div className="flex items-center justify-between gap-3">

                  <h3 className="font-display text-xl text-bone">
                    Pay with Razorpay
                  </h3>

                  <span className="text-saffron transition-transform group-hover:translate-x-1">
                    →
                  </span>

                </div>

                <p className="mt-1 text-sm text-smoke">
                  Secure online payment
                  through Razorpay
                </p>

              </div>

            </button>

            {/* ==================================================
                CUSTOM CARD
            ================================================== */}

            <button
              type="button"
              onClick={() => {
                setScreen("card");
                setError("");
              }}
              className="group mt-4 flex w-full items-center gap-5 rounded-2xl border border-hairline bg-void/40 p-5 text-left transition-all duration-300 hover:border-saffron/50 hover:bg-saffron/5"
            >

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-saffron/30 bg-saffron/10 text-saffron">
                <CreditCard size={23} />
              </div>

              <div className="flex-1">

                <div className="flex items-center justify-between gap-3">

                  <h3 className="font-display text-xl text-bone">
                    Pay with Card
                  </h3>

                  <span className="text-saffron transition-transform group-hover:translate-x-1">
                    →
                  </span>

                </div>

                <p className="mt-1 text-sm text-smoke">
                  Credit or debit card
                </p>

              </div>

            </button>

            <p className="mt-7 text-center text-[11px] uppercase tracking-[0.14em] text-smoke">
              Amount payable · ₹
              {amount.toFixed(2)}
            </p>

          </div>
        )}

        {/* ==================================================
            CARD FORM
        ================================================== */}

        {screen === "card" && (
          <div className="p-6 sm:p-9">

            <button
              type="button"
              onClick={() => {
                setScreen("methods");
                setError("");
              }}
              className="mb-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-smoke transition-colors hover:text-saffron"
            >
              <ArrowLeft size={14} />
              Payment methods
            </button>

            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">

              {/* ==================================================
                  CARD PREVIEW
              ================================================== */}

              <div>

                <div className="relative h-52 overflow-hidden rounded-3xl bg-[#172029] p-6 shadow-2xl">

                  {/* Decorative glow */}

                  <div className="pointer-events-none absolute -left-12 -top-20 h-64 w-64 rounded-full bg-fuchsia-500/30 blur-3xl" />

                  <div className="pointer-events-none absolute -bottom-20 -left-12 h-52 w-52 rounded-full bg-blue-500/20 blur-3xl" />

                  <div className="relative z-10 flex h-full flex-col justify-between">

                    <div className="flex items-center justify-between">

                      <span className="font-semibold text-white">
                        CreditCard
                      </span>

                      <div className="flex">

                        <span className="h-7 w-7 rounded-full bg-red-500" />

                        <span className="-ml-3 h-7 w-7 rounded-full bg-orange-400" />

                      </div>

                    </div>

                    <div className="font-mono text-xl tracking-[0.12em] text-white">
                      {displayCardNumber}
                    </div>

                    <div className="flex items-end justify-between">

                      <div>

                        <p className="text-[9px] font-semibold uppercase text-white/60">
                          Card holder
                        </p>

                        <p className="mt-1 max-w-42.5 truncate text-sm font-semibold text-white">
                          {displayHolder.toUpperCase()}
                        </p>

                      </div>

                      <div>

                        <p className="text-[9px] font-semibold uppercase text-white/60">
                          Expires
                        </p>

                        <p className="mt-1 text-sm font-semibold text-white">
                          {displayMonth}/
                          {displayYear}
                        </p>

                      </div>

                    </div>

                  </div>

                </div>

                <div className="mt-5 rounded-2xl border border-hairline bg-void/30 p-4">

                  <p className="text-[11px] leading-5 text-smoke">
                    Demo card payment. No card
                    information is transmitted
                    or stored.
                  </p>

                </div>

              </div>

              {/* ==================================================
                  CARD INPUTS
              ================================================== */}

              <div>

                <div>

                  <label className="text-sm font-semibold text-bone">
                    Card Number
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={cardNumber}
                    onChange={(event) =>
                      handleCardNumberChange(
                        event.target.value
                      )
                    }
                    placeholder="1234 5678 9012 3456"
                    className="mt-2 h-14 w-full rounded-xl border border-hairline bg-void px-4 text-sm text-bone outline-none transition-all placeholder:text-smoke/50 focus:border-saffron"
                  />

                </div>

                <div className="mt-5">

                  <label className="text-sm font-semibold text-bone">
                    Card Holder
                  </label>

                  <input
                    type="text"
                    autoComplete="off"
                    value={cardHolder}
                    onChange={(event) => {
                      setCardHolder(
                        event.target.value
                      );
                      setError("");
                    }}
                    placeholder="YOUR NAME"
                    className="mt-2 h-14 w-full rounded-xl border border-hairline bg-void px-4 text-sm uppercase text-bone outline-none transition-all placeholder:text-smoke/50 focus:border-saffron"
                  />

                </div>

                <div className="mt-5 grid grid-cols-[1fr_1fr_0.8fr] gap-3">

                  <div>

                    <label className="text-sm font-semibold text-bone">
                      Month
                    </label>

                    <select
                      value={month}
                      onChange={(event) => {
                        setMonth(
                          event.target.value
                        );
                        setError("");
                      }}
                      className="mt-2 h-14 w-full rounded-xl border border-hairline bg-void px-3 text-sm text-bone outline-none focus:border-saffron"
                    >
                      <option value="">
                        Month
                      </option>

                      {Array.from(
                        { length: 12 },
                        (_, index) => {
                          const value =
                            String(
                              index + 1
                            ).padStart(
                              2,
                              "0"
                            );

                          return (
                            <option
                              key={value}
                              value={value}
                            >
                              {value}
                            </option>
                          );
                        }
                      )}

                    </select>

                  </div>

                  <div>

                    <label className="text-sm font-semibold text-bone">
                      Year
                    </label>

                    <select
                      value={year}
                      onChange={(event) => {
                        setYear(
                          event.target.value
                        );
                        setError("");
                      }}
                      className="mt-2 h-14 w-full rounded-xl border border-hairline bg-void px-3 text-sm text-bone outline-none focus:border-saffron"
                    >
                      <option value="">
                        Year
                      </option>

                      {Array.from(
                        { length: 10 },
                        (_, index) => {
                          const value =
                            String(
                              new Date().getFullYear() +
                                index
                            ).slice(-2);

                          return (
                            <option
                              key={value}
                              value={value}
                            >
                              {value}
                            </option>
                          );
                        }
                      )}

                    </select>

                  </div>

                  <div>

                    <label className="text-sm font-semibold text-bone">
                      CVV
                    </label>

                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={3}
                      value={cvv}
                      onChange={(event) =>
                        handleCvvChange(
                          event.target.value
                        )
                      }
                      placeholder="***"
                      className="mt-2 h-14 w-full rounded-xl border border-hairline bg-void px-3 text-sm text-bone outline-none transition-all placeholder:text-smoke/50 focus:border-saffron"
                    />

                  </div>

                </div>

                {error && (
                  <div className="mt-4 rounded-xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-bone">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  onClick={
                    handleCardPayment
                  }
                  disabled={processing}
                  className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-saffron text-xs font-semibold uppercase tracking-[0.15em] text-void transition-all hover:bg-saffron-bright disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {processing
                    ? "Processing..."
                    : `Pay ₹${amount.toFixed(
                        2
                      )}`}
                </button>

              </div>

            </div>

          </div>
        )}

        {/* ==================================================
            DUMMY CARD SUCCESS
        ================================================== */}

        {screen === "card-success" && (
          <div className="px-7 py-14 text-center sm:px-12 sm:py-20">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-saffron/40 bg-saffron/10">
              <Check
                size={38}
                className="text-saffron"
              />
            </div>

            <span className="eyebrow mt-7 justify-center">
              Payment successful
            </span>

            <h2 className="mt-4 font-display text-4xl text-bone">
              You&apos;re all set.
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-smoke">
              Your dishes have been added
              to your existing table
              reservation.
            </p>

            <p className="mt-5 font-display text-xl text-saffron">
              ₹{amount.toFixed(2)}
            </p>

            <button
              type="button"
              onClick={finishDummyPayment}
              className="mt-8 rounded-full bg-saffron px-8 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-void transition-all hover:bg-saffron-bright"
            >
              Continue
            </button>

          </div>
        )}

      </div>
    </div>
  );
}