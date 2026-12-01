export default function ToothIcon({ className = '' }) {
  // Dental molar anatomy & enamel line
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true" fill="none">
      <path
        d="M20,38 C20,18 32,10 50,10 C68,10 80,18 80,38 C80,56 75,75 70,102 C69,108 61,110 57,104 C53,98 48,88 48,88 C48,88 43,98 39,104 C35,110 27,108 26,102 C21,75 16,56 20,38 Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.85"
      />
      {/* Enamel contour */}
      <path
        d="M30,22 C36,16 44,14 50,14 C56,14 64,16 70,22 C74,27 75,34 74,40"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
      {/* Pulp chamber line */}
      <path
        d="M40,45 C40,38 46,35 50,35 C54,35 60,38 60,45 C60,55 56,70 54,82 M46,82 C44,70 40,55 40,45"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.3"
        strokeDasharray="2 2"
      />
    </svg>
  );
}
