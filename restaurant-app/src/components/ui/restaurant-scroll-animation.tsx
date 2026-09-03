"use client";

import React, { useEffect, useRef, useState } from "react";
import { getSession } from "next-auth/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AuthFuse } from "@/components/ui/auth-fuse";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/* ============================================================
   TYPES
============================================================ */

interface RestaurantScrollAnimationProps {
  videoSrc?: string;
  posterSrc?: string;
  className?: string;
}

type IntroStage =
  | "welcome"
  | "circle"
  | "auth"
  | "finished";

/* ============================================================
   MAIN COMPONENT
============================================================ */

export function RestaurantScrollAnimation({
  videoSrc = "https://res.cloudinary.com/dsuwzuaxp/video/upload/cinematic_drone_videos_shew9q.mp4",
  posterSrc = "https://res.cloudinary.com/dsuwzuaxp/video/upload/cinematic_drone_videos_shew9q.jpg",
  className = "",
}: RestaurantScrollAnimationProps) {
  /* ==========================================================
     INTRO STATE

     We always start with "welcome".

     We DO NOT check localStorage during initial render.

     This prevents the Next.js hydration mismatch.
  ========================================================== */

  const [introStage, setIntroStage] =
    useState<IntroStage>("welcome");

  const [authChecked, setAuthChecked] =
    useState(false);

  const containerRef =
    useRef<HTMLDivElement>(null);

  const pinRef =
    useRef<HTMLDivElement>(null);

  const maskRef =
    useRef<HTMLDivElement>(null);

  const videoRef =
    useRef<HTMLVideoElement>(null);

  /* ==========================================================
     CHECK AUTHENTICATION AFTER MOUNT

     We check both:

     1. Existing Ember & Saffron local authentication
     2. Real Auth.js / Google authentication session

     localStorage is browser-only, so this runs inside useEffect.

     getSession() checks the real Auth.js session after Google
     redirects the user back to the restaurant.
  ========================================================== */

  useEffect(() => {
    let cancelled = false;

    async function checkAuthentication() {
      try {
        /* ======================================================
           CHECK EXISTING LOCAL AUTHENTICATION
        ====================================================== */

        const authenticated =
          localStorage.getItem(
            "ember-saffron-authenticated"
          );

        if (authenticated === "true") {
          if (!cancelled) {
            setIntroStage("finished");
            setAuthChecked(true);
          }

          return;
        }

        /* ======================================================
           CHECK AUTH.JS / GOOGLE SESSION
        ====================================================== */

        const session = await getSession();

        if (
          session?.user &&
          !cancelled
        ) {
          /*
           * Keep the existing local authentication flag in sync
           * with the real Google session.
           *
           * This also allows the existing restaurant intro
           * animation to work normally after Google login.
           */

          localStorage.setItem(
            "ember-saffron-authenticated",
            "true"
          );

          setIntroStage("finished");
        }
      } catch {
        /*
         * If the Auth.js session request fails, we simply
         * continue with the normal authentication screen.
         *
         * Existing local authentication is still supported.
         */
      } finally {
        if (!cancelled) {
          setAuthChecked(true);
        }
      }
    }

    checkAuthentication();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ==========================================================
     WELCOME ANIMATION

     Welcome To stays for approximately 1.9 seconds.
  ========================================================== */

  useEffect(() => {
    if (
      !authChecked ||
      introStage !== "welcome"
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIntroStage("circle");
    }, 1900);

    return () => {
      window.clearTimeout(timer);
    };
  }, [authChecked, introStage]);

  /* ==========================================================
     CIRCLE ANIMATION

     After the circle animation finishes,
     immediately show the authentication page.
  ========================================================== */

  useEffect(() => {
    if (introStage !== "circle") {
      return;
    }

    const timer = window.setTimeout(() => {
      setIntroStage("auth");
    }, 3200);

    return () => {
      window.clearTimeout(timer);
    };
  }, [introStage]);

  /* ==========================================================
     AUTHENTICATION COMPLETE

     AuthFuse calls this after successful local
     sign in / signup.

     Google authentication is handled by Auth.js and
     detected through getSession() after redirect.
  ========================================================== */

  function handleAuthenticationComplete() {
    localStorage.setItem(
      "ember-saffron-authenticated",
      "true"
    );

    setIntroStage("finished");
  }

  /* ==========================================================
     GSAP MAIN RESTAURANT ANIMATION

     This starts only after authentication.
  ========================================================== */

  useEffect(() => {
    if (
      introStage !== "finished" ||
      !containerRef.current ||
      !pinRef.current
    ) {
      return;
    }

    const video = videoRef.current;

    /* ========================================================
       START VIDEO
    ======================================================== */

    if (video) {
      video.defaultMuted = true;
      video.muted = true;

      video.play().catch(() => {
        // Browser may block autoplay.
      });
    }

    /* ========================================================
       RESPONSIVE INITIAL MASK SIZE
    ======================================================== */

    const getInitialSize = () => {
      if (typeof window === "undefined") {
        return 320;
      }

      if (window.innerWidth < 640) {
        return 220;
      }

      if (window.innerWidth < 1024) {
        return 300;
      }

      return 390;
    };

    /* ========================================================
       GSAP CONTEXT
    ======================================================== */

    const ctx = gsap.context(() => {
      const initialSize =
        getInitialSize();

      /* ======================================================
         INITIAL MASK
      ====================================================== */

      if (maskRef.current) {
        maskRef.current.style.setProperty(
          "--maskW",
          `${initialSize}px`
        );

        maskRef.current.style.webkitMaskSize =
          `${initialSize}px`;

        maskRef.current.style.maskSize =
          `${initialSize}px`;
      }

      /* ======================================================
         SCROLL TIMELINE
      ====================================================== */

      const timeline =
        gsap.timeline({
          scrollTrigger: {
            trigger:
              containerRef.current,

            start: "top top",

            end: "+=240%",

            scrub: 1,

            pin: pinRef.current,

            pinSpacing: true,

            anticipatePin: 1,

            onUpdate: (self) => {
              const progress =
                self.progress;

              const startSize =
                getInitialSize();

              const currentSize =
                startSize +
                Math.pow(
                  progress,
                  2.2
                ) *
                  4800;

              if (maskRef.current) {
                maskRef.current.style.setProperty(
                  "--maskW",
                  `${currentSize}px`
                );

                maskRef.current.style.webkitMaskSize =
                  `${currentSize}px`;

                maskRef.current.style.maskSize =
                  `${currentSize}px`;
              }
            },
          },
        });

      /* ======================================================
         VIDEO ZOOM
      ====================================================== */

      if (video) {
        timeline.to(
          video,
          {
            scale: 1.18,
            ease: "none",
          },
          0
        );
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [introStage]);

  /* ============================================================
     AUTH CHECK SCREEN

     This prevents the server and browser from rendering
     different content during hydration.

     Both initially render this same dark screen.
  ============================================================ */

  if (!authChecked) {
    return (
      <section className="fixed inset-0 z-9999 flex items-center justify-center bg-void">
        <div className="h-2 w-2 animate-pulse rounded-full bg-saffron" />
      </section>
    );
  }

  /* ============================================================
     ANIMATION 1 — WELCOME TO
  ============================================================ */

  if (introStage === "welcome") {
    return (
      <section className="fixed inset-0 z-9999 flex items-center justify-center overflow-hidden bg-void">

        {/* Background glow */}

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,106,0.12),transparent_55%)]" />

        {/* Welcome text */}

        <div className="relative z-10 flex items-center justify-center">

          <div className="welcome-animation whitespace-nowrap text-center font-display text-[16vw] leading-none tracking-[-0.06em] text-bone sm:text-8xl md:text-9xl">
            Welcome To
          </div>

        </div>

        <style jsx>{`
          .welcome-animation {
            animation:
              welcomeIn 0.7s
                cubic-bezier(
                  0.22,
                  1,
                  0.36,
                  1
                )
                forwards,
              welcomeZoom 1.1s
                cubic-bezier(
                  0.65,
                  0,
                  0.35,
                  1
                )
                0.7s forwards;
          }

          @keyframes welcomeIn {
            from {
              opacity: 0;
              transform: scale(0.72);
            }

            to {
              opacity: 1;
              transform: scale(1);
            }
          }

          @keyframes welcomeZoom {
            from {
              opacity: 1;
              transform: scale(1);
            }

            to {
              opacity: 0;
              transform: scale(4.8);
            }
          }
        `}</style>
      </section>
    );
  }

  /* ============================================================
     ANIMATION 2 — HAND DRAWN CIRCLE
  ============================================================ */

  if (introStage === "circle") {
    return (
      <section className="fixed inset-0 z-9999 flex items-center justify-center overflow-hidden bg-void">

        {/* Background glow */}

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,106,0.1),transparent_58%)]" />

        {/* ====================================================
            HAND DRAWN CIRCLE
        ==================================================== */}

        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1200 600"
          className="absolute h-[70%] w-[110%] max-w-350"
        >
          <path
            d="M 950 90
               C 1250 300, 1050 480, 600 520
               C 250 520, 150 480, 150 300
               C 150 120, 350 80, 600 80
               C 850 80, 950 180, 950 180"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            className="circle-draw text-saffron"
          />
        </svg>

        {/* ====================================================
            TEXT INSIDE CIRCLE
        ==================================================== */}

        <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center">

          <span className="circle-eyebrow eyebrow mb-5">
            Ember &amp; Saffron
          </span>

          <h1 className="circle-title font-display text-5xl leading-none text-bone sm:text-7xl md:text-8xl">
            Cooked over
            <br />
            <span className="italic text-saffron">
              real fire.
            </span>
          </h1>

        </div>

        <style jsx>{`
          .circle-draw {
            stroke-dasharray: 1;
            stroke-dashoffset: 1;
            animation:
              drawCircle 1.7s
                cubic-bezier(
                  0.43,
                  0.13,
                  0.23,
                  0.96
                )
                forwards;
          }

          .circle-eyebrow {
            opacity: 0;
            animation:
              fadeText 0.55s
                ease-out
                0.65s
                forwards;
          }

          .circle-title {
            opacity: 0;
            transform: translateY(15px);
            animation:
              circleTitleIn 0.7s
                cubic-bezier(
                  0.22,
                  1,
                  0.36,
                  1
                )
                0.75s
                forwards;
          }

          @keyframes drawCircle {
            from {
              stroke-dashoffset: 1;
            }

            to {
              stroke-dashoffset: 0;
            }
          }

          @keyframes fadeText {
            from {
              opacity: 0;
            }

            to {
              opacity: 1;
            }
          }

          @keyframes circleTitleIn {
            from {
              opacity: 0;
              transform: translateY(15px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </section>
    );
  }

  /* ============================================================
     AUTHENTICATION SCREEN

     This appears immediately after the circle animation.
  ============================================================ */

  if (introStage === "auth") {
    return (
      <div className="fixed inset-0 z-9999 overflow-auto bg-void">
        <AuthFuse
          onAuthenticated={
            handleAuthenticationComplete
          }
        />
      </div>
    );
  }

  /* ============================================================
     MAIN RESTAURANT WEBSITE
  ============================================================ */

  return (
    <div
      className={`w-full overflow-x-hidden bg-void text-bone ${className}`}
    >

      {/* ======================================================
          MAIN HERO
      ====================================================== */}

      <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-void px-6 py-16 text-center md:px-12">

        {/* Background glow */}

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,106,0.12),transparent_55%)]" />

        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">

          <span className="eyebrow mb-7">
            Ember &amp; Saffron
          </span>

          <h1 className="font-display text-[13vw] leading-[0.88] tracking-[-0.04em] text-bone sm:text-7xl md:text-8xl lg:text-[7.5rem]">
            Cooked over
            <br />
            <span className="italic text-saffron">
              real fire.
            </span>
          </h1>

          <p className="mt-8 max-w-2xl text-sm leading-relaxed text-smoke sm:text-base">
            Heritage Indian cooking shaped by
            charcoal, tandoor heat and
            hand-ground spice.
          </p>

          <div className="mt-14 flex flex-col items-center gap-3">

            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-saffron">
              Scroll to enter
            </span>

            <div className="h-12 w-px bg-linear-to-b from-saffron to-transparent" />

          </div>

        </div>
      </section>

      {/* ======================================================
          CINEMATIC SCROLL ANIMATION
      ====================================================== */}

      <div
        ref={containerRef}
        className="relative w-full bg-void"
        style={{
          minHeight: "340vh",
        }}
      >

        <div
          ref={pinRef}
          className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-void"
        >

          {/* ==================================================
              CORNER MARKS
          ================================================== */}

          <div className="pointer-events-none absolute left-5 top-5 z-30 h-5 w-5 text-saffron">
            <CornerMark />
          </div>

          <div className="pointer-events-none absolute right-5 top-5 z-30 h-5 w-5 rotate-90 text-saffron">
            <CornerMark />
          </div>

          <div className="pointer-events-none absolute bottom-5 left-5 z-30 h-5 w-5 -rotate-90 text-saffron">
            <CornerMark />
          </div>

          <div className="pointer-events-none absolute bottom-5 right-5 z-30 h-5 w-5 rotate-180 text-saffron">
            <CornerMark />
          </div>

          {/* ==================================================
              BACKGROUND WORD
          ================================================== */}

          <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-[0.035]">
            <span className="whitespace-nowrap font-display text-[20vw] tracking-tighter text-bone">
              SAFFRON
            </span>
          </div>

          {/* ==================================================
              VIDEO MASK
          ================================================== */}

          <div className="absolute inset-0 z-10 flex h-full w-full items-center justify-center">

            <div
              ref={maskRef}
              className="relative flex h-full w-full items-center justify-center overflow-hidden"
              style={{
                WebkitMaskImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 121 90'><path d='M94.5 14.6 C101.8 21.8 109.5 28.5 117.2 35.4 C117.5 35.7 118.1 36.2 118.4 36.5 C118.5 36.6 118.5 36.8 118.6 36.9 C118.6 36.9 118.8 36.8 118.9 36.9 C119.6 37.3 120.3 38.3 121 38.7 C119.3 40.2 117.3 41.5 115.2 42.5 C111.7 51.5 106.6 60.2 101.1 68 C97.8 72.6 94.5 77 89.9 80.2 C83.5 84.7 75.4 87.7 67.8 88.9 C66.8 89.1 65.8 89.1 64.8 89.4 L64.8 89 C63.6 89.5 62.5 89.7 61.4 89.8 C54.7 90.3 47.7 90 41.4 87.6 C35.9 85.6 31.1 82 26.5 78.3 C20 72.5 13.7 65.2 8.9 57 C4.9 50.3 2.2 43.2 5.3 35.4 C8.9 26.3 16.9 19.7 22.6 15 C29.5 5.1 41.5 -0.3 51.9 8.3 C52.6 8.9 53.4 9.9 54 10.3 C55.9 4.5 61.7 1 67.5 0.2 C73.8 -0.7 80.8 1.3 85.6 5.6 C88.6 8.3 91.5 11.7 94.5 14.6 Z' fill='black'/></svg>")`,

                maskImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 121 90'><path d='M94.5 14.6 C101.8 21.8 109.5 28.5 117.2 35.4 C117.5 35.7 118.1 36.2 118.4 36.5 C118.5 36.6 118.5 36.8 118.6 36.9 C118.6 36.9 118.8 36.8 118.9 36.9 C119.6 37.3 120.3 38.3 121 38.7 C119.3 40.2 117.3 41.5 115.2 42.5 C111.7 51.5 106.6 60.2 101.1 68 C97.8 72.6 94.5 77 89.9 80.2 C83.5 84.7 75.4 87.7 67.8 88.9 C66.8 89.1 65.8 89.1 64.8 89.4 L64.8 89 C63.6 89.5 62.5 89.7 61.4 89.8 C54.7 90.3 47.7 90 41.4 87.6 C35.9 85.6 31.1 82 26.5 78.3 C20 72.5 13.7 65.2 8.9 57 C4.9 50.3 2.2 43.2 5.3 35.4 C8.9 26.3 16.9 19.7 22.6 15 C29.5 5.1 41.5 -0.3 51.9 8.3 C52.6 8.9 53.4 9.9 54 10.3 C55.9 4.5 61.7 1 67.5 0.2 C73.8 -0.7 80.8 1.3 85.6 5.6 C88.6 8.3 91.5 11.7 94.5 14.6 Z' fill='black'/></svg>")`,

                WebkitMaskPosition:
                  "50% 50%",

                maskPosition:
                  "50% 50%",

                WebkitMaskRepeat:
                  "no-repeat",

                maskRepeat:
                  "no-repeat",

                WebkitMaskSize:
                  "var(--maskW, 390px)",

                maskSize:
                  "var(--maskW, 390px)",
              }}
            >

              <video
                ref={videoRef}
                className="h-full w-full object-cover will-change-transform"
                loop
                muted
                playsInline
                autoPlay
                preload="auto"
                poster={posterSrc}
              >
                <source
                  src={videoSrc}
                  type="video/mp4"
                />
              </video>

            </div>
          </div>

          {/* ==================================================
              CENTER TEXT
          ================================================== */}

          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center text-center">

            <div className="max-w-md px-6">

              <span className="mb-4 block text-[10px] font-semibold uppercase tracking-[0.3em] text-bone/80">
                Live-Fire Kitchen
              </span>

              <h2 className="font-display text-4xl leading-none text-bone sm:text-6xl">
                Ember
                <span className="italic text-saffron">
                  {" "}
                  &amp; Saffron
                </span>
              </h2>

            </div>

          </div>

          {/* Scroll label */}

          <div className="absolute bottom-7 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.25em] text-bone/70">
            Scroll · Discover the kitchen
          </div>

        </div>
      </div>

      {/* ======================================================
          FINAL SECTION
      ====================================================== */}

      <section className="relative flex min-h-screen w-full flex-col items-center justify-center bg-void px-6 py-16 text-center">

        <div className="mx-auto flex w-full max-w-5xl flex-col items-center">

          <span className="eyebrow mb-7">
            The journey continues
          </span>

          <h2 className="font-display text-[11vw] leading-[0.9] tracking-[-0.04em] text-bone sm:text-7xl md:text-8xl">
            Come hungry.
            <br />
            <span className="italic text-saffron">
              Leave unrushed.
            </span>
          </h2>

          <p className="mt-8 max-w-lg text-sm leading-relaxed text-smoke sm:text-base">
            The tandoor does not forgive
            impatience. Neither do we.
          </p>

          <div className="mt-10">

            <a
              href="/reservations/book"
              className="inline-flex rounded-full bg-saffron px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-void transition-transform hover:scale-[1.03]"
            >
              Reserve a table
            </a>

          </div>

        </div>
      </section>
    </div>
  );
}

/* ============================================================
   CORNER MARK
============================================================ */

function CornerMark() {
  return (
    <svg
      viewBox="0 0 10 10"
      fill="none"
      className="h-full w-full"
    >
      <path
        d="M10 0V1H1V10H0V0H10Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default RestaurantScrollAnimation;