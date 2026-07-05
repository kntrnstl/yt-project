// components/ConfirmDialog.jsx
//
// A themed confirmation modal, replacing the browser's native confirm()
// dialog so destructive actions (delete, clear all) match the app's visual
// language instead of looking like a generic OS-level alert.

import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ isOpen, title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-sm backdrop-in px-4"
      onClick={onCancel}
    >
      <div
        className="modal-in bg-paper-surface dark:bg-ink-surface border border-paper-border dark:border-ink-border rounded-2xl shadow-xl max-w-sm w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-11 h-11 rounded-full bg-red-50 dark:bg-red-950/40 flex items-center justify-center mb-4">
          <AlertTriangle size={20} className="text-red-600" />
        </div>

        <h3 className="font-display font-semibold text-ink dark:text-paper mb-1.5">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{message}</p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-paper dark:bg-ink text-gray-700 dark:text-gray-300 hover:bg-paper-border/60 dark:hover:bg-ink-border/60 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
