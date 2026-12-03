import { cn } from "@/lib/utils";

export function MonarchMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
      className={cn("h-10 w-10", className)}
    >
      <path
        d="M24 16.5c-1.8 0-2.8 1.3-2.8 3.6v13.2c0 2.3 1 3.6 2.8 3.6s2.8-1.3 2.8-3.6V20.1c0-2.3-1-3.6-2.8-3.6Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M21.8 23.4C17.6 16.4 10.7 14.7 7.9 19c-2.8 4.4 1.6 11.6 9.6 12.7"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M26.2 23.4c4.2-7 11.1-8.7 13.9-4.4 2.8 4.4-1.6 11.6-9.6 12.7"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M21.8 29.6c-3.5 3.8-8.7 4.6-10.9 1.9-2-2.6.4-7.1 4.9-9"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M26.2 29.6c3.5 3.8 8.7 4.6 10.9 1.9 2-2.6-.4-7.1-4.9-9"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M22.4 18.2c-1.4-2.4-1-4.6.6-6.2M25.6 18.2c1.4-2.4 1-4.6-.6-6.2"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="24" cy="11.4" r="1.4" fill="#C6601F" />
    </svg>
  );
}

export function Logo({
  className,
  tone = "dark",
  showWordmark = true,
  subtitle = "Manicure & Pedicure",
}: {
  className?: string;
  tone?: "dark" | "light";
  showWordmark?: boolean;
  subtitle?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3",
        tone === "light" ? "text-beige" : "text-ink",
        className,
      )}
      aria-label="Monarca"
    >
      <MonarchMark className="h-9 w-9 shrink-0" />
      {showWordmark ? (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.35rem] tracking-[0.32em]">
            MONARCA
          </span>
          {subtitle ? (
            <span className="mt-1 text-[0.5rem] uppercase tracking-[0.4em] opacity-60">
              {subtitle}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
