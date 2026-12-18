"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, clearTokens, getAccessToken, getRefreshToken, setTokens } from "@/lib/api";
import type { OpsUser } from "@/types/operations";

interface AuthContextValue {
  user: OpsUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<OpsUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => {
    throw new Error("AuthProvider not initialized");
  },
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<OpsUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const refreshUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await apiFetch<OpsUser>("/auth/me/");
      setUser(me);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void refreshUser();
    }, 0);
    return () => clearTimeout(id);
  }, [refreshUser]);

  useEffect(() => {
    if (loading) return;
    const isPublic = pathname === "/login";
    if (!user && !isPublic) {
      router.replace("/login");
    } else if (user && isPublic) {
      router.replace(user.role === "LEADER" ? "/leader" : "/dashboard");
    } else if (
      user &&
      user.role === "LEADER" &&
      !pathname.startsWith("/leader") &&
      pathname !== "/login"
    ) {
      router.replace("/leader");
    }
  }, [user, loading, pathname, router]);

  const login = async (username: string, password: string) => {
    const data = await apiFetch<{
      access: string;
      refresh: string;
      user: OpsUser;
    }>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    setTokens(data.access, data.refresh);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    const refresh = getRefreshToken();
    try {
      await apiFetch("/auth/logout/", {
        method: "POST",
        body: JSON.stringify({ refresh }),
      });
    } catch {
      // Ignore logout network error
    } finally {
      clearTokens();
      setUser(null);
      router.replace("/login");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
