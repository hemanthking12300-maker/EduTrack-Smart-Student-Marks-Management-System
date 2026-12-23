import React from 'react';

export function ResultBadge({ result }) {
  const isPass = result === 'PASS';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide ${
        isPass
          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          : result === 'FAIL'
          ? 'bg-red-100 text-red-800 border border-red-200'
          : 'bg-slate-100 text-slate-700 border border-slate-200'
      }`}
    >
      {result}
    </span>
  );
}

export function GradeBadge({ grade }) {
  const styles =
    grade === 'O' || grade === 'A+'
      ? 'bg-sky-100 text-sky-900 border-sky-200'
      : grade === 'A' || grade === 'B+'
      ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
      : grade === 'F'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-md text-xs font-bold border ${styles}`}>
      {grade}
    </span>
  );
}

export function RoleBadge({ role }) {
  const map = {
    ADMIN: 'bg-navy-100 text-navy-800 border-navy-200',
    TEACHER: 'bg-sky-100 text-sky-800 border-sky-200',
    STUDENT: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    PARENT: 'bg-amber-100 text-amber-800 border-amber-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${map[role] || 'bg-slate-100 text-slate-700'}`}>
      {role}
    </span>
  );
}
