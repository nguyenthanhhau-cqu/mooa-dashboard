"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { X } from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative min-h-screen w-full">
      {/* Decorative ambient blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 top-10 h-[460px] w-[460px] rounded-full bg-cream-300/35 blur-[120px]" />
        <div className="absolute -right-24 top-1/3 h-[520px] w-[520px] rounded-full bg-bark-300/20 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full bg-cream-400/25 blur-[140px]" />
      </div>

      <div className="mx-auto flex max-w-[1640px] gap-6 p-4 md:p-6">
        {/* Desktop sidebar */}
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] shrink-0 lg:block">
          <Sidebar />
        </aside>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              className="fixed inset-0 z-50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div
                className="absolute inset-0 bg-bark-900/40 backdrop-blur-sm"
                onClick={() => setMobileOpen(false)}
              />
              <motion.div
                initial={{ x: -40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -40, opacity: 0 }}
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
                className="absolute left-3 top-3 h-[calc(100vh-1.5rem)]"
              >
                <div className="relative h-full">
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="absolute -right-3 -top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-bark-900 text-cream-100 shadow-lg"
                    aria-label="Close menu"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <Sidebar onNavigate={() => setMobileOpen(false)} />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main column */}
        <main className="flex min-w-0 flex-1 flex-col gap-6">
          <Topbar onOpenSidebar={() => setMobileOpen(true)} />
          <div className="flex-1">{children}</div>
        </main>
      </div>
    </div>
  );
}
