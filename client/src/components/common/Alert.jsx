import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const STYLES = {
  error: 'border-rose-200 bg-rose-50 text-rose-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  info: 'border-indigo-200 bg-indigo-50 text-indigo-800',
};

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export default function Alert({ type = 'info', message, onClose, className = '' }) {
  if (!message) return null;
  const Icon = ICONS[type] || Info;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${STYLES[type] || STYLES.info} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-medium underline opacity-80 hover:opacity-100"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
