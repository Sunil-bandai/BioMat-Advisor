export default function StatCard({ label, value, icon: Icon, subtext, trend, className = '' }) {
  return (
    <div className={`glass-card p-5 hover:border-teal-500/30 transition-all ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-1.5 text-2xl font-heading font-bold text-navy-900">{value}</p>
        </div>
        {Icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtext || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          {trend && <span className="font-medium text-emerald-600">{trend}</span>}
          {subtext && <span>{subtext}</span>}
        </div>
      )}
    </div>
  );
}

