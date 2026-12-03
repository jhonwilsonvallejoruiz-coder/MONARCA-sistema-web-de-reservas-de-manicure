import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type BadgeTone =
  | "neutral"
  | "petrol"
  | "aqua"
  | "terracotta"
  | "success"
  | "danger"
  | "dark";

const tones: Record<BadgeTone, string> = {
  neutral: "border-ink/15 bg-white/60 text-ink/70",
  petrol: "border-petrol/25 bg-petrol/10 text-petrol",
  aqua: "border-aqua/40 bg-aqua/15 text-petrol-deep",
  terracotta: "border-terracotta/30 bg-terracotta/10 text-terracotta",
  success: "border-emerald-700/25 bg-emerald-700/10 text-emerald-800",
  danger: "border-red-700/25 bg-red-700/10 text-red-800",
  dark: "border-white/15 bg-white/10 text-beige",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.68rem] font-medium uppercase tracking-[0.14em]",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
