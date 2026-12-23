const TONES = {
  neutral: 'border-slate-200 bg-slate-100 text-slate-700',
  indigo: 'border-blue-200 bg-blue-50 text-blue-700',
  blue: 'border-blue-200 bg-blue-50 text-blue-700',
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  rose: 'border-rose-200 bg-rose-50 text-rose-700',
  sky: 'border-sky-200 bg-sky-50 text-sky-700',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

const STATUS_TONE = {
  Pending: 'amber',
  Proposed: 'amber',
  Accepted: 'emerald',
  Confirmed: 'sky',
  Completed: 'emerald',
  Declined: 'rose',
  Cancelled: 'rose',
  Expired: 'neutral',
};

export function StatusBadge({ status }) {
  return <Badge tone={STATUS_TONE[status] || 'neutral'}>{status}</Badge>;
}
