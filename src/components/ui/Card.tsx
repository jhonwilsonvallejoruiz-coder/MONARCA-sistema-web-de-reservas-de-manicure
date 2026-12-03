import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type CardVariant = "default" | "dark" | "muted" | "outline";

const variants: Record<CardVariant, string> = {
  default:
    "border border-ink/10 bg-white/75 shadow-card backdrop-blur-sm",
  dark: "border border-white/10 bg-petrol-deep/80 text-beige shadow-soft",
  muted: "border border-ink/10 bg-beige/60",
  outline: "border border-ink/15 bg-transparent",
};

export function Card({
  variant = "default",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: CardVariant }) {
  return (
    <div
      className={cn("rounded-[1.75rem]", variants[variant], className)}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 pb-0 sm:p-7 sm:pb-0", className)} {...props} />;
}

export function CardBody({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 sm:p-7", className)} {...props} />;
}
