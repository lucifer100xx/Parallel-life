"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, GitBranch, Home, Sparkles, BookHeart } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { UI_COPY } from "@/lib/i18n";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { locale, theme } = useApp();
  const copy = UI_COPY[locale];

  const items = [
    { href: "/app", icon: Home, label: copy.nav.dashboard },
    { href: "/app/universes", icon: Compass, label: locale === "bn" ? "মহাবিশ্ব" : "Universes" },
    { href: "/app/multiverse", icon: GitBranch, label: locale === "bn" ? "শাখা" : "Multiverse" },
    { href: "/app/share-studio", icon: Sparkles, label: locale === "bn" ? "স্টুডিও" : "Share" },
    { href: "/app/diary", icon: BookHeart, label: copy.nav.diary },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md lg:hidden"
      style={{
        backgroundColor: theme === "midnight" ? "rgba(20, 19, 34, 0.94)" : "rgba(245, 239, 229, 0.96)",
        borderColor: "var(--border-subtle)",
      }}
      aria-label="Mobile quick navigation"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/app" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium"
              style={{ color: active ? "var(--accent-gold)" : "var(--text-muted)" }}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
