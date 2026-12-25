"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Locale, ThemeMode } from "@/lib/i18n";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED";
  locale: string;
  theme: string;
  emailVerifiedAt: string | null;
  aiConsentGranted: boolean;
}

export interface AuthState {
  loading: boolean;
  actorType: "USER" | "GUEST" | "NONE";
  user: AuthUser | null;
  guestSession: {
    id: string;
    locale: string;
    theme: string;
    expiresAt: string;
    maxUniverses: number;
  } | null;
  universeCount: number;
  googleOAuthEnabled: boolean;
}

interface AppContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  auth: AuthState;
  refreshAuth: () => Promise<void>;
  ensureGuestSession: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const initialAuth: AuthState = {
  loading: true,
  actorType: "NONE",
  user: null,
  guestSession: null,
  universeCount: 0,
  googleOAuthEnabled: false,
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 20_000, retry: 1 },
        },
      })
  );
  const [locale, setLocaleState] = useState<Locale>("en");
  const [theme, setThemeState] = useState<ThemeMode>("midnight");
  const [auth, setAuth] = useState<AuthState>(initialAuth);

  const applyThemeDom = useCallback((t: ThemeMode) => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = t;
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const json = await res.json();
      if (json.ok && json.data) {
        setAuth({
          loading: false,
          actorType: json.data.actorType,
          user: json.data.user,
          guestSession: json.data.guestSession,
          universeCount: json.data.universeCount ?? 0,
          googleOAuthEnabled: Boolean(json.data.googleOAuthEnabled),
        });
        if (json.data.user?.locale === "bn" || json.data.user?.locale === "en") {
          setLocaleState(json.data.user.locale);
        }
        if (json.data.user?.theme === "memories" || json.data.user?.theme === "midnight") {
          setThemeState(json.data.user.theme);
          applyThemeDom(json.data.user.theme);
        }
      } else {
        setAuth((prev) => ({ ...prev, loading: false }));
      }
    } catch {
      setAuth((prev) => ({ ...prev, loading: false }));
    }
  }, [applyThemeDom]);

  useEffect(() => {
    const savedLocale = typeof window !== "undefined" ? localStorage.getItem("pl_locale") : null;
    const savedTheme = typeof window !== "undefined" ? localStorage.getItem("pl_theme") : null;
    if (savedLocale === "bn" || savedLocale === "en") setLocaleState(savedLocale);
    if (savedTheme === "memories" || savedTheme === "midnight") {
      setThemeState(savedTheme);
      applyThemeDom(savedTheme);
    } else {
      applyThemeDom("midnight");
    }
    void refreshAuth();
  }, [applyThemeDom, refreshAuth]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      if (typeof window !== "undefined") localStorage.setItem("pl_locale", next);
      if (auth.user) {
        fetch("/api/account", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: next }),
        }).catch(() => {});
      }
    },
    [auth.user]
  );

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      applyThemeDom(next);
      if (typeof window !== "undefined") localStorage.setItem("pl_theme", next);
      if (auth.user) {
        fetch("/api/account", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ theme: next }),
        }).catch(() => {});
      }
    },
    [applyThemeDom, auth.user]
  );

  const ensureGuestSession = useCallback(async () => {
    if (auth.actorType !== "NONE") return true;
    try {
      const res = await fetch("/api/auth/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, theme }),
      });
      if (res.ok) {
        await refreshAuth();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [auth.actorType, locale, refreshAuth, theme]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshAuth();
  }, [refreshAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <AppContext.Provider
        value={{
          locale,
          setLocale,
          theme,
          setTheme,
          auth,
          refreshAuth,
          ensureGuestSession,
          logout,
        }}
      >
        {children}
      </AppContext.Provider>
    </QueryClientProvider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
