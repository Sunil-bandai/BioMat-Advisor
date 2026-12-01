import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api, { getErrorMessage } from '../lib/api.js';
import SelectionResult from '../components/SelectionResult.jsx';
import {
  PageHeader,
  GlassCard,
  AlertBox,
  ErrorState,
  Skeleton,
} from '../components/ui/index.js';
import { ArrowLeft, History, Sliders } from 'lucide-react';

export default function SelectionView() {
  const { id } = useParams();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['selection', id],
    queryFn: async () => (await api.get(`/selections/${id}`)).data.data.selection,
  });

  if (isLoading) return <Skeleton rows={8} />;
  if (isError) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        action={
          <Link to="/selections" className="btn-secondary !text-xs">
            Back to Saved Selections
          </Link>
        }
      />
    );
  }

  const { requirements: r } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
        <Link to="/selections" className="hover:text-teal-600 transition-colors inline-flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" />
          <span>Saved Selections</span>
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">Evaluation #{id.slice(-6)}</span>
      </div>

      <PageHeader
        title="Saved Evaluation Snapshot"
        subtitle={`Recorded on ${new Date(data.createdAt).toLocaleString()}`}
        actions={
          <Link to="/selections" className="btn-secondary !py-2 !px-3.5 !text-xs">
            Back to History
          </Link>
        }
      />

      {/* Snapshot requirements strip */}
      <GlassCard className="!p-4 bg-slate-50/70">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
          <div className="flex items-center gap-1.5">
            <Sliders className="h-4 w-4 text-teal-600" />
            <span className="font-semibold text-navy-900 capitalize">Scope: {r.application}</span>
          </div>
          {r.strengthBasisFilter && (
            <div className="rounded-md bg-white border border-slate-200 px-2.5 py-1">
              Strength Basis: <span className="font-semibold text-navy-900">{r.strengthBasisFilter}</span>
            </div>
          )}
          {r.constraints?.minYieldStrengthMPa != null && (
            <div className="rounded-md bg-white border border-slate-200 px-2.5 py-1">
              Min Strength: <span className="font-semibold text-navy-900">{r.constraints.minYieldStrengthMPa} MPa</span>
            </div>
          )}
        </div>
      </GlassCard>

      <p className="text-[11px] text-slate-400">
        Snapshot policy: This evaluation reflects the exact material scores and citations available at the time of calculation.
        Subsequent edits or new additions in the database do not retroactively modify this snapshot.
      </p>

      <SelectionResult selection={data} />
    </div>
  );
}
