import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 ${fullScreen ? 'min-h-[60vh]' : 'py-12'}`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
