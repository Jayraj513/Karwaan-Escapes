import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
  href?: string;
  className?: string;
  onClick?: () => void;
}

export function BrandLogo({
  variant = "light",
  compact = false,
  href = "/",
  className,
  onClick,
}: BrandLogoProps) {
  const isLight = variant === "light";

  const content = (
    <span
      className={cn(
        "group inline-flex items-center gap-3 select-none",
        className
      )}
    >
      <svg
        viewBox="0 0 48 44"
        fill="none"
        className="h-8 w-9 shrink-0 transition-transform duration-500 ease-out group-hover:scale-105"
        aria-hidden="true"
      >
        <g className="origin-[34px_11.5px] transition-transform duration-700 ease-out group-hover:rotate-45">
          <circle
            cx="34"
            cy="11.5"
            r="3.4"
            fill={isLight ? "#E7C943" : "#B89823"}
          />
          <path
            d="M34 5.2V7M34 16V17.8M27.7 11.5H29.5M38.5 11.5H40.3"
            stroke={isLight ? "#E7C943" : "#B89823"}
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M4 33L16.5 13L24.5 24L31.5 16L44 33"
          stroke={isLight ? "#F4F1E8" : "#14251D"}
          strokeWidth="2.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11 33L20 21.5L26.5 28.5"
          stroke={isLight ? "#B9B5A8" : "#5B635E"}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6 38C14.5 38 17 32.5 24.5 32.5C31.5 32.5 34.5 38 43 38"
          stroke={isLight ? "#E7C943" : "#B89823"}
          strokeWidth="1.8"
          strokeLinecap="round"
          className="transition-opacity duration-300 group-hover:opacity-90"
        />
      </svg>

      {!compact && (
        <span
          className={cn(
            "flex flex-col border-l pl-3 leading-none",
            isLight ? "border-stone/25" : "border-forest/20"
          )}
        >
          <span
            className={cn(
              "font-display text-lg sm:text-xl font-medium tracking-[0.16em] uppercase transition-colors duration-300",
              isLight
                ? "text-ivory group-hover:text-gold"
                : "text-forest group-hover:text-gold-muted"
            )}
          >
            Karwaan
          </span>
          <span
            className={cn(
              "mt-1 font-sans text-[9px] font-medium tracking-[0.38em] uppercase",
              isLight ? "text-stone" : "text-stone-dark"
            )}
          >
            Escapes
          </span>
        </span>
      )}
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Karwaan Escapes Home"
      className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      {content}
    </Link>
  );
}
