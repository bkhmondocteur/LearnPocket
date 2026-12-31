import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      className="lp-dialog lp-dialog-sm"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onCancel();
      }}
    >
      <div className="lp-dialog-card">
        <div className="lp-dialog-header">
          <div className="lp-confirm-head">
            <span className="lp-confirm-icon">
              <AlertTriangle size={20} />
            </span>
            <h2 className="lp-dialog-title">{title}</h2>
          </div>
          <button type="button" className="lp-icon-btn" onClick={onCancel} aria-label={cancelLabel}>
            <X size={16} />
          </button>
        </div>
        <p className="lp-confirm-msg">{message}</p>
        <div className="lp-dialog-actions">
          <button type="button" className="lp-btn lp-btn-ghost" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className="lp-btn lp-btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
