import React from 'react';
import Tilt3DCard from './Tilt3DCard';

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'navy' }) {
  const accentStyles = {
    navy: 'from-navy-600 to-navy-800 text-white shadow-navy-700/30',
    sky: 'from-sky-400 to-sky-600 text-white shadow-sky-500/30',
    emerald: 'from-emerald-400 to-emerald-600 text-white shadow-emerald-500/30',
    amber: 'from-amber-400 to-amber-600 text-white shadow-amber-500/30',
    red: 'from-red-400 to-red-600 text-white shadow-red-500/30',
  };

  const barStyles = {
    navy: 'from-navy-600 to-navy-800',
    sky: 'from-sky-400 to-sky-600',
    emerald: 'from-emerald-400 to-emerald-600',
    amber: 'from-amber-400 to-amber-600',
    red: 'from-red-400 to-red-600',
  };

  return (
    <Tilt3DCard intensity={6} className="card-3d overflow-hidden">
      <div className={`h-1.5 w-full bg-gradient-to-r ${barStyles[accent] || barStyles.navy}`} />
      <div className="p-5 flex items-start justify-between gap-4 preserve-3d">
        <div className="translate-z-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
          {subtitle && <p className="mt-1.5 text-xs text-slate-500 font-medium">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`p-3 rounded-2xl bg-gradient-to-br shadow-lg translate-z-20 ${
              accentStyles[accent] || accentStyles.navy
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Tilt3DCard>
  );
}
