// import type { Metadata } from "next";
// import { getMenuGroupedByCategory } from "@/lib/menu";
// import { MenuList } from "@/components/site/menu-list";
// import { Leaf } from "lucide-react";

// export const metadata: Metadata = {
//   title: "Menu — Ember & Saffron",
//   description:
//     "Explore Ember & Saffron's charcoal-fired Indian menu, prepared with heritage spices and patient cooking.",
// };

// /* ============================================================
//    MENU PAGE
// ============================================================ */

// export default function MenuPage() {
//   const grouped = getMenuGroupedByCategory();

//   return (
//     <main className="min-h-screen bg-void text-bone">

//       {/* ======================================================
//           MENU HERO
//       ====================================================== */}

//       <section className="relative overflow-hidden border-b border-hairline">

//         {/* Decorative glow */}

//         <div className="pointer-events-none absolute inset-0">

//           <div className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-saffron/5 blur-3xl" />

//           <div className="absolute right-[-150px] top-[150px] h-[350px] w-[350px] rounded-full bg-ember/5 blur-3xl" />

//         </div>

//         <div className="container-page relative py-36 pb-28 md:py-44">

//           <div className="mx-auto max-w-4xl text-center">

//             {/* Eyebrow */}

//             <span className="eyebrow mb-7">
//               The Full Menu
//             </span>

//             {/* Heading */}

//             <h1 className="font-display text-5xl leading-[0.95] text-bone sm:text-6xl md:text-8xl">

//               Tonight&apos;s{" "}

//               <span className="italic text-saffron">
//                 offerings
//               </span>

//             </h1>

//             {/* Description */}

//             <p className="mx-auto mt-7 max-w-2xl text-sm leading-relaxed text-smoke md:text-base">
//               Heritage Indian cooking shaped by
//               charcoal, patient marinades and spices
//               ground fresh for the evening.
//             </p>

//             {/* Vegetarian explanation */}

//             <div className="mt-8 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.12em] text-smoke">

//               <Leaf
//                 size={14}
//                 className="text-emerald-500"
//               />

//               <span>
//                 Vegetarian dishes are marked
//               </span>

//             </div>

//             {/* Decorative divider */}

//             <div className="mx-auto mt-10 flex items-center justify-center gap-4">

//               <span className="h-px w-12 bg-saffron/30" />

//               <span className="font-display text-sm italic text-saffron">
//                 Cooked over real fire
//               </span>

//               <span className="h-px w-12 bg-saffron/30" />

//             </div>

//           </div>

//         </div>

//       </section>

//       {/* ======================================================
//           MENU CONTENT
//       ====================================================== */}

//       <section className="container-page py-20 md:py-28">

//         <div className="mx-auto max-w-5xl">

//           <MenuList grouped={grouped} />

//         </div>

//       </section>

//       {/* ======================================================
//           BOTTOM RESERVATION CTA
//       ====================================================== */}

//       <section className="border-t border-hairline bg-char/40">

//         <div className="container-page py-24 text-center md:py-32">

//           <span className="eyebrow mb-6">
//             Save your seat
//           </span>

//           <h2 className="mx-auto max-w-3xl font-display text-4xl leading-tight text-bone md:text-6xl">

//             Good food deserves{" "}

//             <span className="italic text-saffron">
//               good company.
//             </span>

//           </h2>

//           <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-smoke">
//             Reserve your table and let our kitchen
//             prepare the evening properly.
//           </p>

//           <a
//             href="/reservations"
//             className="mt-9 inline-flex items-center gap-3 rounded-full bg-saffron px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-void transition-all duration-300 hover:scale-[1.03] hover:bg-saffron-bright"
//           >
//             Reserve a table

//             <span aria-hidden>
//               →
//             </span>
//           </a>

//         </div>

//       </section>

//     </main>
//   );
// }


import type { Metadata } from "next";

import { getMenuGroupedByCategory } from "@/lib/menu";
import { MenuList } from "@/components/site/menu-list";
import { MenuPageTransition } from "@/components/ui/menu-page-transition";

export const metadata: Metadata = {
  title: "Menu — Ember & Saffron",
};

export default async function MenuPage() {
  const grouped = await getMenuGroupedByCategory();

  return (
    <>
      {/* =====================================================
          MENU ENTRANCE ANIMATION

          This plays automatically whenever the Menu page
          opens and then disappears to reveal the menu.
      ====================================================== */}

      <MenuPageTransition />

      {/* =====================================================
          ACTUAL MENU PAGE

          The previous large "Tonight's offerings" hero has
          been removed from here because it is now handled by
          MenuPageTransition above.
      ====================================================== */}

      <main className="min-h-screen bg-void pt-32 pb-28">
        <div className="container-page">

          {/* Small menu heading after animation */}

          <div className="mb-14 text-center">
            <span className="eyebrow justify-center">
              Our Kitchen
            </span>

            <h1 className="mt-5 font-display text-4xl text-bone md:text-5xl">
              Choose your{" "}
              <span className="italic text-saffron">
                offering
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-smoke">
              Explore dishes prepared with charcoal,
              patient marinades, fresh-ground spices and
              the warmth of the tandoor.
            </p>
          </div>

          {/* =================================================
              MENU LIST
          ================================================== */}

          <div className="mx-auto max-w-5xl">
            <MenuList grouped={grouped} />
          </div>

        </div>
      </main>
    </>
  );
}