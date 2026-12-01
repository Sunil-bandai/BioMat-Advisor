import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api, { getErrorMessage } from '../lib/api.js';
import { PROPERTY_ROWS } from '../lib/properties.js';
import ProvenanceList from '../components/ProvenanceList.jsx';
import {
  PageHeader,
  GlassCard,
  Badge,
  AlertBox,
  ErrorState,
  Skeleton,
} from '../components/ui/index.js';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';

function bestSet(materials, row) {
  // Strength from different tests is not like for like, so no winner is highlighted
  if (row.key === 'yieldStrengthMPa' && new Set(materials.map((m) => m.strengthBasis)).size > 1) {
    return new Set();
  }
  const values = materials.map((m) => m.properties[row.key]);
  const best = row.better === 'higher' ? Math.max(...values) : Math.min(...values);
  if (values.every((v) => v === best)) return new Set();
  return new Set(values.flatMap((v, i) => (v === best ? [i] : [])));
}

export default function Compare() {
  const [params] = useSearchParams();
  const ids = params.get('ids') ?? '';

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['compare', ids],
    queryFn: async () => (await api.get('/materials/compare', { params: { ids } })).data.data,
    enabled: ids !== '',
    retry: false,
  });

  if (!ids) {
    return (
      <div className="text-center py-16">
        <GlassCard className="max-w-md mx-auto text-center p-8">
          <Sparkles className="mx-auto h-10 w-10 text-teal-500 mb-3" />
          <h2 className="text-lg font-heading font-bold text-navy-900">No materials chosen to compare</h2>
          <p className="mt-1.5 text-xs text-slate-500 mb-5">
            Select 2 to 4 materials from the catalog to compare their properties side-by-side.
          </p>
          <Link to="/materials" className="btn-primary !text-xs">
            Browse Materials
          </Link>
        </GlassCard>
      </div>
    );
  }

  if (isLoading) return <Skeleton rows={8} />;
  if (isError) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        action={
          <Link to="/materials" className="btn-secondary !text-xs">
            Back to Browse
          </Link>
        }
      />
    );
  }

  const { materials, warnings, usedDemoData } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
        <Link to="/materials" className="hover:text-teal-600 transition-colors inline-flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" />
          <span>Biomaterials Catalog</span>
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">Side-by-Side Comparison</span>
      </div>

      <PageHeader
        title="Side-by-Side Comparison"
        subtitle={`Comparative analysis across ${materials.length} selected biomaterials.`}
        actions={
          <Link to="/materials" className="btn-secondary !py-2 !px-3.5 !text-xs">
            Pick Other Materials
          </Link>
        }
      />

      {usedDemoData && (
        <AlertBox variant="warning" title="Synthetic DEMO Data Included">
          This comparison incorporates synthetic test materials. It is for algorithm demonstration only.
        </AlertBox>
      )}

      {warnings.length > 0 && (
        <AlertBox variant="warning" title="Clinical Test Variance Warning">
          <ul className="list-disc pl-4 space-y-1 mt-1 text-xs">
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </AlertBox>
      )}

      {/* Comparison Grid */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70">
              <th className="p-4 w-60 sticky left-0 bg-slate-50/95 backdrop-blur-sm z-10 font-heading font-bold text-navy-900 text-xs uppercase tracking-wider">
                Evaluation Criterion
              </th>
              {materials.map((m) => (
                <th key={m.id} className="p-4 min-w-[200px] align-top">
                  <div className="flex items-center gap-2 mb-1">
                    <Link
                      to={`/materials/${m.id}`}
                      className="font-heading font-bold text-navy-900 hover:text-teal-600 transition-colors"
                    >
                      {m.name}
                    </Link>
                    {m.isDemo && <Badge variant="demo">DEMO</Badge>}
                  </div>
                  <div className="text-xs font-medium text-slate-500 capitalize">{m.category}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {PROPERTY_ROWS.map((row) => {
              const best = bestSet(materials, row);
              const max = Math.max(...materials.map((m) => m.properties[row.key]));
              return (
                <tr key={row.key} className="hover:bg-slate-50/40 transition-colors">
                  <td className="p-4 sticky left-0 bg-white/95 backdrop-blur-sm z-10 border-r border-slate-100">
                    <div className="font-heading font-bold text-navy-900">{row.label}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {row.unit} · <span className="capitalize">{row.better}</span> is optimal
                      {row.kind === 'score' ? ' (team score)' : ''}
                    </div>
                  </td>
                  {materials.map((m, i) => {
                    const value = m.properties[row.key];
                    const isOptimal = best.has(i);
                    return (
                      <td
                        key={m.id}
                        className={`p-4 transition-colors ${isOptimal ? 'bg-teal-50/40' : ''}`}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${isOptimal ? 'text-teal-900' : 'text-slate-800'}`}>
                            {value}
                          </span>
                          {row.key === 'yieldStrengthMPa' && (
                            <span className="text-[11px] text-slate-400">
                              ({m.strengthBasis})
                            </span>
                          )}
                          {isOptimal && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-teal-100/80 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                              <Check className="h-3 w-3" />
                              <span>best</span>
                            </span>
                          )}
                        </div>

                        {/* Relative bar */}
                        <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${isOptimal ? 'bg-teal-500' : 'bg-slate-400'}`}
                            style={{ width: `${Math.min(100, Math.max(5, (value / max) * 100))}%` }}
                          />
                        </div>

                        <div className="mt-1.5 text-[10px] text-slate-400">
                          Source #{m.provenance[row.key].sourceIndex + 1}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-400">
        Relative bars compare magnitude within this chosen cohort, not an absolute quality score.
        Corrosion, biocompatibility and cost tier are peer-reviewed team scores following the standardized scoring rubric.
      </p>

      {/* Sources & Provenance */}
      <section className="space-y-4 pt-4">
        <h2 className="text-lg font-heading font-bold text-navy-900">
          Individual Provenance & Source Documents
        </h2>
        <div className="grid gap-6">
          {materials.map((m) => (
            <GlassCard key={m.id}>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                <h3 className="font-heading font-bold text-navy-900 text-base">{m.name}</h3>
                <Link to={`/materials/${m.id}`} className="text-xs font-semibold text-teal-600 hover:underline">
                  Open Detail View →
                </Link>
              </div>
              <ProvenanceList material={m} />
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  );
}
