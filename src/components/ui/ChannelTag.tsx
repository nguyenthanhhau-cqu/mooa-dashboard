import { cn } from "@/lib/cn";

export type ChannelId = "Facebook" | "Instagram" | "Shopee" | "TikTok" | "Web";

const tones: Record<ChannelId, string> = {
  Facebook:  "bg-[#e1e9f5] text-[#2f4a78] ring-[#2f4a78]/10",
  Instagram: "bg-[#f6e1eb] text-[#9a3c6a] ring-[#9a3c6a]/10",
  Shopee:    "bg-[#fbe1d0] text-[#a8460f] ring-[#a8460f]/10",
  TikTok:    "bg-[#e8e4eb] text-[#2a1d2e] ring-[#2a1d2e]/10",
  Web:       "bg-cream-200/80 text-bark-800 ring-bark-700/10",
};

const dot: Record<ChannelId, string> = {
  Facebook:  "bg-[#3b5aa0]",
  Instagram: "bg-[#c44d8a]",
  Shopee:    "bg-[#ee4d2d]",
  TikTok:    "bg-[#1d1c20]",
  Web:       "bg-bark-700",
};

export const ALL_CHANNELS: ChannelId[] = ["Facebook", "Instagram", "Shopee", "TikTok", "Web"];

export function ChannelTag({
  channel,
  size = "md",
}: {
  channel: ChannelId;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold ring-1",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
        tones[channel]
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dot[channel])} />
      {channel}
    </span>
  );
}
