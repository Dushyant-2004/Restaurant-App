"use client";

import {
  startTransition,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";

import type { MenuItem } from "@/lib/types";
import { OrderConfirmationCard } from "@/components/ui/order-confirmation-card";

declare global {
  interface Window {
    Razorpay: new (
      options: RazorpayOptions
    ) => RazorpayInstance;
  }
}

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;

  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };

  notes?: Record<string, string>;

  theme?: {
    color?: string;
  };

  handler: (response: RazorpayResponse) => void;

  modal?: {
    ondismiss?: () => void;
  };
};

type RazorpayInstance = {
  open: () => void;
};

type CartItem = {
  item: MenuItem;
  quantity: number;
};

type Reservation = {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  date: string;
  time: string;
  partySize: number;
  notes?: string;
};

type PaymentMethod = "razorpay" | "card" | null;

type EmailDish = {
  name: string;
  quantity: number;
  price: number;
};

type ConfirmationEmailData = {
  email: string;
  customer_name: string;
  order_id: string;
  payment_method: string;
  reservation_date: string;
  reservation_time: string;
  guests: string;
  dishes: EmailDish[];
  subtotal: string;
  tax: string;
  total_amount: string;
};

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const [reservation, setReservation] =
    useState<Reservation | null>(null);

  const [mounted, setMounted] = useState(false);

  const [orderPlaced, setOrderPlaced] =
    useState(false);

  const [isPaying, setIsPaying] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [showPaymentModal, setShowPaymentModal] =
    useState(false);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>(null);

  const [cardNumber, setCardNumber] =
    useState("");

  const [cardHolder, setCardHolder] =
    useState("");

  const [expiryMonth, setExpiryMonth] =
    useState("");

  const [expiryYear, setExpiryYear] =
    useState("");

  const [cvv, setCvv] =
    useState("");

  const [cardError, setCardError] =
    useState("");

  const [cardProcessing, setCardProcessing] =
    useState(false);

  const [showEmailNotice, setShowEmailNotice] =
    useState(false);

  const [emailNoticeAddress, setEmailNoticeAddress] =
    useState("");

  const [confirmedOrder, setConfirmedOrder] =
    useState<{
      orderId: string;
      paymentMethod: string;
      dateTime: string;
      totalAmount: string;
    } | null>(null);

  useEffect(() => {
    startTransition(() => {
      setMounted(true);
    });

    const savedCart =
      localStorage.getItem(
        "ember-saffron-cart"
      );

    const savedReservation =
      localStorage.getItem(
        "ember-saffron-reservation"
      );

    try {
      if (savedCart) {
        const parsedCart =
          JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          startTransition(() => {
            setCart(parsedCart);
          });
        }
      }

      if (savedReservation) {
        const parsedReservation =
          JSON.parse(savedReservation);

        if (
          parsedReservation &&
          typeof parsedReservation === "object"
        ) {
          startTransition(() => {
            setReservation(
              parsedReservation
            );
          });
        }
      }
    } catch (error) {
      console.error(
        "Unable to load checkout data:",
        error
      );
    }

    if (
      !document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      )
    ) {
      const script =
        document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.async = true;

      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!showEmailNotice) {
      return;
    }

    const timer =
      window.setTimeout(() => {
        setShowEmailNotice(false);
      }, 6000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [showEmailNotice]);

  function getDishPrice(
    price: unknown
  ): number {
    const numericPrice =
      typeof price === "number"
        ? price
        : Number(price);

    return Number.isFinite(
      numericPrice
    )
      ? numericPrice
      : 0;
  }

  function updateQuantity(
    itemId: string,
    change: number
  ) {
    setCart((currentCart) => {
      const updatedCart =
        currentCart
          .map((cartItem) => {
            if (
              cartItem.item.id !==
              itemId
            ) {
              return cartItem;
            }

            return {
              ...cartItem,
              quantity:
                cartItem.quantity +
                change,
            };
          })
          .filter(
            (cartItem) =>
              cartItem.quantity > 0
          );

      localStorage.setItem(
        "ember-saffron-cart",
        JSON.stringify(updatedCart)
      );

      return updatedCart;
    });
  }

  const subtotal = useMemo(() => {
    return cart.reduce(
      (total, cartItem) =>
        total +
        getDishPrice(
          cartItem.item.price
        ) *
          cartItem.quantity,
      0
    );
  }, [cart]);

  const tax = subtotal * 0.05;

  const total = subtotal + tax;

  async function sendConfirmationEmail(
    data: ConfirmationEmailData
  ): Promise<boolean> {
    try {
      const emailModule =
        await import("@/lib/email");

      const moduleWithFunctions =
        emailModule as typeof emailModule & {
          sendOrderConfirmationEmail?: (
            data: ConfirmationEmailData
          ) => Promise<void>;

          sendConfirmationEmail?: (
            data: ConfirmationEmailData
          ) => Promise<void>;

          default?: (
            data: ConfirmationEmailData
          ) => Promise<void>;
        };

      const sendEmail =
        moduleWithFunctions
          .sendOrderConfirmationEmail ??
        moduleWithFunctions
          .sendConfirmationEmail ??
        moduleWithFunctions.default;

      if (
        typeof sendEmail !==
        "function"
      ) {
        console.error(
          "EmailJS function was not found in src/lib/email.ts"
        );

        return false;
      }

      await sendEmail(data);

      console.log(
        "Confirmation email sent successfully."
      );

      return true;
    } catch (error) {
      console.error(
        "Unable to send confirmation email:",
        error
      );

      return false;
    }
  }

  async function completeLocalOrder(
    paymentData: {
      paymentId: string;
      razorpayOrderId?: string;
      paymentStatus: string;
      paymentMethod: string;
    }
  ) {
    const createdAt =
      new Date().toISOString();

    const orderId =
      `ORD-${Date.now()}`;

    const formattedDateTime =
      new Date(
        createdAt
      ).toLocaleString(
        "en-IN",
        {
          dateStyle: "medium",
          timeStyle: "short",
        }
      );

    const formattedTotal =
      `₹${total.toFixed(2)}`;

    const emailDishes: EmailDish[] =
      cart.map((cartItem) => ({
        name:
          cartItem.item.name,

        quantity:
          cartItem.quantity,

        price:
          getDishPrice(
            cartItem.item.price
          ),
      }));

    const order = {
      id: orderId,

      reservationId:
        reservation?.id ?? null,

      customerName:
        reservation?.name ?? "",

      email:
        reservation?.email ?? "",

      phone:
        reservation?.phone ?? "",

      date:
        reservation?.date ?? "",

      time:
        reservation?.time ?? "",

      partySize:
        reservation?.partySize ?? 0,

      items: cart,

      subtotal,

      tax,

      total,

      paymentId:
        paymentData.paymentId,

      razorpayOrderId:
        paymentData.razorpayOrderId ??
        null,

      paymentStatus:
        paymentData.paymentStatus,

      paymentMethod:
        paymentData.paymentMethod,

      status: "confirmed",

      createdAt,
    };

    localStorage.setItem(
      "ember-saffron-order",
      JSON.stringify(order)
    );

    if (
      reservation?.email &&
      reservation.email.trim()
    ) {
      const emailAddress =
        reservation.email.trim();

      const emailSent =
        await sendConfirmationEmail({
          email: emailAddress,

          customer_name:
            reservation.name ||
            "Guest",

          order_id:
            orderId,

          payment_method:
            paymentData.paymentMethod,

          reservation_date:
            reservation.date ||
            "N/A",

          reservation_time:
            reservation.time ||
            "N/A",

          guests:
            String(
              reservation.partySize ??
                0
            ),

          dishes:
            emailDishes,

          subtotal:
            `₹${subtotal.toFixed(2)}`,

          tax:
            `₹${tax.toFixed(2)}`,

          total_amount:
            formattedTotal,
        });

      if (emailSent) {
        setEmailNoticeAddress(
          emailAddress
        );

        setShowEmailNotice(true);
      }
    } else {
      console.warn(
        "No customer email found. Confirmation email was not sent."
      );
    }

    localStorage.removeItem(
      "ember-saffron-cart"
    );

    setConfirmedOrder({
      orderId,

      paymentMethod:
        paymentData.paymentMethod,

      dateTime:
        formattedDateTime,

      totalAmount:
        formattedTotal,
    });

    setCart([]);

    setIsPaying(false);

    setShowPaymentModal(false);

    setPaymentMethod(null);

    setCardProcessing(false);

    setOrderPlaced(true);
  }

  async function verifyPayment(
    response: RazorpayResponse,
    razorpayOrderId: string
  ) {
    try {
      const verifyResponse =
        await fetch(
          "/api/razorpay/verify",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              razorpay_order_id:
                response.razorpay_order_id,

              razorpay_payment_id:
                response.razorpay_payment_id,

              razorpay_signature:
                response.razorpay_signature,

              serverOrderId:
                razorpayOrderId,
            }),
          }
        );

      const result =
        await verifyResponse.json();

      if (
        !verifyResponse.ok ||
        !result.success ||
        !result.verified
      ) {
        throw new Error(
          result.error ||
            "Payment verification failed."
        );
      }

      await completeLocalOrder({
        paymentId:
          response.razorpay_payment_id,

        razorpayOrderId:
          response.razorpay_order_id,

        paymentStatus:
          "verified",

        paymentMethod:
          "Razorpay",
      });
    } catch (error) {
      console.error(
        "Payment verification error:",
        error
      );

      setIsPaying(false);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Payment verification failed."
      );
    }
  }

  async function startRazorpayPayment() {
    setErrorMessage("");

    if (!reservation) {
      setErrorMessage(
        "Your reservation could not be found. Please reserve a table first."
      );

      return;
    }

    if (cart.length === 0) {
      setErrorMessage(
        "Your order is empty."
      );

      return;
    }

    if (
      !Number.isFinite(total) ||
      total <= 0
    ) {
      setErrorMessage(
        "Invalid order amount."
      );

      return;
    }

    if (
      typeof window.Razorpay !==
      "function"
    ) {
      setErrorMessage(
        "Razorpay is still loading. Please try again."
      );

      return;
    }

    setIsPaying(true);

    try {
      const orderResponse =
        await fetch(
          "/api/razorpay/create-order",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              amount: total,
            }),
          }
        );

      const orderData =
        await orderResponse.json();

      if (
        !orderResponse.ok ||
        !orderData.success
      ) {
        throw new Error(
          orderData.error ||
            "Unable to create Razorpay order."
        );
      }

      const options: RazorpayOptions = {
        key:
          orderData.keyId,

        amount:
          orderData.amount,

        currency:
          orderData.currency,

        name:
          "Ember & Saffron",

        description:
          "Dishes for your reserved table",

        order_id:
          orderData.orderId,

        prefill: {
          name:
            reservation.name,

          email:
            reservation.email ??
            "",

          contact:
            reservation.phone ??
            "",
        },

        notes: {
          reservation_date:
            reservation.date,

          reservation_time:
            reservation.time,

          guest_count:
            String(
              reservation.partySize
            ),
        },

        theme: {
          color: "#c5a880",
        },

        handler: async (
          response
        ) => {
          await verifyPayment(
            response,
            orderData.orderId
          );
        },

        modal: {
          ondismiss: () => {
            setIsPaying(false);

            setErrorMessage(
              "Payment was cancelled. Your table reservation is still active."
            );
          },
        },
      };

      const razorpay =
        new window.Razorpay(
          options
        );

      razorpay.open();
    } catch (error) {
      console.error(
        "Unable to start Razorpay:",
        error
      );

      setIsPaying(false);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to start payment."
      );
    }
  }

  function openPaymentModal() {
    setErrorMessage("");

    setCardError("");

    setShowEmailNotice(false);

    setPaymentMethod(null);

    setShowPaymentModal(true);
  }

  function handleCardNumberChange(
    value: string
  ) {
    const numbersOnly =
      value.replace(/\D/g, "");

    const limited =
      numbersOnly.slice(0, 16);

    const formatted =
      limited
        .replace(
          /(.{4})/g,
          "$1 "
        )
        .trim();

    setCardNumber(formatted);
  }

  function processDummyCardPayment() {
    setCardError("");

    const cleanCardNumber =
      cardNumber.replace(
        /\s/g,
        ""
      );

    if (
      cleanCardNumber.length !== 16
    ) {
      setCardError(
        "Please enter a valid 16-digit card number."
      );

      return;
    }

    if (
      cardHolder.trim().length < 2
    ) {
      setCardError(
        "Please enter the card holder name."
      );

      return;
    }

    if (!expiryMonth) {
      setCardError(
        "Please select the expiry month."
      );

      return;
    }

    if (!expiryYear) {
      setCardError(
        "Please select the expiry year."
      );

      return;
    }

    if (cvv.length !== 3) {
      setCardError(
        "Please enter a valid 3-digit CVV."
      );

      return;
    }

    setCardProcessing(true);

    setTimeout(async () => {
      await completeLocalOrder({
        paymentId:
          `CARD-DEMO-${Date.now()}`,

        paymentStatus:
          "demo",

        paymentMethod:
          "Card (Demo)",
      });
    }, 1200);
  }

  if (!mounted) {
    return (
      <main className="min-h-screen bg-void pt-40 pb-28">
        <div className="container-page text-center">
          <p className="text-smoke">
            Loading checkout...
          </p>
        </div>
      </main>
    );
  }

  if (
    orderPlaced &&
    confirmedOrder
  ) {
    return (
      <main className="relative min-h-screen bg-void px-4 pt-32 pb-28">
        {showEmailNotice && (
          <div
            role="status"
            aria-live="polite"
            className="fixed left-1/2 top-6 z-200 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-saffron/40 bg-char px-5 py-4 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron text-void">
                ✓
              </div>

              <div className="min-w-0">
                <p className="font-semibold text-bone">
                  Email notification sent
                </p>

                <p className="mt-1 text-sm leading-5 text-smoke">
                  Your confirmation has
                  been sent to{" "}
                  {emailNoticeAddress}.
                  Please check your
                  inbox.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowEmailNotice(
                    false
                  )
                }
                className="ml-auto shrink-0 text-smoke transition hover:text-saffron"
                aria-label="Close notification"
              >
                <X size={17} />
              </button>
            </div>
          </div>
        )}

        <div className="container-page">
          <div className="mx-auto flex max-w-sm flex-col items-center">
            <OrderConfirmationCard
              orderId={
                confirmedOrder.orderId
              }

              paymentMethod={
                confirmedOrder.paymentMethod
              }

              dateTime={
                confirmedOrder.dateTime
              }

              totalAmount={
                confirmedOrder.totalAmount
              }

              title="Your order has been successfully submitted"

              buttonText="Back to home"

              onGoToAccount={() => {
                localStorage.removeItem(
                  "ember-saffron-reservation"
                );

                localStorage.removeItem(
                  "ember-saffron-order"
                );

                localStorage.removeItem(
                  "ember-saffron-cart"
                );

                window.location.href =
                  "/";
              }}
            />

            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(
                  "ember-saffron-reservation"
                );

                localStorage.removeItem(
                  "ember-saffron-order"
                );

                localStorage.removeItem(
                  "ember-saffron-cart"
                );

                window.location.href =
                  "/reservations";
              }}
              className="mt-4 w-full rounded-full border border-saffron/50 px-6 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-saffron transition-all duration-300 hover:bg-saffron hover:text-void"
            >
              Make Another Reservation
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!reservation) {
    return (
      <main className="min-h-screen bg-void pt-40 pb-28">
        <div className="container-page">
          <div className="mx-auto max-w-xl rounded-3xl border border-hairline bg-char p-8 text-center">
            <ShoppingBag
              size={42}
              className="mx-auto mb-5 text-saffron"
            />

            <h1 className="font-display text-3xl text-bone">
              No active reservation
            </h1>

            <p className="mt-4 text-sm leading-7 text-smoke">
              Please reserve a table
              first.
            </p>

            <Link
              href="/reservations/book"
              className="mt-7 inline-flex rounded-full bg-saffron px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-void transition-all hover:bg-saffron-bright"
            >
              Reserve a table
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-void pt-40 pb-28">
        <div className="container-page">
          <div className="mx-auto max-w-xl rounded-3xl border border-hairline bg-char p-8 text-center">
            <ShoppingBag
              size={42}
              className="mx-auto mb-5 text-saffron"
            />

            <h1 className="font-display text-3xl text-bone">
              Your order is empty
            </h1>

            <p className="mt-4 text-sm leading-7 text-smoke">
              Choose some dishes from
              our menu and have them
              served at your reserved
              table.
            </p>

            <Link
              href="/menu"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-saffron px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-void transition-all hover:bg-saffron-bright"
            >
              <ArrowLeft size={15} />
              Back to menu
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-void pt-32 pb-32">
      <div className="container-page">
        <div className="mx-auto mb-12 max-w-5xl">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-smoke transition-colors hover:text-saffron"
          >
            <ArrowLeft size={14} />
            Back to menu
          </Link>

          <div className="mt-8">
            <span className="eyebrow">
              Final step
            </span>

            <h1 className="mt-4 font-display text-5xl text-bone md:text-6xl">
              Complete your order
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-smoke">
              Your table is already
              reserved. These dishes
              will be served at your
              existing reservation.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="mx-auto mb-8 max-w-5xl rounded-2xl border border-ember/40 bg-ember/10 px-5 py-4 text-sm text-bone">
            {errorMessage}
          </div>
        )}

        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl border border-hairline bg-char p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <ShoppingBag
                size={20}
                className="text-saffron"
              />

              <h2 className="font-display text-2xl text-bone">
                Your dishes
              </h2>
            </div>

            <div className="mt-7 space-y-4">
              {cart.map(
                (cartItem) => (
                  <div
                    key={
                      cartItem.item.id
                    }
                    className="rounded-2xl border border-hairline bg-void/30 p-5"
                  >
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <h3 className="font-display text-xl text-bone">
                          {
                            cartItem.item
                              .name
                          }
                        </h3>

                        <p className="mt-1 text-sm text-smoke">
                          ₹
                          {getDishPrice(
                            cartItem.item
                              .price
                          ).toFixed(2)}{" "}
                          each
                        </p>
                      </div>

                      <span className="font-display text-lg text-saffron">
                        ₹
                        {(
                          getDishPrice(
                            cartItem.item
                              .price
                          ) *
                          cartItem.quantity
                        ).toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            cartItem.item
                              .id,
                            -1
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-saffron transition-all hover:bg-saffron hover:text-void"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="min-w-8 text-center text-sm font-semibold text-bone">
                        {
                          cartItem.quantity
                        }
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            cartItem.item
                              .id,
                            1
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-saffron transition-all hover:bg-saffron hover:text-void"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-saffron/30 bg-char p-6">
              <span className="eyebrow">
                Existing reservation
              </span>

              <h2 className="mt-4 font-display text-2xl text-bone">
                {reservation.name}
              </h2>

              <div className="mt-5 space-y-2 text-sm text-smoke">
                <p>
                  <span className="text-bone">
                    Date:
                  </span>{" "}
                  {reservation.date}
                </p>

                <p>
                  <span className="text-bone">
                    Time:
                  </span>{" "}
                  {reservation.time}
                </p>

                <p>
                  <span className="text-bone">
                    Guests:
                  </span>{" "}
                  {
                    reservation.partySize
                  }
                </p>
              </div>

              <div className="mt-5 border-t border-hairline pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron">
                  Serving note
                </p>

                <p className="mt-2 text-sm leading-6 text-smoke">
                  Your dishes will be
                  served at this reserved
                  table.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-hairline bg-char p-6">
              <h2 className="font-display text-2xl text-bone">
                Order summary
              </h2>

              <div className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between text-smoke">
                  <span>
                    Subtotal
                  </span>

                  <span>
                    ₹
                    {subtotal.toFixed(
                      2
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-smoke">
                  <span>
                    Tax
                  </span>

                  <span>
                    ₹
                    {tax.toFixed(2)}
                  </span>
                </div>

                <div className="my-4 h-px bg-hairline" />

                <div className="flex items-center justify-between">
                  <span className="font-semibold text-bone">
                    Total
                  </span>

                  <span className="font-display text-2xl text-saffron">
                    ₹
                    {total.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={
                  openPaymentModal
                }
                disabled={isPaying}
                className="mt-7 flex w-full items-center justify-center gap-3 rounded-full bg-saffron px-6 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-void transition-all duration-300 hover:scale-[1.02] hover:bg-saffron-bright disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CreditCard
                  size={16}
                />

                Pay & Place Order
              </button>

              <p className="mt-4 text-center text-[11px] leading-5 text-smoke">
                Choose your preferred
                payment method. Your
                dishes will be served at
                your reserved table.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-hairline bg-char p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => {
                if (
                  !cardProcessing
                ) {
                  setShowPaymentModal(
                    false
                  );

                  setPaymentMethod(
                    null
                  );

                  setCardError("");
                }
              }}
              disabled={
                cardProcessing
              }
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-smoke transition hover:border-saffron hover:text-saffron disabled:opacity-40"
            >
              <X size={17} />
            </button>

            {!paymentMethod && (
              <>
                <div className="pr-10">
                  <span className="eyebrow">
                    Secure checkout
                  </span>

                  <h2 className="mt-4 font-display text-3xl text-bone">
                    Choose payment
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-smoke">
                    Select how you would
                    like to pay for your
                    dishes.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod(
                      "razorpay"
                    );

                    setShowPaymentModal(
                      false
                    );

                    startRazorpayPayment();
                  }}
                  className="mt-8 flex w-full items-center justify-between rounded-2xl border border-hairline bg-void/50 p-5 text-left transition-all duration-300 hover:border-saffron/60 hover:bg-void"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-saffron text-void">
                      <CreditCard
                        size={21}
                      />
                    </div>

                    <div>
                      <h3 className="font-semibold text-bone">
                        Pay with Razorpay
                      </h3>

                      <p className="mt-1 text-xs text-smoke">
                        UPI, Card, Net
                        Banking & more
                      </p>
                    </div>
                  </div>

                  <span className="text-saffron">
                    →
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod(
                      "card"
                    );

                    setCardError("");
                  }}
                  className="mt-4 flex w-full items-center justify-between rounded-2xl border border-hairline bg-void/50 p-5 text-left transition-all duration-300 hover:border-saffron/60 hover:bg-void"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-saffron/40 bg-saffron/10 text-saffron">
                      <CreditCard
                        size={21}
                      />
                    </div>

                    <div>
                      <h3 className="font-semibold text-bone">
                        Pay by Card
                      </h3>

                      <p className="mt-1 text-xs text-smoke">
                        Demo card payment
                      </p>
                    </div>
                  </div>

                  <span className="text-saffron">
                    →
                  </span>
                </button>

                <p className="mt-5 text-center text-[10px] uppercase tracking-[0.12em] text-smoke">
                  Demo card payments do
                  not charge real money.
                </p>
              </>
            )}

            {paymentMethod ===
              "card" && (
              <>
                <div className="pr-10">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod(
                        null
                      );

                      setCardError("");
                    }}
                    className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-smoke hover:text-saffron"
                  >
                    ← Choose another
                    method
                  </button>

                  <span className="eyebrow">
                    Card payment
                  </span>

                  <h2 className="mt-4 font-display text-3xl text-bone">
                    Pay by card
                  </h2>
                </div>

                <div className="relative mt-7 h-48 overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-slate-800 via-slate-900 to-black p-6 shadow-xl">
                  <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-fuchsia-500/20 blur-2xl" />

                  <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-blue-500/20 blur-2xl" />

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        CreditCard
                      </span>

                      <div className="flex">
                        <div className="h-7 w-7 rounded-full bg-red-500/90" />

                        <div className="-ml-3 h-7 w-7 rounded-full bg-orange-400/90" />
                      </div>
                    </div>

                    <p className="mt-8 font-mono text-lg tracking-widest text-white">
                      {cardNumber ||
                        "#### #### #### ####"}
                    </p>

                    <div className="mt-5 flex items-end justify-between">
                      <div>
                        <p className="text-[9px] uppercase text-white/60">
                          Card Holder
                        </p>

                        <p className="mt-1 text-sm uppercase text-white">
                          {cardHolder ||
                            "CARD HOLDER"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[9px] uppercase text-white/60">
                          Expires
                        </p>

                        <p className="mt-1 text-sm text-white">
                          {expiryMonth &&
                          expiryYear
                            ? `${expiryMonth}/${expiryYear}`
                            : "MM/YY"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <label className="text-xs font-semibold uppercase tracking-[0.12em] text-smoke">
                    Card Number
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={cardNumber}
                    onChange={(e) =>
                      handleCardNumberChange(
                        e.target.value
                      )
                    }
                    placeholder="1234 5678 9012 3456"
                    className="mt-2 w-full rounded-xl border border-hairline bg-void px-4 py-3.5 text-sm text-bone outline-none transition focus:border-saffron"
                  />
                </div>

                <div className="mt-5">
                  <label className="text-xs font-semibold uppercase tracking-[0.12em] text-smoke">
                    Card Holder
                  </label>

                  <input
                    type="text"
                    autoComplete="off"
                    value={cardHolder}
                    onChange={(e) =>
                      setCardHolder(
                        e.target.value
                      )
                    }
                    placeholder="YOUR NAME"
                    className="mt-2 w-full rounded-xl border border-hairline bg-void px-4 py-3.5 text-sm uppercase text-bone outline-none transition focus:border-saffron"
                  />
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-widest text-smoke">
                      Month
                    </label>

                    <select
                      value={
                        expiryMonth
                      }
                      onChange={(e) =>
                        setExpiryMonth(
                          e.target.value
                        )
                      }
                      className="mt-2 w-full rounded-xl border border-hairline bg-void px-3 py-3.5 text-sm text-bone outline-none focus:border-saffron"
                    >
                      <option value="">
                        Month
                      </option>

                      {Array.from(
                        {
                          length: 12,
                        },
                        (_, i) =>
                          String(
                            i + 1
                          ).padStart(
                            2,
                            "0"
                          )
                      ).map(
                        (month) => (
                          <option
                            key={month}
                            value={month}
                          >
                            {month}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-widest text-smoke">
                      Year
                    </label>

                    <select
                      value={
                        expiryYear
                      }
                      onChange={(e) =>
                        setExpiryYear(
                          e.target.value
                        )
                      }
                      className="mt-2 w-full rounded-xl border border-hairline bg-void px-3 py-3.5 text-sm text-bone outline-none focus:border-saffron"
                    >
                      <option value="">
                        Year
                      </option>

                      {Array.from(
                        {
                          length: 10,
                        },
                        (_, i) =>
                          String(
                            new Date().getFullYear() +
                              i
                          ).slice(-2)
                      ).map(
                        (year) => (
                          <option
                            key={year}
                            value={year}
                          >
                            {year}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-widest text-smoke">
                      CVV
                    </label>

                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={3}
                      value={cvv}
                      onChange={(e) =>
                        setCvv(
                          e.target.value.replace(
                            /\D/g,
                            ""
                          )
                        )
                      }
                      placeholder="***"
                      className="mt-2 w-full rounded-xl border border-hairline bg-void px-3 py-3.5 text-sm text-bone outline-none focus:border-saffron"
                    />
                  </div>
                </div>

                {cardError && (
                  <p className="mt-4 rounded-xl border border-ember/40 bg-ember/10 px-4 py-3 text-xs text-bone">
                    {cardError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={
                    processDummyCardPayment
                  }
                  disabled={
                    cardProcessing
                  }
                  className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-saffron px-6 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-void transition-all duration-300 hover:scale-[1.02] hover:bg-saffron-bright disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {cardProcessing
                    ? "Processing Demo Payment..."
                    : `Pay ₹${total.toFixed(
                        2
                      )}`}
                </button>

                <p className="mt-4 text-center text-[10px] leading-5 text-smoke">
                  This is a demo card
                  payment. No real money
                  will be charged.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}