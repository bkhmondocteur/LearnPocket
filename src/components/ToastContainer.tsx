import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="lp-toast-stack lp-no-print" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`lp-toast lp-toast-${toast.tone}`}>
          {toast.tone === 'success' && <CheckCircle2 size={17} />}
          {toast.tone === 'info' && <Info size={17} />}
          {toast.tone === 'warning' && <AlertTriangle size={17} />}
          <span className="lp-toast-text">{toast.text}</span>
          <button
            type="button"
            className="lp-toast-close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Fermer"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
