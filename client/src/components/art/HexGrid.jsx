export default function HexGrid({ className = '' }) {
  const hexPoints = (cx, cy, r) => {
    return Array.from({ length: 6 }, (_, i) => {
      const angle = ((i * 60 - 30) * Math.PI) / 180;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    }).join(' ');
  };

  const cells = [];
  const r = 24;
  const w = r * Math.sqrt(3);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 8; col++) {
      const cx = col * w + (row % 2 === 1 ? w / 2 : 0);
      const cy = row * r * 1.5;
      cells.push({ cx, cy, key: `${row}-${col}` });
    }
  }

  return (
    <svg viewBox="0 0 320 220" className={className} aria-hidden="true" fill="none">
      {cells.map((c) => (
        <polygon
          key={c.key}
          points={hexPoints(c.cx, c.cy, 22)}
          stroke="currentColor"
          strokeWidth="0.75"
          strokeOpacity="0.12"
        />
      ))}
    </svg>
  );
}
