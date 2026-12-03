import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-4",
        align === "center" && "mx-auto max-w-2xl text-center",
        tone === "light" ? "text-beige" : "text-ink",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "eyebrow",
            tone === "light" ? "text-aqua" : "text-petrol",
          )}
        >
          <span
            className={cn(
              "h-px w-8",
              tone === "light" ? "bg-aqua/60" : "bg-petrol/50",
            )}
            aria-hidden
          />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-display text-[2.1rem] leading-[1.08] sm:text-5xl">
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "max-w-xl text-sm leading-relaxed sm:text-base",
            tone === "light" ? "text-beige/70" : "text-ink/60",
            align === "center" && "mx-auto",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
