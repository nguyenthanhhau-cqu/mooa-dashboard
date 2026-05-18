"use client";

import { Bell, Search, Command, Plus, Menu } from "lucide-react";
import { motion } from "framer-motion";

export function Topbar({
  onOpenSidebar,
}: {
  onOpenSidebar?: () => void;
}) {
  return (
    <header className="glass-strong sticky top-4 z-30 flex items-center gap-3 rounded-[26px] px-3 py-2.5 ring-soft md:gap-4 md:px-4 md:py-3">
      {/* Mobile sidebar trigger */}
      <button
        onClick={onOpenSidebar}
        className="grid h-10 w-10 place-items-center rounded-2xl border border-bark-700/10 bg-white/60 text-bark-800 transition hover:bg-white lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Search */}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
        <input
          type="text"
          placeholder="Search orders, customers, products…"
          className="w-full rounded-2xl border border-bark-700/10 bg-white/65 py-2.5 pl-11 pr-24 text-[14px] text-bark-900 placeholder:text-ink-mute outline-none ring-0 transition focus:border-bark-700/25 focus:bg-white"
        />
        <kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-lg border border-bark-700/10 bg-cream-100/80 px-2 py-1 text-[10px] font-medium text-ink-soft md:flex">
          <Command className="h-3 w-3" /> K
        </kbd>
      </div>

      {/* Quick action */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        className="hidden items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_10px_24px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800 sm:flex"
      >
        <Plus className="h-4 w-4" /> New order
      </motion.button>

      {/* Notifications */}
      <button
        className="relative grid h-11 w-11 place-items-center rounded-2xl border border-bark-700/10 bg-white/65 text-bark-800 transition hover:bg-white"
        aria-label="Notifications"
      >
        <Bell className="h-[18px] w-[18px]" />
        <span className="absolute right-2.5 top-2.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-bark-700 px-[3px] text-[9px] font-bold text-cream-100">
          3
        </span>
      </button>

      {/* Avatar */}
      <button className="grid h-11 w-11 place-items-center rounded-2xl border border-bark-700/10 bg-gradient-to-br from-cream-200 to-bark-300 text-[13px] font-bold text-bark-900 transition hover:shadow-md">
        AL
      </button>
    </header>
  );
}
