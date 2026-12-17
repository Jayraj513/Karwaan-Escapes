import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[min(94vw,1560px)] px-[clamp(1.25rem,3vw,4rem)]",
        className
      )}
    >
      {children}
    </div>
  );
}
