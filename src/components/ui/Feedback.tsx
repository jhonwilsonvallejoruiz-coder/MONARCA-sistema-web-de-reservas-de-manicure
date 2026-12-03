import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <Loader2
      className={cn("h-5 w-5 animate-spin text-petrol", className)}
      aria-hidden
    />
  );
}

type AlertTone = "error" | "success" | "info";

const alertStyles: Record<AlertTone, { wrapper: string; icon: LucideIcon }> = {
  error: {
    wrapper: "border-red-700/25 bg-red-700/10 text-red-900",
    icon: AlertCircle,
  },
  success: {
    wrapper: "border-emerald-700/25 bg-emerald-700/10 text-emerald-900",
    icon: CheckCircle2,
  },
  info: {
    wrapper: "border-petrol/25 bg-petrol/10 text-petrol-deep",
    icon: Info,
  },
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  const style = alertStyles[tone];
  const Icon = style.icon;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm",
        style.wrapper,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="space-y-1">
        {title ? <p className="font-medium">{title}</p> : null}
        {children ? <div className="text-sm opacity-90">{children}</div> : null}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-dashed border-ink/15 bg-white/40 px-6 py-14 text-center",
        className,
      )}
    >
      {Icon ? (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-petrol/10 text-petrol">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      ) : null}
      <p className="font-display text-xl text-ink">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm leading-relaxed text-ink/55">
          {description}
        </p>
      ) : null}
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-2xl bg-ink/10", className)}
      aria-hidden
    />
  );
}

export function StatLabel({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ink/50",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
