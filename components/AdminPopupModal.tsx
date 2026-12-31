'use client';

import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Trash2, X } from 'lucide-react';

export interface AdminPopupState {
  open: boolean;
  variant: 'success' | 'error' | 'confirm';
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void | Promise<void>;
}

interface AdminPopupModalProps {
  popup: AdminPopupState;
  busy?: boolean;
  onClose: () => void;
}

export default function AdminPopupModal({
  popup,
  busy = false,
  onClose,
}: AdminPopupModalProps) {
  useEffect(() => {
    if (!popup.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popup.open, busy, onClose]);

  if (!popup.open) return null;

  const isError = popup.variant === 'error';
  const isConfirm = popup.variant === 'confirm';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-popup-title"
      onClick={() => {
        if (!busy) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-2xl border border-[#E6E6F2] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#EFEFF6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {isError ? (
              <span className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </span>
            ) : isConfirm ? (
              <span className="w-8 h-8 rounded-full bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center shrink-0">
                <Trash2 className="w-4 h-4" />
              </span>
            ) : (
              <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            )}
            <h3
              id="admin-popup-title"
              className="text-sm font-bold text-[#1A1D2E]"
            >
              {popup.title}
            </h3>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close message popup"
            className="p-1.5 rounded-lg text-[#6B7280] hover:text-black hover:bg-[#F3F4F8] transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm text-[#374151] leading-relaxed">
            {popup.message}
          </p>
        </div>

        <div className="px-6 py-4 bg-[#FAFAFD] border-t border-[#EFEFF6] flex items-center justify-end gap-2.5">
          {isConfirm ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#4B5563] bg-white border border-[#D8DAE5] hover:bg-[#F3F4F8] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                {popup.cancelLabel || 'Cancel'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => popup.onConfirm?.()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Processing...' : popup.confirmLabel || 'Confirm Delete'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#1A1D2E] hover:bg-[#7D141B] rounded-lg transition-colors cursor-pointer"
            >
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
