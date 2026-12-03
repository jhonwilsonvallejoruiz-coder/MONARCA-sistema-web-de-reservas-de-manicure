import { cn } from "@/lib/utils";

export type SocialName = "whatsapp" | "instagram" | "facebook" | "tiktok";

const paths: Record<SocialName, React.ReactNode> = {
  whatsapp: (
    <path d="M12.04 2.5a9.42 9.42 0 0 0-8.1 14.2L2.5 21.5l4.93-1.4A9.42 9.42 0 1 0 12.04 2.5Zm0 1.7a7.72 7.72 0 1 1-3.94 14.36l-.28-.16-2.93.83.85-2.86-.17-.29A7.72 7.72 0 0 1 12.04 4.2Zm-3.2 3.83c-.17 0-.45.06-.69.3-.24.24-.9.88-.9 2.14 0 1.26.92 2.48 1.05 2.65.13.17 1.79 2.86 4.4 3.9 2.17.86 2.61.69 3.08.64.47-.04 1.52-.62 1.74-1.22.21-.6.21-1.11.15-1.22-.06-.11-.24-.17-.5-.3-.26-.13-1.52-.75-1.75-.84-.24-.09-.41-.13-.58.13-.17.26-.66.84-.81 1.01-.15.17-.3.19-.56.06-.26-.13-1.09-.4-2.08-1.28-.77-.69-1.28-1.53-1.43-1.79-.15-.26-.02-.4.11-.53.11-.11.26-.3.39-.45.13-.15.17-.26.26-.43.09-.17.04-.32-.02-.45-.06-.13-.58-1.39-.79-1.9-.21-.5-.42-.43-.58-.44l-.5-.01Z" />
  ),
  instagram: (
    <>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle
        cx="12"
        cy="12"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle cx="17.2" cy="6.8" r="1.2" />
    </>
  ),
  facebook: (
    <path d="M13.6 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.29-.04-1.27-.12-2.41-.12-2.39 0-4.03 1.46-4.03 4.14v2.31H7.6V13h2.75v8h3.25Z" />
  ),
  tiktok: (
    <path d="M14.5 3h-2.9v11.05a2.45 2.45 0 1 1-2.1-2.43V8.66a5.35 5.35 0 1 0 5 5.33V9.3a6.2 6.2 0 0 0 3.6 1.15V7.53a3.6 3.6 0 0 1-3.6-3.6V3Z" />
  ),
};

export function SocialIcon({
  name,
  className,
}: {
  name: SocialName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={cn("h-5 w-5", className)}
    >
      {paths[name]}
    </svg>
  );
}
