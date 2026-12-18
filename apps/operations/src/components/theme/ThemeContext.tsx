"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ThemePreference = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";

const STORAGE_KEY = "karwaan_ops_theme";

interface ThemeContextValue {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setTheme: (next: ThemePreference) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  preference: "dark",
  resolved: "dark",
  setTheme: () => {},
  cycleTheme: () => {},
});

function resolvePreference(pref: ThemePreference): ResolvedTheme {
  if (pref === "light" || pref === "dark") return pref;
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }
  return "dark";
}

function applyDocumentTheme(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>(() => {
    if (typeof window === "undefined") return "dark";
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light" || saved === "system") {
      return saved;
    }
    return "dark";
  });

  const [resolved, setResolved] = useState<ResolvedTheme>(() => {
    if (typeof document !== "undefined") {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "light" || attr === "dark") return attr;
    }
    return "dark";
  });

  const applyPref = useCallback((pref: ThemePreference) => {
    const nextResolved = resolvePreference(pref);
    setResolved(nextResolved);
    applyDocumentTheme(nextResolved);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      applyPref(preference);
    }, 0);
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const handleSystemChange = () => {
      if (preference === "system") applyPref("system");
    };
    mq.addEventListener("change", handleSystemChange);
    return () => {
      clearTimeout(timer);
      mq.removeEventListener("change", handleSystemChange);
    };
  }, [preference, applyPref]);

  const setTheme = useCallback(
    (next: ThemePreference) => {
      setPreference(next);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, next);
      }
      applyPref(next);
    },
    [applyPref]
  );

  const cycleTheme = useCallback(() => {
    const order: ThemePreference[] = ["dark", "light", "system"];
    const next = order[(order.indexOf(preference) + 1) % order.length];
    setTheme(next);
  }, [preference, setTheme]);

  return (
    <ThemeContext.Provider value={{ preference, resolved, setTheme, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { preference, setTheme } = useTheme();
  const options: {
    id: ThemePreference;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "light", label: "Light", Icon: Sun },
    { id: "dark", label: "Dark", Icon: Moon },
    { id: "system", label: "System", Icon: Monitor },
  ];

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className="inline-flex items-center border border-stone/25 bg-surface p-0.5"
    >
      {options.map(({ id, label, Icon }) => {
        const active = preference === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            title={`${label} theme`}
            className={`inline-flex min-h-[34px] items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase transition-colors ${
              active
                ? "bg-gold font-semibold text-[#111513]"
                : "text-stone hover:text-ivory"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {!compact && <span className="hidden sm:inline">{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
