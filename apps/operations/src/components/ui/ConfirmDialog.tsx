"use client";

import { AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  destructive = false,
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex items-start gap-3 text-sm text-stone">
        <AlertTriangle
          className={`mt-0.5 h-5 w-5 shrink-0 ${
            destructive ? "text-red-400" : "text-gold"
          }`}
        />
        <p className="leading-relaxed">{message}</p>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] border border-stone/25 px-4 py-2 text-xs font-medium tracking-wider text-stone uppercase hover:border-ivory hover:text-ivory"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className={`min-h-[40px] px-5 py-2 text-xs font-semibold tracking-wider uppercase disabled:opacity-60 ${
            destructive
              ? "border border-red-400/50 bg-red-900/70 text-red-100 hover:bg-red-800"
              : "border border-gold bg-gold text-charcoal hover:bg-[#efd662]"
          }`}
        >
          {loading ? "Processing…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
