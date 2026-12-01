import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api, { getErrorMessage } from '../lib/api.js';
import ProvenanceList from '../components/ProvenanceList.jsx';
import SupplierOffers from '../components/SupplierOffers.jsx';
import {
  PageHeader,
  GlassCard,
  Badge,
  AlertBox,
  ErrorState,
  Skeleton,
} from '../components/ui/index.js';
import { ArrowLeft, Tag, Layers, Activity } from 'lucide-react';

export default function MaterialDetail() {
  const { id } = useParams();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['material', id],
    queryFn: async () => (await api.get(`/materials/${id}`)).data.data.material,
    retry: false,
  });

  if (isLoading) return <Skeleton rows={6} />;
  if (isError) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        action={
          <Link to="/materials" className="btn-secondary !text-xs">
            Back to Catalog
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
        <Link to="/materials" className="hover:text-teal-600 transition-colors inline-flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" />
          <span>Biomaterials Catalog</span>
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">{data.name}</span>
      </div>

      <PageHeader
        title={data.name}
        badge={data.isDemo ? <Badge variant="demo">DEMO MATERIAL</Badge> : <Badge variant="info">VERIFIED SOURCE</Badge>}
        actions={
          <Link to="/materials" className="btn-secondary !py-2 !px-3.5 !text-xs">
            Back to Browse
          </Link>
        }
      />

      {data.isDemo && (
        <AlertBox variant="warning" title="Synthetic Test Data Notice">
          This record contains synthetic data used exclusively for software testing and verification.
          These values are not real and must not be used for clinical evaluation.
        </AlertBox>
      )}

      {/* Meta Specs Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-200/80 bg-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">Category</span>
            <span className="text-sm font-bold text-navy-900 capitalize">{data.category}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-200/80 bg-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600">
            <Tag className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">Applications</span>
            <span className="text-sm font-bold text-navy-900 capitalize">{data.applications.join(', ')}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-200/80 bg-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">Strength Test Type</span>
            <span className="text-sm font-bold text-navy-900 capitalize">{data.strengthBasis}</span>
          </div>
        </div>
      </div>

      {/* Provenance & Values */}
      <GlassCard>
        <ProvenanceList material={data} />
      </GlassCard>

      {/* Verified Suppliers */}
      <GlassCard>
        <h2 className="mb-4 text-base font-heading font-bold text-navy-900">
          Commercial Supplier Listings
        </h2>
        <SupplierOffers materialId={data.id} />
      </GlassCard>

      <p className="text-[11px] text-slate-400">
        Record last updated on {new Date(data.updatedAt).toLocaleDateString()}. Values entered and audited
        per the BioMat Advisor data curation protocol with dual-reviewer verification.
      </p>
    </div>
  );
}
