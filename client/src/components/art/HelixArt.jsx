export default function HelixArt({ className = '' }) {
  // Biocompatibility DNA/biopolymer helix curve
  return (
    <svg viewBox="0 0 100 240" className={className} aria-hidden="true" fill="none">
      {/* Helix rungs */}
      {[20, 50, 80, 110, 140, 170, 200, 220].map((y, i) => {
        const span = 25 * Math.sin((i / 8) * Math.PI * 2);
        return (
          <line
            key={i}
            x1={50 - span}
            y1={y}
            x2={50 + span}
            y2={y}
            stroke="currentColor"
            strokeWidth="1.2"
            strokeOpacity="0.4"
          />
        );
      })}
      {/* Wave strand 1 */}
      <path
        d="M50,10 Q20,40 50,70 T50,130 T50,190 T50,230"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeOpacity="0.75"
        strokeLinecap="round"
      />
      {/* Wave strand 2 */}
      <path
        d="M50,10 Q80,40 50,70 T50,130 T50,190 T50,230"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

