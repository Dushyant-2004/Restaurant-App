"use client";

import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface OrderConfirmationCardProps {
  orderId: string;
  paymentMethod: string;
  dateTime: string;
  totalAmount: string;
  onGoToAccount: () => void;
  title?: string;
  buttonText?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function OrderConfirmationCard({
  orderId,
  paymentMethod,
  dateTime,
  totalAmount,
  onGoToAccount,
  title = "Your order has been successfully submitted",
  buttonText = "Back to home",
  icon,
  className = "",
}: OrderConfirmationCardProps) {
  const details = [
    {
      label: "Order ID",
      value: orderId,
      bold: false,
    },
    {
      label: "Payment Method",
      value: paymentMethod,
      bold: false,
    },
    {
      label: "Date & Time",
      value: dateTime,
      bold: false,
    },
    {
      label: "Total",
      value: totalAmount,
      bold: true,
    },
  ];

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.94,
        y: 24,
      }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
        ease: "easeOut",
      }}
      aria-live="polite"
      className={`w-full max-w-xl overflow-hidden rounded-3xl border border-saffron/30 bg-char shadow-2xl shadow-black/30 ${className}`}
    >
      {/* =====================================================
          TOP DECORATIVE LINE
      ====================================================== */}

      <div className="h-px w-full bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />

      <div className="p-7 sm:p-10">

        <div className="flex flex-col items-center text-center">

          {/* =================================================
              SUCCESS ICON
          ================================================= */}

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.7,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              delay: 0.15,
              duration: 0.35,
            }}
          >
            {icon ?? (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-saffron/40 bg-saffron/10">
                <CheckCircle2 className="h-10 w-10 text-saffron" />
              </div>
            )}
          </motion.div>

          {/* =================================================
              EYEBROW
          ================================================= */}

          <motion.span
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.25,
              duration: 0.35,
            }}
            className="eyebrow mt-7"
          >
            Order confirmed
          </motion.span>

          {/* =================================================
              TITLE
          ================================================= */}

          <motion.h2
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.35,
              duration: 0.35,
            }}
            className="mt-4 max-w-md font-display text-3xl leading-tight text-bone sm:text-4xl"
          >
            {title}
          </motion.h2>

          {/* =================================================
              DESCRIPTION
          ================================================= */}

          <motion.p
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.45,
              duration: 0.35,
            }}
            className="mt-4 max-w-md text-sm leading-7 text-smoke"
          >
            Thank you for dining with Ember &
            Saffron. Your dishes have been
            confirmed and will be served at
            your reserved table.
          </motion.p>

          {/* =================================================
              ORDER DETAILS
          ================================================== */}

          <motion.div
            initial={{
              opacity: 0,
              y: 16,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.55,
              duration: 0.4,
            }}
            className="mt-8 w-full rounded-2xl border border-hairline bg-void/40 p-5 sm:p-6"
          >
            <div className="space-y-4">

              {details.map(
                (detail, index) => (
                  <div
                    key={detail.label}
                    className={`flex items-center justify-between gap-5 text-left ${
                      index <
                      details.length - 1
                        ? "border-b border-hairline pb-4"
                        : ""
                    }`}
                  >

                    <span
                      className={
                        detail.bold
                          ? "text-sm font-semibold text-bone"
                          : "text-sm text-smoke"
                      }
                    >
                      {detail.label}
                    </span>

                    <span
                      className={`max-w-[60%] text-right ${
                        detail.bold
                          ? "font-display text-xl text-saffron"
                          : "text-sm text-bone"
                      }`}
                    >
                      {detail.value}
                    </span>

                  </div>
                )
              )}

            </div>
          </motion.div>

          {/* =================================================
              TABLE MESSAGE
          ================================================== */}

          <motion.div
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.65,
              duration: 0.35,
            }}
            className="mt-6 rounded-2xl border border-saffron/10 bg-saffron/5 px-5 py-4"
          >
            <p className="text-sm italic leading-6 text-saffron">
              Cooked over real fire,
              served at your table.
            </p>
          </motion.div>

          {/* =================================================
              BUTTON
          ================================================== */}

          <motion.div
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.75,
              duration: 0.35,
            }}
            className="mt-7 w-full"
          >
            <button
              type="button"
              onClick={onGoToAccount}
              className="flex h-13 w-full items-center justify-center rounded-full bg-saffron px-7 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-void transition-all duration-300 hover:scale-[1.02] hover:bg-saffron-bright active:scale-[0.99]"
            >
              {buttonText}
            </button>
          </motion.div>

          {/* =================================================
              FOOTER
          ================================================== */}

          <motion.p
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            transition={{
              delay: 0.85,
              duration: 0.35,
            }}
            className="mt-5 text-[10px] uppercase tracking-[0.14em] text-smoke"
          >
            We look forward to serving you
          </motion.p>

        </div>

      </div>

      {/* =====================================================
          BOTTOM DECORATIVE LINE
      ====================================================== */}

      <div className="h-px w-full bg-gradient-to-r from-transparent via-saffron/30 to-transparent" />

    </motion.div>
  );
}

export default OrderConfirmationCard;