"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";

export default function HomeRedirectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
    } else if (user.role === "LEADER") {
      router.replace("/leader");
    } else {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-charcoal text-ivory">
      <p className="font-mono text-xs tracking-widest text-gold uppercase">
        Redirecting…
      </p>
    </div>
  );
}
