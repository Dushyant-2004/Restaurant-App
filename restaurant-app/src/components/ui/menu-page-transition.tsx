"use client";

import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";

type MenuPageTransitionProps = {
  onComplete?: () => void;
};

export function MenuPageTransition({
  onComplete,
}: MenuPageTransitionProps) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    // Keep the intro visible for a short moment,
    // then smoothly transition into the actual menu.
    const closeTimer = window.setTimeout(() => {
      setClosing(true);
    }, 1600);

    const completeTimer = window.setTimeout(() => {
      onComplete?.();
    }, 2150);

    return () => {
      window.clearTimeout(closeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <section
      className={`menu-intro ${
        closing ? "menu-intro-closing" : ""
      }`}
      aria-label="Menu introduction"
    >
      {/* Background glow */}
      <div className="menu-intro-glow" />

      {/* Decorative circles */}
      <div className="menu-circle menu-circle-one" />
      <div className="menu-circle menu-circle-two" />

      <div className="menu-intro-content">
        {/* Eyebrow */}
        <div className="menu-eyebrow">
          <span className="menu-line" />

          <span>THE FULL MENU</span>

          <span className="menu-line" />
        </div>

        {/* Main heading */}
        <h1 className="menu-title">
          <span>Tonight&apos;s</span>{" "}
          <span className="menu-title-accent">
            offerings
          </span>
        </h1>

        {/* Description */}
        <p className="menu-description">
          Heritage Indian cooking shaped by charcoal,
          patient marinades and spices ground fresh
          for the evening.
        </p>

        {/* Vegetarian notice */}
        <div className="menu-vegetarian">
          <Leaf size={17} strokeWidth={1.7} />

          <span>
            VEGETARIAN DISHES ARE MARKED
          </span>
        </div>

        {/* Bottom statement */}
        <div className="menu-fire-line">
          <span />

          <em>Cooked over real fire</em>

          <span />
        </div>
      </div>

      <style jsx>{`
        .menu-intro {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: var(--void);
          color: var(--bone);
          opacity: 1;
          visibility: visible;
          transition:
            opacity 550ms cubic-bezier(0.76, 0, 0.24, 1),
            transform 700ms cubic-bezier(0.76, 0, 0.24, 1),
            visibility 700ms;
        }

        .menu-intro-closing {
          opacity: 0;
          transform: translateY(-35px);
          visibility: hidden;
          pointer-events: none;
        }

        .menu-intro-content {
          position: relative;
          z-index: 3;
          width: min(1100px, calc(100% - 48px));
          text-align: center;
        }

        /* =====================================================
           BACKGROUND
        ====================================================== */

        .menu-intro-glow {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 700px;
          height: 700px;
          transform: translate(-50%, -50%);
          border-radius: 9999px;
          background:
            radial-gradient(
              circle,
              rgba(197, 168, 128, 0.08) 0%,
              rgba(197, 168, 128, 0.025) 38%,
              transparent 70%
            );
          animation: menuGlow 2.5s ease-in-out infinite;
        }

        .menu-circle {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          border: 1px solid rgba(197, 168, 128, 0.15);
          border-radius: 9999px;
          pointer-events: none;
        }

        .menu-circle-one {
          width: 560px;
          height: 560px;
          animation: circlePulse 2.2s ease-in-out infinite;
        }

        .menu-circle-two {
          width: 760px;
          height: 760px;
          border-color: rgba(197, 168, 128, 0.09);
          animation: circlePulseTwo 2.6s ease-in-out infinite;
        }

        /* =====================================================
           EYEBROW
        ====================================================== */

        .menu-eyebrow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-bottom: 30px;
          color: var(--saffron);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.34em;
          opacity: 0;
          transform: translateY(15px);
          animation: revealUp 700ms
            cubic-bezier(0.22, 1, 0.36, 1)
            100ms forwards;
        }

        .menu-line {
          width: 34px;
          height: 1px;
          background: rgba(197, 168, 128, 0.55);
        }

        /* =====================================================
           TITLE
        ====================================================== */

        .menu-title {
          margin: 0;
          font-family: var(--font-display);
          font-size: clamp(58px, 8vw, 112px);
          font-weight: 400;
          line-height: 0.95;
          letter-spacing: -0.045em;
          opacity: 0;
          transform: translateY(28px);
          animation: titleReveal 900ms
            cubic-bezier(0.22, 1, 0.36, 1)
            220ms forwards;
        }

        .menu-title-accent {
          color: var(--saffron);
          font-style: italic;
        }

        /* =====================================================
           DESCRIPTION
        ====================================================== */

        .menu-description {
          max-width: 720px;
          margin: 34px auto 0;
          color: var(--smoke);
          font-size: clamp(15px, 1.5vw, 18px);
          line-height: 1.7;
          opacity: 0;
          transform: translateY(18px);
          animation: revealUp 700ms
            cubic-bezier(0.22, 1, 0.36, 1)
            450ms forwards;
        }

        /* =====================================================
           VEGETARIAN NOTICE
        ====================================================== */

        .menu-vegetarian {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-top: 38px;
          color: var(--smoke);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.22em;
          opacity: 0;
          transform: translateY(15px);
          animation: revealUp 700ms
            cubic-bezier(0.22, 1, 0.36, 1)
            650ms forwards;
        }

        .menu-vegetarian :global(svg) {
          color: #00b87a;
        }

        /* =====================================================
           FIRE STATEMENT
        ====================================================== */

        .menu-fire-line {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          margin-top: 42px;
          opacity: 0;
          transform: translateY(12px);
          animation: revealUp 700ms
            cubic-bezier(0.22, 1, 0.36, 1)
            850ms forwards;
        }

        .menu-fire-line span {
          width: 60px;
          height: 1px;
          background: rgba(197, 168, 128, 0.3);
        }

        .menu-fire-line em {
          color: var(--saffron);
          font-family: var(--font-display);
          font-size: 17px;
          font-style: italic;
        }

        /* =====================================================
           ANIMATIONS
        ====================================================== */

        @keyframes revealUp {
          from {
            opacity: 0;
            transform: translateY(15px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes titleReveal {
          from {
            opacity: 0;
            transform: translateY(28px) scale(0.97);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes menuGlow {
          0%,
          100% {
            opacity: 0.55;
            transform: translate(-50%, -50%) scale(0.94);
          }

          50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.04);
          }
        }

        @keyframes circlePulse {
          0%,
          100% {
            opacity: 0.45;
            transform: translate(-50%, -50%) scale(0.96);
          }

          50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.02);
          }
        }

        @keyframes circlePulseTwo {
          0%,
          100% {
            opacity: 0.3;
            transform: translate(-50%, -50%) scale(0.98);
          }

          50% {
            opacity: 0.75;
            transform: translate(-50%, -50%) scale(1.025);
          }
        }

        /* =====================================================
           MOBILE
        ====================================================== */

        @media (max-width: 640px) {
          .menu-intro-content {
            width: calc(100% - 32px);
          }

          .menu-eyebrow {
            gap: 10px;
            font-size: 9px;
            letter-spacing: 0.25em;
          }

          .menu-line {
            width: 22px;
          }

          .menu-title {
            font-size: clamp(48px, 15vw, 72px);
          }

          .menu-description {
            max-width: 390px;
            margin-top: 26px;
            font-size: 14px;
          }

          .menu-vegetarian {
            margin-top: 30px;
            font-size: 9px;
            letter-spacing: 0.15em;
          }

          .menu-fire-line {
            margin-top: 32px;
            gap: 12px;
          }

          .menu-fire-line span {
            width: 35px;
          }

          .menu-fire-line em {
            font-size: 15px;
          }

          .menu-circle-one {
            width: 360px;
            height: 360px;
          }

          .menu-circle-two {
            width: 500px;
            height: 500px;
          }
        }

        /* =====================================================
           REDUCED MOTION
        ====================================================== */

        @media (prefers-reduced-motion: reduce) {
          .menu-intro,
          .menu-eyebrow,
          .menu-title,
          .menu-description,
          .menu-vegetarian,
          .menu-fire-line,
          .menu-intro-glow,
          .menu-circle {
            animation: none !important;
            transition: none !important;
          }

          .menu-eyebrow,
          .menu-title,
          .menu-description,
          .menu-vegetarian,
          .menu-fire-line {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}