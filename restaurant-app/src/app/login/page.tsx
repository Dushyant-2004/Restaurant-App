"use client";

import { useRouter } from "next/navigation";
import { AuthFuse } from "@/components/ui/auth-fuse";

export default function LoginPage() {
  const router = useRouter();

  return (
    <div className="fixed inset-0 z-9999 overflow-auto bg-void">
      <AuthFuse
        initialMode="signin"
        onAuthenticated={() => router.push("/")}
      />
    </div>
  );
}
