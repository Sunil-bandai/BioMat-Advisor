export default function MolecularLattice({ className = '' }) {
  // Medical-science abstract molecular nodes & bonds
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.1" />
        </radialGradient>
      </defs>

      {/* Hexagonal bonds */}
      <g stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.3" strokeDasharray="3 3">
        <polygon points="160,40 240,86 240,178 160,224 80,178 80,86" />
        <polygon points="160,100 210,129 210,187 160,216 110,187 110,129" />
        <line x1="160" y1="40" x2="160" y2="100" />
        <line x1="240" y1="86" x2="210" y2="129" />
        <line x1="240" y1="178" x2="210" y2="187" />
        <line x1="160" y1="224" x2="160" y2="216" />
        <line x1="80" y1="178" x2="110" y2="187" />
        <line x1="80" y1="86" x2="110" y2="129" />
      </g>

      {/* Primary Nodes */}
      {[
        [160, 40, 7],
        [240, 86, 6],
        [240, 178, 8],
        [160, 224, 7],
        [80, 178, 6],
        [80, 86, 7],
        [160, 100, 5],
        [210, 129, 6],
        [210, 187, 5],
        [160, 216, 6],
        [110, 187, 5],
        [110, 129, 6],
        [160, 158, 9], // Center atom
      ].map(([x, y, r], idx) => (
        <g key={idx}>
          <circle cx={x} cy={y} r={r * 2} fill="url(#nodeGlow)" />
          <circle cx={x} cy={y} r={r} fill="#22D3EE" fillOpacity="0.8" />
          <circle cx={x} cy={y} r={r * 0.4} fill="#FFFFFF" />
        </g>
      ))}
    </svg>
  );
}
