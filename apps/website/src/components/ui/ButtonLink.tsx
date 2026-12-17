import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "gold" | "outline-light" | "forest" | "outline-dark";

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  onClick?: () => void;
}

const variantClasses: Record<ButtonVariant, string> = {
  gold: "bg-gold text-charcoal hover:bg-[#efd662] border border-gold",
  "outline-light":
    "bg-transparent text-ivory border border-ivory/35 hover:border-gold hover:text-gold",
  forest: "bg-forest text-ivory hover:bg-forest-light border border-forest",
  "outline-dark":
    "bg-transparent text-forest border border-forest/30 hover:border-forest hover:bg-forest/5",
};

export function ButtonLink({
  href,
  children,
  variant = "gold",
  className,
  onClick,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase transition-all duration-300 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </Link>
  );
}
