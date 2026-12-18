import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export function LoadingState({ label = "Loading records…" }: { label?: string }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center border border-stone/15 bg-forest/20 p-8 text-stone">
      <Loader2 className="h-6 w-6 animate-spin text-gold" />
      <p className="mt-3 font-mono text-xs tracking-wider uppercase">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center border border-stone/15 bg-forest/20 p-8 text-center">
      <Inbox className="h-7 w-7 text-stone/65" />
      <h3 className="mt-3 font-display text-2xl text-ivory">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-stone">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center border border-red-400/35 bg-red-950/30 p-6 text-center text-red-200">
      <AlertTriangle className="h-6 w-6 text-red-300" />
      <p className="mt-2.5 text-sm font-medium">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 border border-red-300/40 px-4 py-2 font-mono text-xs uppercase hover:bg-red-900/50"
        >
          Retry
        </button>
      )}
    </div>
  );
}
