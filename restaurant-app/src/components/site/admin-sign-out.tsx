"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export function AdminSignOut() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-smoke transition-colors hover:border-saffron/50 hover:text-saffron"
    >
      <LogOut size={15} />
      Sign out
    </button>
  );
}