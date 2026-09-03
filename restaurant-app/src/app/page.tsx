import Link from "next/link";
import Image from "next/image";
import { Flame, Clock, MapPin } from "lucide-react";

import {
  CoverFlowCarousel,
  CarouselItem,
} from "@/components/ui/coverflow-carousel";

import { RestaurantScrollAnimation } from "@/components/ui/restaurant-scroll-animation";

import {
  getFeaturedMenuItems,
  getAllMenuItems,
} from "@/lib/menu";

export default async function HomePage() {
  const [featured, allItems] = await Promise.all([
    getFeaturedMenuItems(),
    getAllMenuItems(),
  ]);

  const carouselItems: CarouselItem[] = featured.map((item) => ({
    tag: item.tag ?? undefined,
    titleLine1: item.name.toUpperCase(),
    titleLine2: item.category.toUpperCase(),
    desc: item.description,
    img: item.image,
    ctaText: "View Menu",
    ctaUrl: "/menu",
  }));

  const previewCategories = Array.from(
    new Set(allItems.map((i) => i.category))
  ).slice(0, 4);

  return (
    <>
      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="relative flex min-h-screen items-end overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1800&auto=format&fit=crop&q=80"
            alt="Live tandoor flame lighting a dark dining room"
            fill
            priority
            className="object-cover opacity-45"
          />

          <div className="absolute inset-0 bg-linear-to-t from-void via-void/70 to-void/20" />

          <div className="absolute inset-0 bg-linear-to-r from-void/60 via-transparent to-transparent" />
        </div>

        {/* Animated Hero */}
        <RestaurantScrollAnimation />

        {/* Hero Information Bar */}
        <div className="absolute inset-x-0 bottom-0 z-20 border-t border-hairline bg-void/60 backdrop-blur-sm">
          <div className="container-page flex flex-wrap gap-x-10 gap-y-2 py-4 text-xs uppercase tracking-[0.14em] text-smoke">
            <span className="flex items-center gap-2">
              <Clock size={14} className="text-saffron" />
              Open nightly from 5:30pm
            </span>

            <span className="flex items-center gap-2">
              <MapPin size={14} className="text-saffron" />
              Hisar, Haryana
            </span>

            <span className="flex items-center gap-2">
              <Flame size={14} className="text-saffron" />
              Charcoal tandoor, since day one
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================
          BEST SELLERS — COVERFLOW CAROUSEL
      ========================================================= */}

      <CoverFlowCarousel
        items={carouselItems}
        sectionLabel="FROM THE TANDOOR"
        autoplay
        autoplayDelay={5000}
      />

      {/* =========================================================
          STORY
      ========================================================= */}

      <section id="story" className="py-28 md:py-36">
        <div className="container-page grid gap-14 md:grid-cols-2 md:items-center">
          <div className="relative aspect-4/5 overflow-hidden rounded-2xl border border-hairline">
            <Image
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80"
              alt="Chef tending the charcoal tandoor"
              fill
              className="object-cover"
            />
          </div>

          <div>
            <span className="eyebrow mb-6 block">
              Our story
            </span>

            <h2 className="mb-6 font-display text-4xl leading-tight text-bone md:text-5xl">
              A kitchen that never{" "}
              <span className="italic text-saffron">
                rushes the fire.
              </span>
            </h2>

            <p className="mb-5 leading-relaxed text-smoke">
              Every dish that leaves our kitchen passes through the same
              charcoal tandoor our founder built by hand — no shortcuts, no
              gas flame standing in for the real thing. Spice is ground fresh
              each morning; marinades rest for a full day before they ever see
              heat.
            </p>

            <p className="mb-8 leading-relaxed text-smoke">
              It&apos;s a slower way to cook. We think it&apos;s the only way
              that respects where these recipes came from.
            </p>

            <blockquote className="border-l-2 border-saffron pl-6 font-display text-xl italic text-bone/90">
              &quot;The tandoor doesn&apos;t forgive impatience. Neither do
              we.&quot;

              <footer className="mt-2 font-body text-sm not-italic text-smoke">
                — Head Chef, Ember &amp; Saffron
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* =========================================================
          MENU PREVIEW
      ========================================================= */}

      <section className="border-t border-hairline bg-char/40 py-24">
        <div className="container-page">
          <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow mb-4 block">
                The Menu
              </span>

              <h2 className="font-display text-4xl text-bone">
                A short menu, kept honest.
              </h2>
            </div>

            <Link
              href="/menu"
              className="text-sm font-semibold uppercase tracking-[0.14em] text-saffron hover:text-saffron-bright"
            >
              View full menu →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {previewCategories.map((category) => {
              const sample = allItems.find(
                (i) => i.category === category
              );

              if (!sample) {
                return null;
              }

              return (
                <Link
                  key={category}
                  href="/menu"
                  className="group relative aspect-3/4 overflow-hidden rounded-xl border border-hairline"
                >
                  <Image
                    src={sample.image}
                    alt={category}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-linear-to-t from-void via-void/40 to-transparent" />

                  <div className="absolute bottom-0 p-5">
                    <span className="font-display text-lg text-bone">
                      {category}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          RESERVATION CTA
      ========================================================= */}

      <section className="py-28">
        <div className="container-page">
          <div className="rounded-3xl border border-saffron/25 bg-linear-to-br from-char to-char-light p-12 text-center md:p-16">
            <span className="eyebrow mb-6 block">
              Tonight&apos;s table
            </span>

            <h2 className="mb-5 font-display text-4xl text-bone md:text-5xl">
              Come hungry. Leave{" "}
              <span className="italic text-saffron">
                unrushed.
              </span>
            </h2>

            <p className="mx-auto mb-8 max-w-md text-smoke">
              Tables are held for fifteen minutes past reservation time.
              Parties of eight or more, please call ahead.
            </p>

            <Link
              href="/reservations/book"
              className="inline-flex items-center gap-2 rounded-full bg-saffron px-9 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-void transition-transform hover:scale-[1.03]"
            >
              Reserve a table
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}