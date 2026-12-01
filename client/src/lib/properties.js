// Same five properties and directions as docs/ranking-method.md
export const PROPERTY_ROWS = [
  { key: 'yieldStrengthMPa', label: 'Strength', unit: 'MPa', better: 'higher', kind: 'measured' },
  { key: 'elasticModulusGPa', label: 'Elastic modulus', unit: 'GPa', better: 'lower', kind: 'measured' },
  { key: 'corrosionResistance', label: 'Corrosion resistance', unit: 'score 1-10', better: 'higher', kind: 'score' },
  { key: 'biocompatibility', label: 'Biocompatibility', unit: 'score 1-10', better: 'higher', kind: 'score' },
  { key: 'costTier', label: 'Cost tier', unit: 'tier 1-5, 1 = cheapest', better: 'lower', kind: 'score' },
];
