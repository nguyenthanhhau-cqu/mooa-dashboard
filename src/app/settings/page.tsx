"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Store,
  Bell,
  CreditCard,
  Truck,
  Users2,
  Check,
  ChevronRight,
  Globe,
  Plus,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

const TABS = [
  { id: "store", label: "Store", icon: Store },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "team", label: "Team", icon: Users2 },
] as const;

type TabId = (typeof TABS)[number]["id"];

function Toggle({
  on,
  onChange,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-6 w-11 rounded-full transition",
        on ? "bg-bark-700" : "bg-cream-300"
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 600, damping: 30 }}
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow",
          on ? "left-[22px]" : "left-0.5"
        )}
      />
    </button>
  );
}

function Row({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-bark-700/[0.07] py-4 last:border-b-0">
      <div className="min-w-0">
        <div className="font-semibold text-bark-900">{title}</div>
        {desc && <p className="mt-0.5 text-[12.5px] text-ink-soft">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState<TabId>("store");
  const [emails, setEmails] = useState(true);
  const [push, setPush] = useState(false);
  const [weekly, setWeekly] = useState(true);
  const [restock, setRestock] = useState(true);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Configuration"
        title="Settings"
        subtitle="Tune your storefront, team, billing and notifications."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        {/* Side tabs */}
        <Card className="h-fit p-3">
          <nav className="flex flex-col gap-1">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13.5px] font-medium transition",
                    active ? "text-bark-900" : "text-ink-soft hover:text-bark-900"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="settings-active"
                      className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-white/80 to-cream-200/70 ring-1 ring-bark-700/10 shadow-[0_8px_24px_-12px_rgba(76,52,39,0.30)]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-xl transition",
                      active
                        ? "bg-bark-700 text-cream-100"
                        : "bg-cream-100/60 text-bark-700 group-hover:bg-cream-200/70"
                    )}
                  >
                    <t.icon className="h-4 w-4" />
                  </span>
                  {t.label}
                  <ChevronRight
                    className={cn(
                      "ml-auto h-3.5 w-3.5 transition",
                      active ? "text-bark-700" : "text-ink-mute"
                    )}
                  />
                </button>
              );
            })}
          </nav>
        </Card>

        {/* Tab content */}
        <div className="flex flex-col gap-6">
          {tab === "store" && (
            <Card>
              <CardHeader subtitle="Atelier" title="Store settings" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                    Store name
                  </label>
                  <input
                    defaultValue="mooa.petelier"
                    className="mt-1.5 w-full rounded-2xl border border-bark-700/10 bg-white/65 px-4 py-2.5 text-[14px] outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                    Contact email
                  </label>
                  <input
                    defaultValue="hello@mooa-petelier.com"
                    className="mt-1.5 w-full rounded-2xl border border-bark-700/10 bg-white/65 px-4 py-2.5 text-[14px] outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                    Currency
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-bark-700/10 bg-white/65 px-4 py-2.5 text-[14px]">
                    <Globe className="h-4 w-4 text-ink-mute" /> USD · United States Dollar
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                    Tagline
                  </label>
                  <textarea
                    defaultValue="A petit atelier crafting heirloom-quality lifestyle for cherished pets."
                    rows={3}
                    className="mt-1.5 w-full resize-none rounded-2xl border border-bark-700/10 bg-white/65 px-4 py-3 text-[14px] outline-none focus:bg-white"
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-end gap-2">
                <button className="rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 hover:bg-white">
                  Discard
                </button>
                <button className="rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 hover:bg-bark-800">
                  Save changes
                </button>
              </div>
            </Card>
          )}

          {tab === "notifications" && (
            <Card>
              <CardHeader subtitle="Atelier" title="Notification settings" />
              <Row title="Email notifications" desc="Order confirmations, shipping updates and weekly recaps.">
                <Toggle on={emails} onChange={setEmails} />
              </Row>
              <Row title="Push notifications" desc="Real-time alerts on your devices.">
                <Toggle on={push} onChange={setPush} />
              </Row>
              <Row title="Weekly digest" desc="A curated performance summary every Monday at 9am.">
                <Toggle on={weekly} onChange={setWeekly} />
              </Row>
              <Row title="Low stock alerts" desc="Notified when any product crosses its reorder threshold.">
                <Toggle on={restock} onChange={setRestock} />
              </Row>
            </Card>
          )}

          {tab === "payment" && (
            <Card>
              <CardHeader subtitle="Atelier" title="Payment settings" />
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {[
                  { name: "Stripe", desc: "Cards, Apple Pay, Google Pay", active: true },
                  { name: "PayPal", desc: "Worldwide checkout", active: true },
                  { name: "Klarna", desc: "Pay in 4 installments", active: false },
                  { name: "Afterpay", desc: "Buy now, pay later", active: false },
                ].map((p) => (
                  <div
                    key={p.name}
                    className="flex items-center justify-between rounded-2xl border border-bark-700/10 bg-white/55 p-4"
                  >
                    <div>
                      <div className="font-semibold text-bark-900">{p.name}</div>
                      <div className="text-[12px] text-ink-mute">{p.desc}</div>
                    </div>
                    {p.active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e6efde] px-2.5 py-1 text-[11px] font-semibold text-[#4f6a3e]">
                        <Check className="h-3 w-3" /> Connected
                      </span>
                    ) : (
                      <button className="rounded-full border border-bark-700/15 bg-white/65 px-3 py-1 text-[11px] font-semibold text-bark-800 hover:bg-white">
                        Connect
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === "shipping" && (
            <Card>
              <CardHeader subtitle="Atelier" title="Shipping zones" />
              <div className="flex flex-col gap-3">
                {[
                  { zone: "Domestic · United States", carrier: "USPS · UPS", price: "$8 flat" },
                  { zone: "Europe", carrier: "DHL Express", price: "$24 · 3-5 days" },
                  { zone: "Asia Pacific", carrier: "FedEx International", price: "$32 · 4-7 days" },
                  { zone: "Rest of world", carrier: "DHL Worldwide", price: "$48 · 5-10 days" },
                ].map((z) => (
                  <div
                    key={z.zone}
                    className="flex items-center justify-between rounded-2xl border border-bark-700/10 bg-white/55 p-4"
                  >
                    <div>
                      <div className="font-semibold text-bark-900">{z.zone}</div>
                      <div className="text-[12px] text-ink-mute">{z.carrier}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[13px] font-semibold text-bark-900">{z.price}</div>
                      <button className="text-[11px] text-bark-700 hover:underline">Edit zone</button>
                    </div>
                  </div>
                ))}
                <button className="mt-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-bark-700/25 bg-white/30 py-3 text-[13px] font-semibold text-bark-700 hover:bg-white/60">
                  <Plus className="h-4 w-4" /> Add shipping zone
                </button>
              </div>
            </Card>
          )}

          {tab === "team" && (
            <Card>
              <CardHeader
                subtitle="Atelier"
                title="Team management"
                action={
                  <button className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-3.5 py-2 text-[12px] font-semibold text-cream-100 hover:bg-bark-800">
                    <Plus className="h-3.5 w-3.5" /> Invite member
                  </button>
                }
              />
              <div className="flex flex-col gap-2">
                {[
                  { name: "Anh Le", role: "Owner", email: "anh@mooa-petelier.com", initials: "AL" },
                  { name: "Mira Sato", role: "Operations", email: "mira@mooa-petelier.com", initials: "MS" },
                  { name: "Tom Ahn", role: "Atelier", email: "tom@mooa-petelier.com", initials: "TA" },
                  { name: "Layla Cruz", role: "Marketing", email: "layla@mooa-petelier.com", initials: "LC" },
                ].map((m) => (
                  <div
                    key={m.email}
                    className="flex items-center gap-3 rounded-2xl border border-bark-700/10 bg-white/55 p-3"
                  >
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-cream-200 to-bark-300 text-[13px] font-bold text-bark-900">
                      {m.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-bark-900">{m.name}</div>
                      <div className="text-[12px] text-ink-mute">{m.email}</div>
                    </div>
                    <span className="rounded-full border border-bark-700/10 bg-white/65 px-2.5 py-1 text-[11px] font-semibold text-bark-800">
                      {m.role}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}
