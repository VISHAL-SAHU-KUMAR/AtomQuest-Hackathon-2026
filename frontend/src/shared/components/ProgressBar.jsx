export function ProgressBar({ value }) {
  const width = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="h-2.5 rounded-full bg-slate-100">
      <div className="h-2.5 rounded-full bg-emerald-500" style={{ width: `${width}%` }} />
    </div>
  );
}
