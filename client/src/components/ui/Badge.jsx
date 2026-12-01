export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200/60',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200/60',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200/60',
    info: 'bg-teal-50 text-teal-700 border border-teal-200/60',
    demo: 'bg-amber-100 text-amber-900 border border-amber-300 font-semibold tracking-wide',
    admin: 'bg-purple-50 text-purple-700 border border-purple-200',
    engineer: 'bg-teal-50 text-teal-700 border border-teal-200',
    supplier: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
  };

  return (
    <span className={`badge ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
}
