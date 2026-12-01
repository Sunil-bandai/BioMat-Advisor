export default function DataTable({ children, className = '' }) {
  return (
    <div className={`overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm ${className}`}>
      <table className="w-full text-left text-sm">
        {children}
      </table>
    </div>
  );
}

