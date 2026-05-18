"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ShoppingBag,
  Boxes,
  Tag,
  Users,
  LineChart,
  Settings,
  PawPrint,
  UserCog,
  Wand2,
  Sparkles,
  PlugZap,
} from "lucide-react";
import { cn } from "@/lib/cn";

const NAV = [
  { label: "Dashboard",     href: "/",                   icon: LayoutDashboard },
  { label: "Orders",        href: "/orders",             icon: ShoppingBag },
  { label: "AI Extract",    href: "/ai-extract",         icon: Sparkles },
  { label: "Playground",    href: "/playground",         icon: Wand2 },
  { label: "Inventory",     href: "/inventory",          icon: Boxes },
  { label: "Products",      href: "/products",           icon: Tag },
  { label: "Customers",     href: "/customers",          icon: Users },
  { label: "Analytics",     href: "/analytics",          icon: LineChart },
  { label: "Integrations",  href: "/integrations/spx",   icon: PlugZap },
  { label: "Staff",         href: "/staff",              icon: UserCog },
  { label: "Settings",      href: "/settings",           icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "glass-strong relative flex h-full w-[260px] flex-col rounded-[32px] p-5",
        "ring-soft"
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-2 pb-6">
        <div className="relative grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-bark-700 to-bark-900 text-cream-100 shadow-[0_8px_24px_-8px_rgba(76,52,39,0.55)]">
          <PawPrint className="h-5 w-5" strokeWidth={2.2} />
          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-cream-200 ring-2 ring-cream-100/80" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-[19px] font-semibold tracking-tight text-bark-900">
            mooa<span className="text-bark-500">.</span>petelier
          </div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-ink-mute">
            Atelier · v2.6
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] font-medium transition-colors",
                active
                  ? "text-bark-900"
                  : "text-ink-soft hover:text-bark-900"
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 -z-10 rounded-2xl border border-bark-700/10 bg-gradient-to-br from-white/85 to-cream-200/70 shadow-[0_8px_24px_-12px_rgba(76,52,39,0.30)]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-xl transition",
                  active
                    ? "bg-bark-700 text-cream-100 shadow-[0_6px_16px_-6px_rgba(76,52,39,0.55)]"
                    : "bg-cream-100/60 text-bark-700 group-hover:bg-cream-200/70"
                )}
              >
                <Icon className="h-[17px] w-[17px]" strokeWidth={2} />
              </span>
              <span>{label}</span>
              {label === "Orders" && (
                <span className="ml-auto rounded-full bg-bark-700/10 px-2 py-0.5 text-[10px] font-semibold text-bark-700">
                  12
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        {/* Daily shift summary */}
        <div className="relative overflow-hidden rounded-[22px] border border-bark-700/15 bg-gradient-to-br from-bark-700 via-bark-800 to-bark-900 p-4 text-cream-100">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-cream-200/15 blur-2xl" />
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-cream-200/90">
            <PawPrint className="h-3.5 w-3.5" /> Ca làm hôm nay
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <div className="font-display text-[22px] font-semibold leading-none">12</div>
              <div className="mt-1 text-[11px] text-cream-200/80">đơn cần thiết kế</div>
            </div>
            <div className="flex -space-x-2">
              {["MS","TA","LC"].map((i) => (
                <span key={i} className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-cream-200 to-bark-300 text-[10px] font-bold text-bark-900 ring-2 ring-bark-900">
                  {i}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* User */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-bark-700/10 bg-white/55 px-3 py-2.5 backdrop-blur">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-cream-300 to-bark-300 font-semibold text-bark-900">
            AL
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-bark-900">Anh Le</div>
            <div className="text-[11px] text-ink-mute">Founder · Owner</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
