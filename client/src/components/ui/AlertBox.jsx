import { AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';

export default function AlertBox({ children, variant = 'warning', title, className = '' }) {
  const styles = {
    warning: {
      box: 'bg-amber-50/80 border-amber-200 text-amber-900',
      icon: AlertTriangle,
      iconColor: 'text-amber-600',
    },
    danger: {
      box: 'bg-rose-50/80 border-rose-200 text-rose-900',
      icon: AlertCircle,
      iconColor: 'text-rose-600',
    },
    info: {
      box: 'bg-teal-50/80 border-teal-200 text-teal-900',
      icon: Info,
      iconColor: 'text-teal-600',
    },
    success: {
      box: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
      icon: CheckCircle2,
      iconColor: 'text-emerald-600',
    },
  };

  const config = styles[variant] || styles.warning;
  const Icon = config.icon;

  return (
    <div className={`rounded-xl border p-4 text-sm flex gap-3 ${config.box} ${className}`} role="alert">
      <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${config.iconColor}`} />
      <div className="flex-1 text-sm leading-relaxed">
        {title && <p className="font-semibold mb-1">{title}</p>}
        {children}
      </div>
    </div>
  );
}
