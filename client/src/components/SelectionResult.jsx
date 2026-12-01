import { Link } from 'react-router-dom';
import { GlassCard, Badge, AlertBox, Button, DataTable } from './ui/index.js';
import { Trophy, CheckCircle2, AlertTriangle, ArrowRight, GitCompare, Activity } from 'lucide-react';

const pct = (x) => `${Math.round(x * 100)}%`;

const WEIGHT_LABELS = {
  yieldStrengthMPa: 'Mechanical Strength',
  elasticModulusGPa: 'Low Modulus (Flexibility)',
  corrosionResistance: 'Corrosion Resistance',
  biocompatibility: 'Biocompatibility',
  costTier: 'Cost Economy',
};

export default function SelectionResult({ selection }) {
  const { result, usedDemoData } = selection;
  const sens = result.sensitivity;
  const ranges = Object.fromEntries((sens?.ranges ?? []).map((r) => [r.materialId, r]));

  const top3 = result.ranking.slice(0, 3);
  const podiumStyles = [
    { rank: 1, medal: '🥇', label: 'Top Candidate', border: 'border-amber-300', bg: 'bg-gradient-to-b from-amber-50/70 to-white' },
    { rank: 2, medal: '🥈', label: 'Second Choice', border: 'border-slate-300', bg: 'bg-gradient-to-b from-slate-50/70 to-white' },
    { rank: 3, medal: '🥉', label: 'Third Choice', border: 'border-amber-600/30', bg: 'bg-gradient-to-b from-amber-50/30 to-white' },
  ];

  return (
    <div className="space-y-6">
      {usedDemoData && (
        <AlertBox variant="warning" title="Synthetic DEMO Data Alert">
          This result incorporates synthetic DEMO materials. It was computed for software validation only.
        </AlertBox>
      )}

      {result.warnings.length > 0 && (
        <AlertBox variant="warning" title="Review Clinical Testing Conditions">
          <ul className="mt-1 list-disc pl-4 space-y-1 text-xs">
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </AlertBox>
      )}

      {/* Top 3 Podium Cards */}
      {top3.length > 0 && (
        <div>
          <h2 className="text-sm font-heading font-bold text-navy-900 mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>Optimal Recommendations (TOPSIS Closeness)</span>
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            {top3.map((item, idx) => {
              const meta = podiumStyles[idx];
              const range = ranges[item.materialId];
              return (
                <div
                  key={item.materialId}
                  className={`rounded-2xl border ${meta.border} ${meta.bg} p-5 shadow-sm flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl">{meta.medal}</span>
                      <span className="text-xs font-bold text-slate-400 font-mono">
                        Rank #{item.rank}
                      </span>
                    </div>

                    <Link
                      to={`/materials/${item.materialId}`}
                      className="font-heading font-bold text-navy-900 text-base hover:text-teal-600 transition-colors block"
                    >
                      {item.name}
                    </Link>

                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                        Score C*
                      </span>
                      <span className="font-mono font-bold text-teal-700 text-sm">
                        {item.closeness.toFixed(3)}
                      </span>
                    </div>

                    {range && (
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                          Stability
                        </span>
                        <Badge variant={range.bestRank === range.worstRank ? 'success' : 'warning'}>
                          {range.bestRank === range.worstRank ? 'Stable' : `Ranks ${range.bestRank}–${range.worstRank}`}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Ranking Table */}
      <GlassCard>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-base font-heading font-bold text-navy-900">
              Complete Candidate Ranking
            </h3>
            <p className="text-xs text-slate-400">Relative closeness to positive-ideal solution</p>
          </div>
          {result.ranking.length >= 2 && (
            <Link
              to={`/compare?ids=${result.ranking.slice(0, 4).map((r) => r.materialId).join(',')}`}
              className="btn-secondary !py-1.5 !px-3 !text-xs font-semibold"
            >
              <GitCompare className="h-3.5 w-3.5 text-teal-600" />
              <span>Compare Top {Math.min(4, result.ranking.length)} Side-by-Side</span>
            </Link>
          )}
        </div>

        {result.ranking.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            No materials qualified under the specified constraints. Review exclusions below.
          </p>
        ) : (
          <DataTable>
            <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-3 w-14 text-center">Rank</th>
                <th className="p-3">Material Candidate</th>
                <th className="p-3 w-48">TOPSIS Score (C*)</th>
                {sens && <th className="p-3 text-center">Rank Range*</th>}
                <th className="p-3">Algorithm Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {result.ranking.map((item) => {
                const range = ranges[item.materialId];
                return (
                  <tr key={item.materialId} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3 text-center font-bold text-navy-900 font-mono">
                      #{item.rank}
                    </td>
                    <td className="p-3 font-semibold text-navy-900">
                      <Link to={`/materials/${item.materialId}`} className="hover:text-teal-600 transition-colors">
                        {item.name}
                      </Link>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-teal-700 text-xs w-10">
                          {item.closeness.toFixed(3)}
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-teal-500"
                            style={{ width: `${Math.min(100, Math.max(8, item.closeness * 100))}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    {sens && (
                      <td className="p-3 text-center">
                        {range ? (
                          <Badge variant={range.bestRank === range.worstRank ? 'success' : 'warning'}>
                            {range.bestRank === range.worstRank
                              ? 'Strictly #' + range.bestRank
                              : `#${range.bestRank} to #${range.worstRank}`}
                          </Badge>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                    )}
                    <td className="p-3 text-slate-600 leading-relaxed">
                      {item.explanation}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </GlassCard>

      {/* Sensitivity Analysis Section */}
      {sens && (
        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <Activity className="h-4 w-4 text-teal-600" />
            <h3 className="text-base font-heading font-bold text-navy-900">
              Weight Sensitivity & Decision Stability
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 text-xs leading-relaxed text-slate-700">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={sens.topStable ? 'success' : 'warning'}>
                {sens.topStable ? 'Robust Outcome' : 'Weight Dependent'}
              </Badge>
              <span className="font-semibold text-navy-900">
                Top choice remained rank #1 across {sens.topStableIn} of {sens.scenarios} weight scenarios
              </span>
            </div>
            <p className="text-slate-600">
              {sens.topStable
                ? 'The top-ranked candidate is stable against minor preference adjustments (±20% criteria weight shifts).'
                : 'The optimal material depends on the exact weight priorities assigned. Inspect individual criteria trade-offs.'}
            </p>
            <p className="mt-2 text-[11px] text-slate-400 italic">*{sens.note}</p>
          </div>
        </GlassCard>
      )}

      {/* Excluded Materials */}
      {result.excluded.length > 0 && (
        <GlassCard>
          <div className="flex items-center gap-2 mb-3 text-amber-800">
            <AlertTriangle className="h-4 w-4" />
            <h3 className="text-sm font-heading font-bold text-navy-900">
              Excluded Candidate Materials ({result.excluded.length})
            </h3>
          </div>

          <div className="space-y-2">
            {result.excluded.map((e) => (
              <div
                key={e.materialId}
                className="flex items-start justify-between p-3 rounded-xl border border-amber-200/60 bg-amber-50/40 text-xs"
              >
                <span className="font-bold text-navy-900">{e.name}</span>
                <span className="text-amber-800 font-medium">{e.reason}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Normalized Weights Breakdown */}
      <GlassCard>
        <h3 className="text-sm font-heading font-bold text-navy-900 mb-3">
          Normalized Criteria Weights Used
        </h3>

        <div className="grid gap-3 sm:grid-cols-5 text-xs">
          {Object.entries(result.weightsUsed).map(([key, value]) => (
            <div key={key} className="p-3 rounded-xl border border-slate-200/70 bg-slate-50/50">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {WEIGHT_LABELS[key] || key}
              </span>
              <span className="mt-1 font-mono font-bold text-teal-700 text-sm block">
                {pct(value)}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>

      <p className="text-[11px] text-slate-400 leading-relaxed">
        Medical Decision Support Aid. Closeness coefficient C* is computed relative to the active candidate pool.
        Corrosion resistance, biocompatibility, and cost tier reflect peer-reviewed standardized rubric scores.
      </p>
    </div>
  );
}
