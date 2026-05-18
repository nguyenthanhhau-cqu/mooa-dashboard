import { cn } from "@/lib/cn";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div>
        {eyebrow && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-bark-700/10 bg-white/55 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-bark-700" />
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-[34px] font-semibold leading-[1.05] tracking-tight text-bark-900 md:text-[42px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 max-w-2xl text-[14px] text-ink-soft md:text-[15px]">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
