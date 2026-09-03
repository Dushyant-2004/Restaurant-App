import { redirect } from "next/navigation";
import { auth, ADMIN_EMAIL } from "@/auth";
import { AdminReservations } from "@/components/site/admin-reservations";
import { AdminSignOut } from "@/components/site/admin-sign-out";

export default async function AdminPage() {
  const session = await auth();

  if (session?.user?.email !== ADMIN_EMAIL) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-void px-6 pb-28 pt-40 text-bone">
      <div className="container-page">
        <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow mb-5">Management</span>
            <h1 className="font-display text-5xl">Reservations</h1>
            <p className="mt-4 text-sm text-smoke">Review and confirm table requests.</p>
          </div>
          <AdminSignOut />
        </div>
        <AdminReservations />
      </div>
    </main>
  );
}