export default function BoneIcon({ className = '' }) {
  // Cortical & trabecular bone cross-section illustration
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="none">
      {/* Outer cortical rim */}
      <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.8" />
      <circle cx="50" cy="50" r="36" stroke="currentColor" strokeWidth="1" strokeOpacity="0.3" strokeDasharray="2 2" />

      {/* Osteon rings & Haversian canals */}
      {[
        [50, 50, 14, 4],
        [35, 36, 8, 2],
        [65, 36, 8, 2],
        [36, 64, 8, 2],
        [64, 64, 8, 2],
        [50, 24, 6, 1.5],
        [50, 76, 6, 1.5],
      ].map(([cx, cy, r, canalR], idx) => (
        <g key={idx} stroke="currentColor" strokeOpacity="0.6">
          <circle cx={cx} cy={cy} r={r} strokeWidth="1" />
          <circle cx={cx} cy={cy} r={canalR} fill="currentColor" fillOpacity="0.5" stroke="none" />
          <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} strokeWidth="0.5" strokeOpacity="0.4" />
          <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} strokeWidth="0.5" strokeOpacity="0.4" />
        </g>
      ))}
    </svg>
  );
}
