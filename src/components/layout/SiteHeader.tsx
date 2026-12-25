"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X, Globe, ShieldCheck, LogOut } from "lucide-react";
import { ParallelLogo } from "@/components/brand/ParallelLogo";
import { useApp } from "@/components/providers/AppProvider";
import { UI_COPY } from "@/lib/i18n";

export function SiteHeader() {
  const { locale, setLocale, theme, setTheme, auth, logout } = useApp();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const copy = UI_COPY[locale];

  const isAppRoute = pathname.startsWith("/app") || pathname.startsWith("/admin");

  const publicLinks = [
    { href: "/explore", label: copy.nav.explore },
    { href: "/app/universes", label: copy.nav.myUniverses },
    { href: "/#how-it-works", label: copy.nav.howItWorks },
    { href: "/about", label: locale === "bn" ? "আমাদের কথা" : "About" },
  ];

  const appLinks = [
    { href: "/app", label: copy.nav.dashboard },
    { href: "/app/universes", label: copy.nav.myUniverses },
    { href: "/app/multiverse", label: copy.nav.multiverse },
    { href: "/app/compare", label: copy.nav.compare },
    { href: "/app/lab", label: copy.nav.lab },
    { href: "/app/diary", label: copy.nav.diary },
    { href: "/app/museum", label: copy.nav.museum },
    { href: "/app/share-studio", label: copy.nav.shareStudio },
  ];

  const navItems = isAppRoute ? appLinks : publicLinks;

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: theme === "midnight" ? "rgba(20, 19, 34, 0.86)" : "rgba(245, 239, 229, 0.9)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center">
          <ParallelLogo size={30} />
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium transition-colors"
                style={{
                  color: active ? "var(--accent-gold)" : "var(--text-muted)",
                }}
              >
                {item.label}
              </Link>
            );
          })}
          {auth.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-sm font-medium"
              style={{ color: "var(--accent-teal)" }}
            >
              <ShieldCheck className="h-4 w-4" />
              {copy.nav.admin}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "bn" : "en")}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text)" }}
            aria-label="Toggle language"
            data-testid="locale-toggle"
          >
            <Globe className="h-3.5 w-3.5" style={{ color: "var(--accent-gold)" }} />
            <span>{locale === "en" ? "বাংলা" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme(theme === "midnight" ? "memories" : "midnight")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text)" }}
            aria-label="Toggle visual theme"
            title={theme === "midnight" ? "Switch to Memories Theme" : "Switch to Midnight Theme"}
            data-testid="theme-toggle"
          >
            {theme === "midnight" ? (
              <Sun className="h-4 w-4" style={{ color: "var(--accent-gold)" }} />
            ) : (
              <Moon className="h-4 w-4" style={{ color: "var(--accent-primary)" }} />
            )}
          </button>

          {auth.user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/app/settings"
                className="rounded-full border px-3.5 py-1.5 text-xs font-medium"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                {auth.user.name}
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="px-3 py-1.5 text-sm font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                {copy.nav.login}
              </Link>
              <Link
                href="/app/create"
                className="btn-gold-outline rounded-full px-5 py-1.5 text-sm font-medium"
              >
                {copy.nav.start}
              </Link>
            </div>
          )}

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border lg:hidden"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          className="border-t px-4 py-4 lg:hidden"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border-subtle)" }}
        >
          <div className="grid grid-cols-2 gap-2">
            {[...publicLinks, ...appLinks].map((item) => (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium"
                style={{ color: "var(--text)" }}
              >
                {item.label}
              </Link>
            ))}
            {auth.user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium"
                style={{ color: "var(--accent-teal)" }}
              >
                {copy.nav.admin}
              </Link>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
            {auth.user ? (
              <>
                <Link
                  href="/app/settings"
                  onClick={() => setMenuOpen(false)}
                  className="btn-gold-outline rounded-full px-4 py-2 text-xs font-medium"
                >
                  {copy.nav.settings} ({auth.user.name})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    void logout();
                  }}
                  className="rounded-full border px-4 py-2 text-xs"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  {locale === "bn" ? "সাইন আউট" : "Sign Out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full border px-4 py-2 text-xs font-medium"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  {copy.nav.login}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="btn-primary rounded-full px-4 py-2 text-xs font-medium"
                >
                  {copy.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
