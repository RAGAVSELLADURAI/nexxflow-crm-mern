import React from 'react';

const styles = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Proposed: 'bg-amber-50 text-amber-700 border-amber-200',
  Prospect: 'bg-sky-50 text-sky-700 border-sky-200',
  Sent: 'bg-blue-50 text-blue-700 border-blue-200',
  Draft: 'bg-slate-100 text-slate-700 border-slate-200',
  'On Hold': 'bg-orange-50 text-orange-700 border-orange-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
}
