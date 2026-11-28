"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Flame,
  Loader2,
} from "lucide-react";

type AuthMode = "signin" | "signup";

interface AuthFuseProps {
  initialMode?: AuthMode;
  onAuthenticated?: () => void;
}

/* ==========================================================
   ROTATING RESTAURANT QUOTES
========================================================== */

const RESTAURANT_QUOTES = [
  "The tandoor doesn't forgive impatience. Neither do we.",
  "Every spice has a story. Every flame has a purpose.",
  "Slow fire. Deep flavour. Unforgettable evenings.",
  "Where heritage meets the heat of the tandoor.",
  "Good food takes time. We think it's worth it.",
];

/* ==========================================================
   AUTH FUSE
========================================================== */

export function AuthFuse({
  initialMode = "signup",
  onAuthenticated,
}: AuthFuseProps) {
  const [mode, setMode] =
    useState<AuthMode>(initialMode);

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [success, setSuccess] =
    useState(false);

  const [quoteIndex, setQuoteIndex] =
    useState(0);

  const [quoteVisible, setQuoteVisible] =
    useState(true);

  /* ==========================================================
     CHANGE QUOTE EVERY 2 SECONDS
  ========================================================== */

  useEffect(() => {
    const interval = window.setInterval(() => {
      setQuoteVisible(false);

      window.setTimeout(() => {
        setQuoteIndex(
          (current) =>
            (current + 1) %
            RESTAURANT_QUOTES.length
        );

        setQuoteVisible(true);
      }, 350);
    }, 2000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  /* ==========================================================
     CHANGE SIGN IN / SIGN UP MODE
  ========================================================== */

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
    setSuccess(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  /* ==========================================================
     LOCAL FORM AUTHENTICATION
  ========================================================== */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError(null);
    setSuccess(false);
    setLoading(true);

    const formData =
      new FormData(event.currentTarget);

    const name = String(
      formData.get("name") ?? ""
    ).trim();

    const email = String(
      formData.get("email") ?? ""
    )
      .trim()
      .toLowerCase();

    const password = String(
      formData.get("password") ?? ""
    );

    const confirmPassword = String(
      formData.get("confirmPassword") ?? ""
    );

    /* ========================================================
       VALIDATION
    ======================================================== */

    if (!email || !password) {
      setError(
        "Please enter your email and password."
      );

      setLoading(false);
      return;
    }

    if (mode === "signup") {
      if (!name) {
        setError(
          "Please enter your full name."
        );

        setLoading(false);
        return;
      }

      if (password.length < 6) {
        setError(
          "Password must contain at least 6 characters."
        );

        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setError(
          "Passwords do not match."
        );

        setLoading(false);
        return;
      }
    }

    /* ========================================================
       LOCAL DEMO AUTHENTICATION
    ======================================================== */

    try {
      /* ======================================================
         SIGN UP
      ====================================================== */

      if (mode === "signup") {
        const existingUser =
          localStorage.getItem(
            "ember-saffron-user"
          );

        if (existingUser) {
          const parsedUser =
            JSON.parse(existingUser) as {
              email?: string;
            };

          if (parsedUser.email === email) {
            throw new Error(
              "An account with this email already exists."
            );
          }
        }

        const user = {
          name,
          email,
          password,
          createdAt:
            new Date().toISOString(),
        };

        localStorage.setItem(
          "ember-saffron-user",
          JSON.stringify(user)
        );

        localStorage.setItem(
          "ember-saffron-authenticated",
          "true"
        );

        setSuccess(true);
        setLoading(false);

        onAuthenticated?.();

        return;
      }

      /* ======================================================
         SIGN IN
      ====================================================== */

      const savedUser =
        localStorage.getItem(
          "ember-saffron-user"
        );

      if (!savedUser) {
        throw new Error(
          "No account found. Please create an account first."
        );
      }

      const user =
        JSON.parse(savedUser) as {
          name?: string;
          email?: string;
          password?: string;
        };

      if (
        user.email !== email ||
        user.password !== password
      ) {
        throw new Error(
          "Incorrect email or password."
        );
      }

      localStorage.setItem(
        "ember-saffron-authenticated",
        "true"
      );

      setSuccess(true);
      setLoading(false);

      onAuthenticated?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

      setLoading(false);
    }
  }

  /* ==========================================================
     GOOGLE SIGN-IN
  ========================================================== */

  async function handleGoogleLogin() {
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      await signIn("google", {
        callbackUrl: "/?google=success",
      });
    } catch {
      setLoading(false);

      setError(
        "Unable to start Google sign-in. Please try again."
      );
    }
  }

  /* ==========================================================
     PAGE
  ========================================================== */

  return (
    <main className="relative min-h-screen overflow-hidden bg-void text-bone">

      {/* ======================================================
          BACKGROUND RESTAURANT IMAGE
      ====================================================== */}

      <div className="pointer-events-none absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=2000&auto=format&fit=crop&q=85"
          alt=""
          className="h-full w-full object-cover opacity-[0.18]"
        />

        <div className="absolute inset-0 bg-void/75" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,106,0.12),transparent_55%)]" />
      </div>

      {/* ======================================================
          BRAND
      ====================================================== */}

      <div className="absolute left-6 top-6 z-30 sm:left-10 sm:top-10">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-saffron/40 bg-saffron/10">
            <Flame
              size={17}
              className="text-saffron"
            />
          </div>

          <div>
            <p className="font-display text-lg leading-none text-bone">
              Ember &amp; Saffron
            </p>

            <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.25em] text-smoke">
              Live-Fire Kitchen
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================
          AUTH CONTAINER
      ====================================================== */}

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-24 sm:px-8">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-4xl border border-hairline bg-char/75 shadow-2xl backdrop-blur-xl lg:grid-cols-2">

          {/* ==================================================
              LEFT SIDE
          ================================================== */}

          <div className="relative hidden min-h-170 overflow-hidden lg:block">

            <img
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1400&auto=format&fit=crop&q=85"
              alt="Ember and Saffron restaurant interior"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-void/65" />

            <div className="absolute inset-0 bg-linear-to-t from-void via-void/35 to-void/20" />

            <div className="absolute left-1/2 top-1/2 h-135 w-135 -translate-x-1/2 -translate-y-1/2 rounded-full border border-saffron/25" />

            <div className="absolute left-1/2 top-1/2 h-100 w-100 -translate-x-1/2 -translate-y-1/2 rounded-full border border-saffron/15" />

            <div className="relative z-10 flex min-h-170 flex-col justify-between p-12">

              <div>
                <span className="eyebrow">
                  Welcome to
                </span>

                <h1 className="mt-7 max-w-md font-display text-6xl leading-[0.92] tracking-[-0.04em] text-bone">
                  Ember
                  <br />
                  <span className="italic text-saffron">
                    &amp; Saffron
                  </span>
                </h1>

                <p className="mt-7 max-w-sm text-sm leading-relaxed text-bone/75">
                  Heritage Indian cooking,
                  shaped by charcoal,
                  tandoor heat and
                  hand-ground spice.
                </p>
              </div>

              {/* ==================================================
                  ROTATING QUOTE
              ================================================== */}

              <div className="max-w-md border-l-2 border-saffron pl-5">

                <div
                    className={`min-h-26.25 transition-all duration-350 ease-out ${
                    quoteVisible
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-2 opacity-0"
                  }`}
                >
                  <p className="font-display text-xl italic leading-relaxed text-bone/90">
                    &quot;
                    {
                      RESTAURANT_QUOTES[
                        quoteIndex
                      ]
                    }
                    &quot;
                  </p>

                  <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-bone/60">
                    Head Chef · Ember &amp; Saffron
                  </p>
                </div>

                <div className="mt-3 flex gap-1.5">
                  {RESTAURANT_QUOTES.map(
                    (_, index) => (
                      <span
                        key={index}
                        className={`h-0.5 rounded-full transition-all duration-300 ${
                          index === quoteIndex
                            ? "w-6 bg-saffron"
                            : "w-2 bg-bone/20"
                        }`}
                      />
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ==================================================
              RIGHT SIDE
          ================================================== */}

          <div className="flex min-h-170 items-center justify-center p-6 sm:p-10 lg:p-14">

            <div className="w-full max-w-md">

              {/* Mobile heading */}

              <div className="mb-10 lg:hidden">
                <span className="eyebrow">
                  Ember &amp; Saffron
                </span>

                <h1 className="mt-4 font-display text-4xl text-bone">
                  Your table
                  <span className="italic text-saffron">
                    {" "}
                    awaits.
                  </span>
                </h1>
              </div>

              {/* ==================================================
                  FORM HEADING
              ================================================== */}

              <div className="mb-8">
                <span className="eyebrow mb-3 block">
                  {mode === "signup"
                    ? "Create your account"
                    : "Welcome back"}
                </span>

                <h2 className="font-display text-4xl leading-tight text-bone sm:text-5xl">
                  {mode === "signup"
                    ? "Join the table."
                    : "Welcome back."}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-smoke">
                  {mode === "signup"
                    ? "Create an account to manage reservations and pre-order your favourite dishes."
                    : "Sign in to manage your reservations and orders."}
                </p>
              </div>

              {/* ==================================================
                  SIGN IN / SIGN UP
              ================================================== */}

              <div className="mb-8 grid grid-cols-2 rounded-full border border-hairline bg-void/60 p-1">
                <button
                  type="button"
                  onClick={() =>
                    changeMode("signin")
                  }
                  className={`rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-all ${
                    mode === "signin"
                      ? "bg-saffron text-void"
                      : "text-smoke hover:text-bone"
                  }`}
                >
                  Sign in
                </button>

                <button
                  type="button"
                  onClick={() =>
                    changeMode("signup")
                  }
                  className={`rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-all ${
                    mode === "signup"
                      ? "bg-saffron text-void"
                      : "text-smoke hover:text-bone"
                  }`}
                >
                  Sign up
                </button>
              </div>

              {/* ==================================================
                  FORM
              ================================================== */}

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* FULL NAME */}

                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-smoke"
                    >
                      Full name
                    </label>

                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      required
                      className="auth-input"
                    />
                  </div>
                )}

                {/* EMAIL */}

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-smoke"
                  >
                    Email
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    className="auth-input"
                  />
                </div>

                {/* PASSWORD */}

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-smoke"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      autoComplete={
                        mode === "signup"
                          ? "new-password"
                          : "current-password"
                      }
                      placeholder="••••••••"
                      required
                      className="auth-input pr-12"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          (value) => !value
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-smoke transition-colors hover:text-saffron"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}

                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-smoke"
                    >
                      Confirm password
                    </label>

                    <div className="relative">
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        autoComplete="new-password"
                        placeholder="••••••••"
                        required
                        className="auth-input pr-12"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(
                            (value) => !value
                          )
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-smoke transition-colors hover:text-saffron"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* ERROR */}

                {error && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">
                    <p className="text-sm text-ember-bright">
                      {error}
                    </p>
                  </div>
                )}

                {/* SUCCESS */}

                {success && (
                  <div className="rounded-xl border border-saffron/30 bg-saffron/5 px-4 py-3">
                    <p className="text-sm text-saffron">
                      {mode === "signup"
                        ? "Account created successfully."
                        : "Signed in successfully."}{" "}
                      Entering the restaurant...
                    </p>
                  </div>
                )}

                {/* SUBMIT */}

                <button
                  type="submit"
                  disabled={loading}
                  className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-saffron px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-void transition-all hover:scale-[1.02] hover:bg-saffron-bright disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Please wait...
                    </>
                  ) : (
                    <>
                      {mode === "signup"
                        ? "Create account"
                        : "Sign in"}

                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>

              {/* ==================================================
                  DIVIDER
              ================================================== */}

              <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-hairline" />

                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-smoke">
                  or
                </span>

                <div className="h-px flex-1 bg-hairline" />
              </div>

              {/* ==================================================
                  GOOGLE
              ================================================== */}

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-full border border-hairline bg-void/40 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-bone transition-colors hover:border-saffron/50 hover:bg-saffron/5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-black">
                    G
                  </span>
                )}

                {loading
                  ? "Connecting..."
                  : "Continue with Google"}
              </button>

              <Link
                href="/admin/login"
                className="mt-5 block text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-smoke transition-colors hover:text-saffron"
              >
                Admin access
              </Link>

              <p className="mt-7 text-center text-[10px] leading-relaxed text-smoke">
                By continuing, you agree to our
                terms and acknowledge our
                privacy policy.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          INPUT STYLES
      ====================================================== */}

      <style jsx global>{`
        .auth-input {
          width: 100%;
          border: 1px solid var(--hairline);
          border-radius: 0.75rem;
          background: rgba(10, 8, 7, 0.75);
          padding: 0.85rem 1rem;
          color: var(--bone);
          font-size: 0.925rem;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .auth-input::placeholder {
          color: var(--smoke);
          opacity: 0.6;
        }

        .auth-input:focus {
          outline: none;
          border-color: var(--saffron);
          box-shadow:
            0 0 0 3px
            rgba(201, 164, 106, 0.08);
        }

        .auth-input:-webkit-autofill {
          -webkit-text-fill-color: var(--bone);
          box-shadow:
            0 0 0 1000px
            rgba(10, 8, 7, 1)
            inset;
        }
      `}</style>
    </main>
  );
}

export default AuthFuse;