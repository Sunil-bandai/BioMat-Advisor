export default function FormField({ label, hint, error, children, required, htmlFor, className = '' }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
          {label}
          {required && <span className="text-rose-500 ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="text-xs text-slate-400 leading-normal">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-rose-600 font-medium leading-normal" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
