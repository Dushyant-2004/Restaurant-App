"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

/* ============================================================
   INSTAGRAM ICON
============================================================ */

function InstagramGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle
        cx="17.2"
        cy="6.8"
        r="1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/* ============================================================
   FACEBOOK ICON
============================================================ */

function FacebookGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path d="M15 8h-2a2 2 0 0 0-2 2v2H9v3h2v7h3v-7h2.2l.8-3H14v-1.5c0-.6.4-1 1-1h2V8z" />
    </svg>
  );
}

/* ============================================================
   INTERACTIVE FOOTER TEXT

   The text stays INSIDE the footer.

   On hover:
   - Letters spread apart
   - Gold effect follows cursor
   - Animation stays clipped inside the box
============================================================ */

function TextHoverEffect({
  text,
}: {
  text: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);

  const [cursor, setCursor] = useState({
    x: 0,
    y: 0,
  });

  const [hovered, setHovered] = useState(false);

  const [maskPosition, setMaskPosition] = useState({
    cx: "50%",
    cy: "50%",
  });

  /* ==========================================================
     CURSOR POSITION
  ========================================================== */

  useEffect(() => {
    if (!svgRef.current) return;

    const rect =
      svgRef.current.getBoundingClientRect();

    if (!rect.width || !rect.height) {
      return;
    }

    const cx =
      ((cursor.x - rect.left) /
        rect.width) *
      100;

    const cy =
      ((cursor.y - rect.top) /
        rect.height) *
      100;

    setMaskPosition({
      cx: `${cx}%`,
      cy: `${cy}%`,
    });
  }, [cursor]);

  return (
    <div className="h-full w-full overflow-hidden">
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox="0 0 1000 180"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        onMouseEnter={() =>
          setHovered(true)
        }
        onMouseLeave={() =>
          setHovered(false)
        }
        onMouseMove={(event) =>
          setCursor({
            x: event.clientX,
            y: event.clientY,
          })
        }
        className="block h-full w-full select-none overflow-hidden"
      >
        <defs>

          {/* ==================================================
              SAFFRON GRADIENT
          ================================================== */}

          <linearGradient
            id="saffronTextGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#c9a46a"
            />

            <stop
              offset="50%"
              stopColor="#f0c982"
            />

            <stop
              offset="100%"
              stopColor="#a66d32"
            />
          </linearGradient>

          {/* ==================================================
              CURSOR FOLLOWING MASK
          ================================================== */}

          <motion.radialGradient
            id="footerRevealMask"
            gradientUnits="userSpaceOnUse"
            r="22%"
            initial={{
              cx: "50%",
              cy: "50%",
            }}
            animate={maskPosition}
            transition={{
              duration: 0.15,
              ease: "easeOut",
            }}
          >
            <stop
              offset="0%"
              stopColor="white"
            />

            <stop
              offset="100%"
              stopColor="black"
            />
          </motion.radialGradient>

          <mask id="footerTextMask">
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="url(#footerRevealMask)"
            />
          </mask>
        </defs>

        {/* ======================================================
            BASE TEXT
        ====================================================== */}

        <motion.text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          stroke="currentColor"
          strokeWidth="1"
          className="fill-transparent text-bone"
          animate={{
            letterSpacing: hovered
              ? "7px"
              : "0px",
            opacity: hovered
              ? 0.3
              : 0.22,
          }}
          transition={{
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            fontSize: "82px",
            fontWeight: 700,
          }}
        >
          {text}
        </motion.text>

        {/* ======================================================
            SAFFRON TEXT

            IMPORTANT:
            Smaller spacing keeps the entire text inside
            the footer box.
        ====================================================== */}

        <motion.text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          stroke="url(#saffronTextGradient)"
          strokeWidth="1.5"
          fill="transparent"
          animate={{
            letterSpacing: hovered
              ? "7px"
              : "0px",
            scale: hovered
              ? 1.01
              : 1,
          }}
          transition={{
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            fontSize: "82px",
            fontWeight: 700,
          }}
        >
          {text}
        </motion.text>

        {/* ======================================================
            CURSOR REVEAL
        ====================================================== */}

        <motion.text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          stroke="url(#saffronTextGradient)"
          strokeWidth="2"
          fill="transparent"
          mask="url(#footerTextMask)"
          animate={{
            letterSpacing: hovered
              ? "7px"
              : "0px",
          }}
          transition={{
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            fontSize: "82px",
            fontWeight: 700,
          }}
        >
          {text}
        </motion.text>
      </svg>
    </div>
  );
}

/* ============================================================
   SITE FOOTER
============================================================ */

