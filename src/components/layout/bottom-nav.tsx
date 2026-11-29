"use client";

import { CalendarHeart, Heart, House, Settings2, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Home", icon: House },
  { href: "/calendar", label: "Calendar", icon: CalendarHeart },
  { href: "/check-in", label: "Check in", icon: Heart, primary: true },
  { href: "/comfort", label: "Comfort", icon: Sparkles },
  { href: "/settings", label: "Settings", icon: Settings2 },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[440px] px-4 pt-2"
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 12px)" }}
    >
      <ul className="soft-card flex items-center justify-between px-2 py-1.5">
        {ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          if ("primary" in item) {
            return (
              <li key={item.href} className="-mt-8">
                <Link
                  href={item.href}
                  aria-label={item.label}
                  className="flex size-16 items-center justify-center rounded-full bg-rose-deep text-primary-foreground shadow-lift ring-4 ring-cream transition-transform duration-300 ease-soft active:scale-95"
                >
                  <Icon className="size-7" fill="currentColor" strokeWidth={1.75} />
                </Link>
              </li>
            );
          }
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 w-16 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-bold transition-colors",
                  active ? "text-rose-deep" : "text-cocoa-soft",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-1 -z-10 rounded-full bg-blush/70"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
