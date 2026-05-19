import clsx from 'clsx';

const tones = {
  DRAFT: 'bg-slate-100 text-slate-700',
  SUBMITTED: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-emerald-100 text-emerald-800',
  RETURNED: 'bg-rose-100 text-rose-800',
  REJECTED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  ON_TRACK: 'bg-blue-100 text-blue-800',
  NOT_STARTED: 'bg-slate-100 text-slate-700',
  AT_RISK: 'bg-rose-100 text-rose-800',
};

export function StatusBadge({ value }) {
  return (
    <span className={clsx('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', tones[value] || tones.DRAFT)}>
      {String(value || '').replaceAll('_', ' ')}
    </span>
  );
}