export function SiteFooter() {
  return (
    <footer className="relative m-4 overflow-hidden rounded-3xl border border-hairline bg-char sm:m-6">

      {/* ======================================================
          BACKGROUND GLOW
      ====================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-saffron/[0.035] blur-[120px]" />

        <div className="absolute bottom-0 left-1/2 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-saffron/[0.025] blur-[100px]" />

      </div>

      {/* ======================================================
          MAIN FOOTER CONTENT
      ====================================================== */}

      <div className="container-page relative z-10 py-16">

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">

          {/* ==================================================
              BRAND
          ================================================== */}

          <div className="md:col-span-2">

            <Link
              href="/"
              className="group inline-block"
            >
              <span className="font-display text-3xl text-bone transition-colors group-hover:text-saffron">
                Ember
                <span className="text-saffron">
                  &amp;
                </span>
                Saffron
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-smoke">
              A modern kitchen built around the
              tandoor&apos;s live fire and the slow
              patience of ground spice — heritage
              recipes, cooked without shortcuts.
            </p>

            {/* Social icons */}

            <div className="mt-6 flex gap-4">

              <a
                href="#"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-smoke transition-all hover:border-saffron hover:bg-saffron/10 hover:text-saffron"
              >
                <InstagramGlyph />
              </a>

              <a
                href="#"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-smoke transition-all hover:border-saffron hover:bg-saffron/10 hover:text-saffron"
              >
                <FacebookGlyph />
              </a>

            </div>

          </div>

          {/* ==================================================
              HOURS
          ================================================== */}

          <div>

            <h4 className="eyebrow mb-5">
              Hours
            </h4>

            <ul className="space-y-3 text-sm text-smoke">

              <li className="flex justify-between gap-6">
                <span>Mon – Thu</span>

                <span className="whitespace-nowrap text-bone/80">
                  5:30pm – 10:00pm
                </span>
              </li>

              <li className="flex justify-between gap-6">
                <span>Fri – Sat</span>

                <span className="whitespace-nowrap text-bone/80">
                  5:30pm – 11:30pm
                </span>
              </li>

              <li className="flex justify-between gap-6">
                <span>Sunday</span>

                <span className="whitespace-nowrap text-bone/80">
                  5:00pm – 9:30pm
                </span>
              </li>

            </ul>

          </div>

          {/* ==================================================
              VISIT
          ================================================== */}

          <div>

            <h4 className="eyebrow mb-5">
              Visit
            </h4>

            <address className="not-italic text-sm leading-relaxed text-smoke">

              214 Copperfield Lane
              <br />

              Bahadurgarh, Haryana
              (124507)
              <br />

              <a
                href="tel:+911662000000"
                className="mt-2 inline-block text-bone/80 transition-colors hover:text-saffron"
              >
                +91 166 200 0000
              </a>

            </address>

            <Link
              href="/reservations/book"
              className="mt-5 inline-block text-sm font-semibold text-saffron transition-colors hover:text-saffron-bright"
            >
              Reserve a table →
            </Link>

          </div>

        </div>

        {/* ====================================================
            DIVIDER
        ==================================================== */}

        <div className="my-10 h-px bg-hairline" />

        {/* ====================================================
            FOOTER NAVIGATION
        ==================================================== */}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs uppercase tracking-[0.12em] text-smoke">

          <Link
            href="/"
            className="transition-colors hover:text-saffron"
          >
            Home
          </Link>

          <Link
            href="/menu"
            className="transition-colors hover:text-saffron"
          >
            Menu
          </Link>

          <Link
            href="/reservations/book"
            className="transition-colors hover:text-saffron"
          >
            My Reservations
          </Link>

          <Link
            href="/#story"
            className="transition-colors hover:text-saffron"
          >
            Our Story
          </Link>

        </div>

      </div>

      {/* ======================================================
          LARGE EMBER & SAFFRON TEXT

          overflow-hidden is IMPORTANT.

          It prevents the animation from escaping
          outside the footer.
      ====================================================== */}

      <div className="relative z-10 h-[220px] w-full overflow-hidden px-4 sm:px-8 md:h-[250px] lg:h-[280px] lg:px-12">

        <div className="h-full w-full overflow-hidden">

          <TextHoverEffect
            text="EMBER & SAFFRON"
          />

        </div>

      </div>

      {/* ======================================================
          COPYRIGHT
      ====================================================== */}

      <div className="relative z-20 border-t border-hairline">

        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-smoke sm:flex-row">

          <span>
            © {new Date().getFullYear()} Ember &amp;
            Saffron. All rights reserved.
          </span>

          <span>
            Cooked over real fire.
          </span>

        </div>

      </div>

    </footer>
  );
}

export default SiteFooter;