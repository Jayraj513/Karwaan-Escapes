"use client";

import { Compass, Eye, EyeOff, Loader2, Lock, Mountain } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useAuth } from "@/components/auth/AuthContext";
import { ThemeSwitcher } from "@/components/theme/ThemeContext";
import { useToast } from "@/components/ui/ToastContext";

const loginSchema = z.object({
  username: z.string().trim().min(2, "Enter your email or username"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const { notify } = useToast();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace(user.role === "LEADER" ? "/leader" : "/dashboard");
    }
  }, [loading, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ username, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid credentials format");
      return;
    }

    setSubmitting(true);
    try {
      const signedIn = await login(parsed.data.username, parsed.data.password);
      notify(`Welcome back, ${signedIn.full_name || signedIn.username}`, "success");
      router.replace(signedIn.role === "LEADER" ? "/leader" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-charcoal px-4 py-12 text-ivory">
      <div className="absolute top-4 right-4 z-20">
        <ThemeSwitcher />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(231,201,67,0.12),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(20,37,29,0.22),transparent_60%)]"
      />

      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-md border border-stone/20 bg-surface/95 p-8 shadow-2xl backdrop-blur-md"
      >
        <div className="flex items-center gap-3 border-b border-stone/15 pb-6">
          <div className="flex h-11 w-11 items-center justify-center border border-[#e7c943]/50 bg-[#14251d]">
            <Mountain className="h-5 w-5 text-[#e7c943]" />
          </div>
          <div>
            <p className="font-display text-2xl font-medium tracking-[0.14em] text-ivory">
              KARWAAN
            </p>
            <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase">
              Operations Platform
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h1 className="font-display text-3xl font-medium text-ivory">
            Internal Access
          </h1>
          <p className="mt-1 text-sm text-stone">
            Sign in with your Karwaan Operations account. Role permissions are enforced on the server.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 border border-red-400/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="username"
              className="block font-mono text-[11px] tracking-wider text-stone uppercase"
            >
              Email or Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="owner@karwaan.local"
              className="mt-1.5 min-h-[44px] w-full border border-stone/25 bg-charcoal px-3.5 py-2.5 text-sm text-ivory placeholder:text-stone/45 focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block font-mono text-[11px] tracking-wider text-stone uppercase"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="min-h-[44px] w-full border border-stone/25 bg-charcoal py-2.5 pr-11 pl-3.5 text-sm text-ivory placeholder:text-stone/45 focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1.5 text-stone hover:text-gold"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex min-h-[46px] w-full items-center justify-center gap-2 border border-gold bg-gold px-5 py-2.5 text-xs font-semibold tracking-[0.2em] text-charcoal uppercase transition-colors hover:bg-[#efd662] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Signing In…
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" /> Sign In to Workspace
              </>
            )}
          </button>
        </form>

        {process.env.NODE_ENV !== "production" && (
          <div className="mt-7 border-t border-stone/15 pt-5">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-stone/80 uppercase">
              <Compass className="h-3.5 w-3.5 text-gold" />
              Local Development Seed Credentials
            </div>
            <div className="mt-2.5 grid gap-2 text-xs text-stone">
              <button
                type="button"
                onClick={() => {
                  setUsername("owner@karwaan.local");
                  setPassword("KarwaanOwner#2026");
                }}
                className="flex items-center justify-between border border-stone/15 bg-forest/30 px-3 py-2 text-left hover:border-gold/40 hover:text-ivory"
              >
                <span>Owner / Super Admin</span>
                <span className="font-mono text-[11px] text-gold">owner@karwaan.local</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsername("staff@karwaan.local");
                  setPassword("KarwaanStaff#2026");
                }}
                className="flex items-center justify-between border border-stone/15 bg-forest/30 px-3 py-2 text-left hover:border-gold/40 hover:text-ivory"
              >
                <span>Operations Staff</span>
                <span className="font-mono text-[11px] text-gold">staff@karwaan.local</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsername("leader@karwaan.local");
                  setPassword("KarwaanLeader#2026");
                }}
                className="flex items-center justify-between border border-stone/15 bg-forest/30 px-3 py-2 text-left hover:border-gold/40 hover:text-ivory"
              >
                <span>Trek Leader</span>
                <span className="font-mono text-[11px] text-gold">leader@karwaan.local</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
