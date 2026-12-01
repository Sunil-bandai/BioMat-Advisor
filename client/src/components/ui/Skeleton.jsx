export function SkeletonLine({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-100 ${className}`} />;
}

export default function Skeleton({ rows = 4, className = '' }) {
  return (
    <div className={`space-y-3 p-5 ${className}`}>
      <SkeletonLine className="h-6 w-1/3 mb-4" />
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonLine key={i} className={`h-4 ${i % 2 === 0 ? 'w-full' : 'w-4/5'}`} />
      ))}
    </div>
  );
}
