"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu";
import { getSession, signOut } from "next-auth/react";
import {
  Menu,
  X,
  ChevronDown,
  BookOpen,
  MapPin,
  Mail,
  User,
  LogOut,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SimpleLink {
  kind: "link";
  href: string;
  label: string;
}

interface DescriptionItem {
  href: string;
  label: string;
  description: string;
}

interface DescriptionMenu {
  kind: "description-menu";
  label: string;
  items: DescriptionItem[];
}

interface IconItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface IconMenu {
  kind: "icon-menu";
  label: string;
  items: IconItem[];
}

type NavEntry =
  | SimpleLink
  | DescriptionMenu
  | IconMenu;

const navigationLinks: NavEntry[] = [
  {
    kind: "link",
    href: "/",
    label: "Home",
  },

  {
    kind: "description-menu",
    label: "Menu",
    items: [
      {
        href: "/menu",
        label: "Full Menu",
        description:
          "Every dish on tonight's menu, grouped by course.",
      },
      {
        href: "/menu?category=From%20the%20Tandoor",
        label: "From the Tandoor",
        description:
          "Live-fire signatures, charred to order.",
      },
      {
        href: "/menu?category=Vegetarian",
        label: "Vegetarian",
        description:
          "Plant-based dishes cooked with the same care.",
      },
    ],
  },

  {
    kind: "icon-menu",
    label: "About",
    items: [
      {
        href: "/#story",
        label: "Our Story",
        icon: BookOpen,
      },
      {
        href: "/contact",
        label: "Visit & Hours",
        icon: MapPin,
      },
      {
        href: "/contact",
        label: "Contact Us",
        icon: Mail,
      },
    ],
  },

  {
    kind: "link",
    href: "/reservations",
    label: "My Reservations",
  },
];

export function SiteNav() {
  const [scrolled, setScrolled] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [sessionLoading, setSessionLoading] =
    useState(true);

  const [signingOut, setSigningOut] =
    useState(false);

  const [profileOpen, setProfileOpen] =
    useState(false);

  const profileRef =
    useRef<HTMLDivElement>(null);

  const [userName, setUserName] =
    useState<string | null>(null);

  const [userEmail, setUserEmail] =
    useState<string | null>(null);

  const [userImage, setUserImage] =
    useState<string | null>(null);

  const isAuthenticated =
    Boolean(userName || userEmail);

  /* ==========================================================
     CHECK GOOGLE / AUTH.JS SESSION
  ========================================================== */

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        const session = await getSession();

        if (!mounted) {
          return;
        }

        if (session?.user) {
          setUserName(
            session.user.name || null
          );

          setUserEmail(
            session.user.email || null
          );

          setUserImage(
            session.user.image || null
          );
        } else {
          setUserName(null);
          setUserEmail(null);
          setUserImage(null);
        }
      } catch {
        if (!mounted) {
          return;
        }

        setUserName(null);
        setUserEmail(null);
        setUserImage(null);
      } finally {
        if (mounted) {
          setSessionLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      mounted = false;
    };
  }, []);

  /* ==========================================================
     SCROLL EFFECT
  ========================================================== */

  useEffect(() => {
    const onScroll = () =>
      setScrolled(window.scrollY > 24);

    onScroll();

    window.addEventListener(
      "scroll",
      onScroll,
      { passive: true }
    );

    return () =>
      window.removeEventListener(
        "scroll",
        onScroll
      );
  }, []);

  /* ==========================================================
     CLOSE PROFILE DROPDOWN WHEN CLICKING OUTSIDE
  ========================================================== */

  useEffect(() => {
    function handleOutsideClick(
      event: MouseEvent
    ) {
      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target as Node
        )
      ) {
        setProfileOpen(false);
      }
    }

    function handleEscape(
      event: KeyboardEvent
    ) {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  /* ==========================================================
     SIGN OUT
  ========================================================== */

  async function handleSignOut() {
    setSigningOut(true);

    try {
      localStorage.removeItem(
        "ember-saffron-authenticated"
      );

      localStorage.removeItem(
        "ember-saffron-user"
      );

      await signOut({
        callbackUrl: "/",
      });
    } catch {
      setSigningOut(false);
    }
  }

  /* ==========================================================
     DISPLAY NAME
  ========================================================== */

  const displayName =
    userName ||
    userEmail?.split("@")[0] ||
    "Account";

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-colors duration-300",
        scrolled
          ? "bg-void/90 backdrop-blur-md border-b border-hairline"
          : "bg-transparent"
      )}
    >
      <div className="container-page flex h-20 items-center justify-between gap-4">

        {/* ====================================================
            LEFT SIDE
        ==================================================== */}

        <div className="flex items-center gap-3">

          {/* MOBILE BUTTON */}

          <button
            type="button"
            className="md:hidden text-bone p-2 -ml-2"
            aria-label={
              mobileOpen
                ? "Close menu"
                : "Open menu"
            }
            aria-expanded={mobileOpen}
            onClick={() =>
              setMobileOpen(
                (value) => !value
              )
            }
          >
            {mobileOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

          {/* LOGO */}

          <Link
            href="/"
            className="flex items-baseline gap-2"
          >
            <span className="font-display text-2xl tracking-tight text-bone">
              Ember
              <span className="text-saffron">
                &amp;
              </span>
              Saffron
            </span>
          </Link>

          {/* ==================================================
              DESKTOP NAV
          ================================================== */}

          <div className="hidden md:block ml-4">

            <NavigationMenuPrimitive.Root className="relative z-10">

              <NavigationMenuPrimitive.List className="flex items-center gap-1">

                {navigationLinks.map(
                  (link, index) => (
                    <NavigationMenuPrimitive.Item
                      key={index}
                    >

                      {/* NORMAL LINK */}

                      {link.kind === "link" && (
                        <NavigationMenuPrimitive.Link
                          asChild
                        >
                          <Link
                            href={link.href}
                            className="block rounded-full px-4 py-2 text-sm text-smoke hover:text-bone transition-colors"
                          >
                            {link.label}
                          </Link>
                        </NavigationMenuPrimitive.Link>
                      )}

                      {/* DROPDOWN */}

                      {(link.kind ===
                        "description-menu" ||
                        link.kind ===
                          "icon-menu") && (
                        <>
                          <NavigationMenuPrimitive.Trigger
                            className={cn(
                              "group flex items-center gap-1 rounded-full px-4 py-2 text-sm text-smoke",
                              "hover:text-bone transition-colors outline-none",
                              "data-[state=open]:text-saffron"
                            )}
                          >
                            {link.label}

                            <ChevronDown
                              size={14}
                              className="transition-transform duration-200 group-data-[state=open]:rotate-180"
                            />
                          </NavigationMenuPrimitive.Trigger>

                          <NavigationMenuPrimitive.Content
                            className={cn(
                              "absolute left-0 top-0 rounded-2xl border border-hairline bg-char shadow-2xl shadow-black/40",
                              "data-[motion^=from-]:animate-in",
                              "data-[motion^=to-]:animate-out",
                              "data-[motion^=from-]:fade-in",
                              "data-[motion^=to-]:fade-out"
                            )}
                          >
                            <ul
                              className={cn(
                                "grid gap-1 p-3",
                                link.kind ===
                                  "description-menu"
                                  ? "w-85"
                                  : "w-65"
                              )}
                            >

                              {/* MENU DROPDOWN */}

                              {link.kind ===
                                "description-menu" &&
                                link.items.map(
                                  (
                                    item,
                                    itemIndex
                                  ) => (
                                    <li
                                      key={
                                        itemIndex
                                      }
                                    >
                                      <NavigationMenuPrimitive.Link
                                        asChild
                                      >
                                        <Link
                                          href={
                                            item.href
                                          }
                                          className="block rounded-xl p-3 transition-colors hover:bg-void"
                                        >
                                          <div className="text-sm font-medium text-bone mb-1">
                                            {
                                              item.label
                                            }
                                          </div>

                                          <p className="text-xs leading-snug text-smoke">
                                            {
                                              item.description
                                            }
                                          </p>
                                        </Link>
                                      </NavigationMenuPrimitive.Link>
                                    </li>
                                  )
                                )}

                              {/* ABOUT DROPDOWN */}

                              {link.kind ===
                                "icon-menu" &&
                                link.items.map(
                                  (
                                    item,
                                    itemIndex
                                  ) => {
                                    const Icon =
                                      item.icon;

                                    return (
                                      <li
                                        key={
                                          itemIndex
                                        }
                                      >
                                        <NavigationMenuPrimitive.Link
                                          asChild
                                        >
                                          <Link
                                            href={
                                              item.href
                                            }
                                            className="block rounded-xl p-3 transition-colors hover:bg-void"
                                          >
                                            <div className="flex items-center gap-3">
                                              <Icon
                                                size={
                                                  16
                                                }
                                                className="text-saffron shrink-0"
                                              />

                                              <span className="text-sm font-medium text-bone">
                                                {
                                                  item.label
                                                }
                                              </span>
                                            </div>
                                          </Link>
                                        </NavigationMenuPrimitive.Link>
                                      </li>
                                    );
                                  }
                                )}

                            </ul>
                          </NavigationMenuPrimitive.Content>
                        </>
                      )}

                    </NavigationMenuPrimitive.Item>
                  )
                )}

              </NavigationMenuPrimitive.List>

              <div className="absolute left-0 top-full flex justify-center pt-2">

                <NavigationMenuPrimitive.Viewport
                  className={cn(
                    "relative mt-1 overflow-hidden rounded-2xl",
                    "data-[state=open]:animate-in",
                    "data-[state=closed]:animate-out",
                    "data-[state=closed]:zoom-out-95",
                    "data-[state=open]:zoom-in-95",
                    "h-(--radix-navigation-menu-viewport-height)",
                    "w-(--radix-navigation-menu-viewport-width)"
                  )}
                />

              </div>

            </NavigationMenuPrimitive.Root>

          </div>
        </div>

        {/* ====================================================
            DESKTOP RIGHT SIDE
        ==================================================== */}

        <div className="hidden md:flex items-center gap-3">

          {/* CONTACT */}

          <Link
            href="/contact"
            className="text-sm text-smoke hover:text-bone transition-colors px-3 py-2"
          >
            Contact
          </Link>

          {/* ==================================================
              PROFILE
          ================================================== */}

          {sessionLoading ? (
            <div className="flex items-center px-3 py-2">
              <Loader2
                size={16}
                className="animate-spin text-smoke"
              />
            </div>
          ) : isAuthenticated ? (
            <div
              ref={profileRef}
              className="relative"
            >

              {/* PROFILE BUTTON */}

              <button
                type="button"
                onClick={() =>
                  setProfileOpen(
                    (value) => !value
                  )
                }
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className={cn(
                  "group flex items-center gap-2 rounded-full border px-2.5 py-1.5",
                  "transition-all duration-200",
                  profileOpen
                    ? "border-saffron/50 bg-saffron/10"
                    : "border-hairline bg-char/50 hover:border-saffron/40 hover:bg-char"
                )}
              >

                {/* PROFILE IMAGE */}

                {userImage ? (
                  <img
                    src={userImage}
                    alt=""
                    className="h-8 w-8 rounded-full object-cover ring-1 ring-white/10"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-saffron text-void">
                    <User size={16} />
                  </div>
                )}

                {/* NAME */}

                <span className="max-w-28.75 truncate text-xs font-medium text-bone">
                  {displayName}
                </span>

                {/* ARROW */}

                <ChevronDown
                  size={14}
                  className={cn(
                    "text-smoke transition-transform duration-200",
                    profileOpen &&
                      "rotate-180 text-saffron"
                  )}
                />

              </button>

              {/* ==================================================
                  PROFILE DROPDOWN
              ================================================== */}

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+10px)] w-64 overflow-hidden rounded-2xl border border-hairline bg-char/95 shadow-2xl shadow-black/50 backdrop-blur-xl"
                >

                  {/* ACCOUNT INFO */}

                  <div className="border-b border-hairline px-4 py-4">

                    <div className="flex items-center gap-3">

                      {userImage ? (
                        <img
                          src={userImage}
                          alt=""
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron text-void">
                          <User size={18} />
                        </div>
                      )}

                      <div className="min-w-0">

                        <p className="truncate text-sm font-medium text-bone">
                          {displayName}
                        </p>

                        {userEmail && (
                          <p className="mt-0.5 truncate text-[11px] text-smoke">
                            {userEmail}
                          </p>
                        )}

                      </div>

                    </div>

                  </div>

                  {/* SIGN OUT */}

                  <div className="p-2">

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-smoke transition-colors hover:bg-void hover:text-saffron disabled:cursor-not-allowed disabled:opacity-60"
                    >

                      {signingOut ? (
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <LogOut size={17} />
                      )}

                      <span>
                        {signingOut
                          ? "Signing out..."
                          : "Sign out"}
                      </span>

                    </button>

                  </div>

                </div>
              )}

            </div>
          ) : (
            /* ==================================================
               SIGN IN
            ================================================== */

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-smoke transition-colors hover:border-saffron/50 hover:text-saffron"
            >
              <User size={14} />
              Sign in
            </Link>
          )}

          {/* RESERVE */}

          <Link
            href="/reservations/book"
            className="inline-flex items-center rounded-full bg-saffron px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-void hover:bg-saffron-bright transition-colors"
          >
            Reserve a table
          </Link>

        </div>

      </div>

      {/* ======================================================
          MOBILE NAV
      ====================================================== */}

      {mobileOpen && (
        <div className="md:hidden border-t border-hairline bg-void/95 backdrop-blur-md">

          <nav className="container-page flex flex-col py-6 gap-1">

            {navigationLinks.map(
              (link, index) => {

                if (
                  link.kind === "link"
                ) {
                  return (
                    <Link
                      key={index}
                      href={link.href}
                      onClick={() =>
                        setMobileOpen(
                          false
                        )
                      }
                      className="rounded-lg px-3 py-2.5 text-base text-bone/90 hover:bg-char"
                    >
                      {link.label}
                    </Link>
                  );
                }

                return (
                  <div
                    key={index}
                    className="py-2"
                  >

                    <div className="px-1 pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-saffron">
                      {link.label}
                    </div>

                    <div className="flex flex-col gap-1">

                      {link.items.map(
                        (
                          item,
                          itemIndex
                        ) => (
                          <Link
                            key={
                              itemIndex
                            }
                            href={
                              item.href
                            }
                            onClick={() =>
                              setMobileOpen(
                                false
                              )
                            }
                            className="rounded-lg px-3 py-2.5 text-bone/90 hover:bg-char"
                          >
                            {
                              item.label
                            }
                          </Link>
                        )
                      )}

                    </div>
                  </div>
                );
              }
            )}

            {/* MOBILE CONTACT */}

            <Link
              href="/contact"
              onClick={() =>
                setMobileOpen(false)
              }
              className="rounded-lg px-3 py-2.5 text-base text-bone/90 hover:bg-char"
            >
              Contact
            </Link>

            {/* ==================================================
                MOBILE ACCOUNT
            ================================================== */}

            {sessionLoading ? (
              <div className="mt-3 flex items-center justify-center gap-2 rounded-full border border-hairline px-4 py-3 text-xs text-smoke">
                <Loader2
                  size={15}
                  className="animate-spin"
                />
                Checking account...
              </div>
            ) : isAuthenticated ? (
              <div className="mt-3">

                {/* MOBILE PROFILE BUTTON */}

                <button
                  type="button"
                  onClick={() =>
                    setProfileOpen(
                      (value) => !value
                    )
                  }
                  className={cn(
                    "flex w-full items-center justify-between rounded-2xl border p-3",
                    "transition-all duration-200",
                    profileOpen
                      ? "border-saffron/50 bg-saffron/10"
                      : "border-hairline bg-char/60"
                  )}
                >

                  <div className="flex min-w-0 items-center gap-3">

                    {userImage ? (
                      <img
                        src={userImage}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron text-void">
                        <User size={18} />
                      </div>
                    )}

                    <div className="min-w-0 text-left">

                      <p className="truncate text-sm font-medium text-bone">
                        {displayName}
                      </p>

                      {userEmail && (
                        <p className="truncate text-xs text-smoke">
                          {userEmail}
                        </p>
                      )}

                    </div>

                  </div>

                  <ChevronDown
                    size={17}
                    className={cn(
                      "shrink-0 text-smoke transition-transform duration-200",
                      profileOpen &&
                        "rotate-180 text-saffron"
                    )}
                  />

                </button>

                {/* MOBILE PROFILE DROPDOWN */}

                {profileOpen && (
                  <div className="mt-2 rounded-2xl border border-hairline bg-char/80 p-2">

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-smoke transition-colors hover:bg-void hover:text-saffron disabled:opacity-60"
                    >

                      {signingOut ? (
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <LogOut size={17} />
                      )}

                      {signingOut
                        ? "Signing out..."
                        : "Sign out"}

                    </button>

                  </div>
                )}

              </div>
            ) : (
              <Link
                href="/login"
                onClick={() =>
                  setMobileOpen(false)
                }
                className="mt-3 inline-flex w-fit items-center gap-2 rounded-full border border-hairline px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-smoke"
              >
                <User size={15} />
                Sign in
              </Link>
            )}

            {/* MOBILE RESERVE */}

            <Link
              href="/reservations/book"
              onClick={() =>
                setMobileOpen(false)
              }
              className="mt-3 inline-flex w-fit items-center rounded-full bg-saffron px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-void"
            >
              Reserve a table
            </Link>

          </nav>

        </div>
      )}
    </header>
  );
}

export default SiteNav;