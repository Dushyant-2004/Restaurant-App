"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowRight, Flame, LockKeyhole, ShieldCheck } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });

    if (result?.error) {
      setError("Those credentials do not match the admin account.");
      setLoading(false);
      return;
    }

    router.push("/admin");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-void px-5 pb-20 pt-28 text-bone sm:px-8 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1800&auto=format&fit=crop&q=80"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-void/85" />
      </div>

      <div className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-hairline bg-char/90 shadow-2xl shadow-black/40 backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden min-h-150 overflow-hidden border-r border-hairline lg:block">
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=85"
            alt="Warmly lit restaurant dining room"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-linear-to-t from-void via-void/65 to-void/20" />
          <div className="relative flex min-h-150 flex-col justify-between p-12">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-saffron/40 bg-void/50 text-saffron">
                <Flame size={18} />
              </span>
              <div>
                <p className="font-display text-xl text-bone">Ember &amp; Saffron</p>
                <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-smoke">Live-fire kitchen</p>
              </div>
            </div>

            <div>
              <span className="eyebrow mb-5">Behind the table</span>
              <h1 className="max-w-md font-display text-6xl leading-[0.95] text-bone">Keep the evening moving.</h1>
              <p className="mt-6 max-w-sm text-sm leading-7 text-bone/70">Review every table request and give guests the confirmation they are waiting for.</p>
            </div>
          </div>
        </section>

        <section className="flex min-h-150 items-center p-7 sm:p-12">
          <div className="w-full max-w-md">
            <div className="mb-10">
              <span className="eyebrow mb-5">Private access</span>
              <h2 className="font-display text-4xl leading-tight text-bone sm:text-5xl">Welcome back.</h2>
              <p className="mt-4 max-w-sm text-sm leading-6 text-smoke">Sign in to manage reservations for tonight&apos;s service.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-smoke">
                Admin email
                <input name="email" type="email" autoComplete="username" required placeholder="admin@emberandsaffron.com" className="field-input mt-2 h-14 bg-void/70 px-4 text-sm" />
              </label>

              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-smoke">
                Password
                <input name="password" type="password" autoComplete="current-password" required placeholder="Enter your password" className="field-input mt-2 h-14 bg-void/70 px-4 text-sm" />
              </label>

              {error && <p className="rounded-xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember-bright">{error}</p>}

              <button type="submit" disabled={loading} className="group flex h-14 w-full items-center justify-center gap-3 rounded-full bg-saffron px-6 text-xs font-semibold uppercase tracking-[0.17em] text-void transition-all hover:bg-saffron-bright hover:shadow-lg hover:shadow-saffron/10 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Checking access..." : "Enter dashboard"}
                {!loading && <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />}
              </button>
            </form>

            <div className="mt-8 flex items-center gap-4 border-t border-hairline pt-6 text-xs text-smoke">
              <ShieldCheck size={17} className="shrink-0 text-saffron" />
              <span>Admin-only reservation controls</span>
              <LockKeyhole size={15} className="ml-auto shrink-0 text-saffron/70" />
            </div>

            <Link href="/" className="mt-7 block text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-smoke transition-colors hover:text-saffron">Return to restaurant</Link>
          </div>
        </section>
      </div>
    </main>
  );
}