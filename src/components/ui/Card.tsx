import { cn } from "@/lib/cn";

export function Card({
  className,
  children,
  as: As = "div",
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  as?: React.ElementType;
}) {
  return (
    <As className={cn("glass-card p-5 md:p-6", className)} {...rest}>
      {children}
    </As>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-4", className)}>
      <div>
        <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
          {subtitle}
        </div>
        <h3 className="font-display text-[20px] font-semibold tracking-tight text-bark-900">
          {title}
        </h3>
      </div>
      {action}
    </div>
  );
}
