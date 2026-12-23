import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  if (fullScreen) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-navy-700" />
        <p className="text-sm font-medium">{label}</p>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-2.5 py-8 text-slate-500">
      <Loader2 className="w-5 h-5 animate-spin text-navy-700" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
