"use client";

import Link from "next/link";

import {
  startTransition,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  Leaf,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";

import { MenuItem } from "@/lib/types";

/* ============================================================
   TYPES
============================================================ */

type CartItem = {
  item: MenuItem;
  quantity: number;
};

type MenuListProps = {
  grouped: Record<string, MenuItem[]>;
  initialCategory?: string;
};

/* ============================================================
   MENU LIST
============================================================ */

export function MenuList({
  grouped,
  initialCategory = "All",
}: MenuListProps) {

  const categories =
    Object.keys(grouped);

  /* ==========================================================
     READ CATEGORY FROM URL
  ========================================================== */

  function getCategoryFromUrl() {

    if (
      typeof window ===
      "undefined"
    ) {
      return initialCategory;
    }

    const params =
      new URLSearchParams(
        window.location.search
      );

    const category =
      params.get("category");

    if (!category) {
      return "All";
    }

    const decodedCategory =
      decodeURIComponent(category)
        .trim()
        .toLowerCase();

    const matchedCategory =
      categories.find(
        (categoryName) =>
          categoryName
            .trim()
            .toLowerCase() ===
          decodedCategory
      );

    return (
      matchedCategory ??
      "All"
    );
  }

  /* ==========================================================
     ACTIVE CATEGORY
  ========================================================== */

  const [
    activeCategory,
    setActiveCategory,
  ] = useState(
    initialCategory
  );

  /* ==========================================================
     CART STATE
  ========================================================== */

  const [
    cart,
    setCart,
  ] = useState<CartItem[]>([]);

  /*
    IMPORTANT:

    We wait until localStorage has been loaded before
    saving the cart.

    This prevents the first render from accidentally
    replacing an existing cart with [].
  */

  const [
    cartLoaded,
    setCartLoaded,
  ] = useState(false);

  /* ==========================================================
     LOAD CART FROM LOCAL STORAGE
  ========================================================== */

  useEffect(() => {

    try {

      const savedCart =
        localStorage.getItem(
          "ember-saffron-cart"
        );

      if (savedCart) {

        const parsedCart =
          JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          startTransition(() => {
            setCart(parsedCart);
          });
        }
      }

    } catch (error) {

      console.error(
        "Could not load cart:",
        error
      );

    } finally {

      setCartLoaded(true);

    }

  }, []);

  /* ==========================================================
     SAVE CART TO LOCAL STORAGE
  ========================================================== */

  useEffect(() => {

    /*
      Do not save before the existing cart
      has been loaded.
    */

    if (!cartLoaded) {
      return;
    }

    try {

      localStorage.setItem(
        "ember-saffron-cart",
        JSON.stringify(cart)
      );

    } catch (error) {

      console.error(
        "Could not save cart:",
        error
      );

    }

  }, [
    cart,
    cartLoaded,
  ]);

  /* ==========================================================
     URL / CATEGORY LISTENER
     
     This runs when:
     
     1. Menu page first opens
     2. URL changes
     3. User clicks another Menu dropdown
  ========================================================== */

  useEffect(() => {

    const updateCategory =
      () => {

        const category =
          getCategoryFromUrl();

        setActiveCategory(
          category
        );

      };

    updateCategory();

    window.addEventListener(
      "popstate",
      updateCategory
    );

    return () =>
      window.removeEventListener(
        "popstate",
        updateCategory
      );

  }, [grouped]);

  /* ==========================================================
     ALSO CHECK URL WHEN USER RETURNS TO MENU
  ========================================================== */

  useEffect(() => {

    const checkUrl =
      () => {

        const category =
          getCategoryFromUrl();

        setActiveCategory(
          category
        );

      };

    window.addEventListener(
      "focus",
      checkUrl
    );

    return () =>
      window.removeEventListener(
        "focus",
        checkUrl
      );

  }, [grouped]);

  /* ==========================================================
     ALL MENU ITEMS
  ========================================================== */

  const allItems =
    useMemo(() => {

      return categories.flatMap(
        (category) =>
          grouped[category] ??
          []
      );

    }, [
      categories,
      grouped,
    ]);

  /* ==========================================================
     CURRENT ITEMS
  ========================================================== */

  const visibleItems =
    activeCategory ===
    "All"
      ? allItems
      : grouped[
          activeCategory
        ] ?? [];

  /* ==========================================================
     CHANGE CATEGORY
  ========================================================== */

  function changeCategory(
    category: string
  ) {

    setActiveCategory(
      category
    );

    if (
      typeof window !==
      "undefined"
    ) {

      if (
        category ===
        "All"
      ) {

        window.history.pushState(
          {},
          "",
          "/menu"
        );

      } else {

        const encodedCategory =
          encodeURIComponent(
            category
          );

        window.history.pushState(
          {},
          "",
          `/menu?category=${encodedCategory}`
        );

      }

      window.dispatchEvent(
        new PopStateEvent(
          "popstate"
        )
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    }
  }

  /* ==========================================================
     ADD TO ORDER

     The cart is stored in React state AND localStorage.

     Because of this, when the user goes from:

     /menu

     to:

     /checkout

     the checkout page can retrieve the same cart.
  ========================================================== */

  function addToOrder(
    item: MenuItem
  ) {

    setCart(
      (currentCart) => {

        const existing =
          currentCart.find(
            (cartItem) =>
              cartItem.item.id ===
              item.id
          );

        if (existing) {

          return currentCart.map(
            (cartItem) =>
              cartItem.item.id ===
              item.id
                ? {
                    ...cartItem,
                    quantity:
                      cartItem.quantity +
                      1,
                  }
                : cartItem
          );

        }

        return [
          ...currentCart,
          {
            item,
            quantity: 1,
          },
        ];

      }
    );

  }

  /* ==========================================================
     REMOVE ITEM
  ========================================================== */

  function removeFromOrder(
    item: MenuItem
  ) {

    setCart(
      (currentCart) =>
        currentCart
          .map(
            (cartItem) =>
              cartItem.item.id ===
              item.id
                ? {
                    ...cartItem,
                    quantity:
                      cartItem.quantity -
                      1,
                  }
                : cartItem
          )
          .filter(
            (cartItem) =>
              cartItem.quantity >
              0
          )
    );

  }

  /* ==========================================================
     INCREASE QUANTITY
  ========================================================== */

  function increaseQuantity(
    item: MenuItem
  ) {

    setCart(
      (currentCart) =>
        currentCart.map(
          (cartItem) =>
            cartItem.item.id ===
            item.id
              ? {
                  ...cartItem,
                  quantity:
                    cartItem.quantity +
                    1,
                }
              : cartItem
        )
    );

  }

  /* ==========================================================
     CART TOTAL
  ========================================================== */

  const cartCount =
    cart.reduce(
      (total, cartItem) =>
        total +
        cartItem.quantity,
      0
    );

  const cartTotal =
    cart.reduce(
      (total, cartItem) =>
        total +
        cartItem.item.price *
          cartItem.quantity,
      0
    );

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="relative">

      {/* ======================================================
          CATEGORY NAVIGATION
      ====================================================== */}

      <div className="menu-category-scroll mb-16 w-full overflow-x-auto pb-2">

        <div className="flex min-w-max items-center justify-center gap-2 px-1">

          {/* ALL */}

          <button
            type="button"
            onClick={() =>
              changeCategory(
                "All"
              )
            }
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-all duration-300 ${
              activeCategory ===
              "All"
                ? "bg-saffron text-void shadow-lg shadow-saffron/10"
                : "border border-hairline text-smoke hover:border-saffron/50 hover:text-saffron"
            }`}
          >
            All
          </button>

          {/* CATEGORIES */}

          {categories.map(
            (category) => (
              <button
                key={category}
                type="button"
                onClick={() =>
                  changeCategory(
                    category
                  )
                }
                className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-all duration-300 ${
                  activeCategory ===
                  category
                    ? "bg-saffron text-void shadow-lg shadow-saffron/10"
                    : "border border-hairline text-smoke hover:border-saffron/50 hover:text-saffron"
                }`}
              >
                {category}
              </button>
            )
          )}

        </div>

      </div>

      {/* ======================================================
          ACTIVE CATEGORY TITLE
      ====================================================== */}

      {activeCategory !==
        "All" && (
        <div className="mb-10 text-center">

          <span className="eyebrow mb-4 justify-center">
            Selected Course
          </span>

          <h2 className="font-display text-3xl text-bone md:text-4xl">
            {activeCategory}
          </h2>

        </div>
      )}

      {/* ======================================================
          MENU CARDS
      ====================================================== */}

      <div className="space-y-10">

        {visibleItems.map(
          (item, index) => {

            const cartItem =
              cart.find(
                (entry) =>
                  entry.item.id ===
                  item.id
              );

            const quantity =
              cartItem?.quantity ??
              0;

            return (
              <article
                key={`${item.id}-${index}`}
                className="group overflow-hidden rounded-2xl border border-hairline bg-char transition-all duration-500 hover:-translate-y-1 hover:border-saffron/30 hover:shadow-2xl hover:shadow-black/20"
              >

                <div className="grid md:grid-cols-[0.95fr_1.05fr]">

                  {/* ==================================================
                      IMAGE
                  ================================================== */}

                  <div className="relative aspect-4/3 overflow-hidden bg-char-light md:aspect-auto md:min-h-82.5">

                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-black/5" />

                    <div className="absolute bottom-5 left-5">

                      <span className="rounded-full border border-white/20 bg-black/40 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                        {item.category}
                      </span>

                    </div>

                    {item.veg && (
                      <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-black/45 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-300 backdrop-blur-md">

                        <Leaf size={12} />

                        Vegetarian

                      </div>
                    )}

                  </div>

                  {/* ==================================================
                      DETAILS
                  ================================================== */}

                  <div className="flex flex-col justify-center p-7 md:p-10">

                    <div className="mb-5 flex items-start justify-between gap-6">

                      <div>

                        <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.2em] text-saffron">

                          {String(
                            index + 1
                          ).padStart(
                            2,
                            "0"
                          )}

                        </span>

                        <h3 className="font-display text-2xl leading-tight text-bone md:text-3xl">
                          {item.name}
                        </h3>

                      </div>

                      <span className="shrink-0 font-display text-xl text-saffron">

                        $
                        {item.price.toFixed(
                          0
                        )}

                      </span>

                    </div>

                    <p className="max-w-lg text-sm leading-7 text-smoke">
                      {item.description}
                    </p>

                    <div className="my-7 h-px w-full bg-hairline" />

                    {/* ==================================================
                        ADD TO ORDER
                    ================================================== */}

                    {quantity ===
                    0 ? (

                      <button
                        type="button"
                        onClick={() =>
                          addToOrder(
                            item
                          )
                        }
                        className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-saffron/40 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-saffron transition-all duration-300 hover:bg-saffron hover:text-void md:w-fit"
                      >

                        <Plus
                          size={15}
                        />

                        Add to order

                      </button>

                    ) : (

                      <div className="flex w-full items-center justify-between rounded-full border border-saffron/40 bg-saffron/5 p-1.5 md:w-fit md:min-w-55">

                        <button
                          type="button"
                          onClick={() =>
                            removeFromOrder(
                              item
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full text-saffron transition-colors hover:bg-saffron hover:text-void"
                          aria-label={`Remove ${item.name}`}
                        >

                          <Minus
                            size={15}
                          />

                        </button>

                        <span className="px-4 text-xs font-semibold uppercase tracking-[0.12em] text-bone">

                          {quantity}{" "}
                          added

                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            increaseQuantity(
                              item
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full text-saffron transition-colors hover:bg-saffron hover:text-void"
                          aria-label={`Add another ${item.name}`}
                        >

                          <Plus
                            size={15}
                          />

                        </button>

                      </div>

                    )}

                  </div>

                </div>

              </article>
            );

          }
        )}

      </div>

      {/* ======================================================
          EMPTY STATE
      ====================================================== */}

      {visibleItems.length ===
        0 && (
        <div className="rounded-2xl border border-hairline bg-char p-16 text-center">

          <h3 className="font-display text-2xl text-bone">
            Nothing on the table yet.
          </h3>

          <p className="mt-3 text-sm text-smoke">
            Please choose another
            category.
          </p>

        </div>
      )}

      {/* ======================================================
          FLOATING ORDER BAR
      ====================================================== */}

      {cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-5 z-50 px-4">

          <div className="mx-auto max-w-3xl">

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-saffron/30 bg-char/95 p-4 shadow-2xl backdrop-blur-xl sm:px-6 sm:py-4">

              {/* ORDER INFO */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-saffron text-void">

                  <ShoppingBag
                    size={18}
                  />

                </div>

                <div className="min-w-0">

                  <p className="text-sm font-semibold text-bone">
                    Your order
                  </p>

                  <p className="text-xs text-smoke">

                    {cartCount}{" "}

                    {cartCount ===
                    1
                      ? "item"
                      : "items"}

                    {" "}· $

                    {cartTotal.toFixed(
                      2
                    )}

                  </p>

                </div>

              </div>

              {/* ==================================================
                  CHECKOUT / CONTINUE

                  IMPORTANT:

                  This goes to /checkout.

                  It does NOT go back to /reservations.

                  The checkout page uses the existing reservation
                  saved in localStorage.
              ================================================== */}

              <Link
                href="/checkout"
                className="flex shrink-0 items-center gap-2 rounded-full bg-saffron px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-void transition-all duration-300 hover:scale-[1.03] hover:bg-saffron-bright sm:px-7"
              >

                <span className="hidden sm:inline">
                  Continue
                </span>

                <span className="sm:hidden">
                  Order
                </span>

                <ArrowRight
                  size={15}
                />

              </Link>

            </div>

          </div>

        </div>
      )}

      {/* ======================================================
          HIDE CATEGORY SCROLLBAR
      ====================================================== */}

      <style jsx global>{`

        .menu-category-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .menu-category-scroll::-webkit-scrollbar {
          display: none;
          width: 0;
          height: 0;
        }

      `}</style>

    </div>
  );
}