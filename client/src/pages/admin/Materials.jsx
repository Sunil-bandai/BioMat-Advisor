import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api, { getErrorMessage } from '../../lib/api.js';
import {
  PageHeader,
  GlassCard,
  DataTable,
  Badge,
  Button,
  Pagination,
  EmptyState,
  ErrorState,
  ConfirmDialog,
} from '../../components/ui/index.js';
import { Plus, Search, Filter, Edit2, Trash2 } from 'lucide-react';

const CATEGORIES = ['metal alloy', 'polymer', 'ceramic', 'composite'];
const LIMIT = 10;

export default function Materials() {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState({ q: '', category: '' });
  const [filters, setFilters] = useState({ q: '', category: '' });
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-materials', filters, page],
    queryFn: async () => {
      const params = { page, limit: LIMIT };
      if (filters.q.trim()) params.q = filters.q.trim();
      if (filters.category) params.category = filters.category;
      return (await api.get('/materials', { params })).data.data;
    },
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (id) => api.delete(`/materials/${id}`),
    onSuccess: () => {
      setDeleteTarget(null);
      setMessage('Material deleted successfully.');
      queryClient.invalidateQueries({ queryKey: ['admin-materials'] });
    },
    onError: (err) => {
      setDeleteTarget(null);
      setMessage(getErrorMessage(err));
    },
  });

  const applyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters(draft);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setMessage('');
      remove.mutate(deleteTarget.id);
    }
  };

  const materials = data?.materials ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Curated Biomaterials"
        subtitle="Manage clinical materials database, citations, and provenance records."
        actions={
          <Link to="/admin/materials/new" className="btn-primary !text-xs font-semibold">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Cited Material</span>
          </Link>
        }
      />

      {/* Filter Bar */}
      <GlassCard className="!p-4">
        <form onSubmit={applyFilters} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              value={draft.q}
              onChange={(e) => setDraft({ ...draft, q: e.target.value })}
              maxLength={80}
              placeholder="Search by name..."
              className="input-field !mt-0 pl-9 !py-2 text-xs"
            />
          </div>

          <div className="w-full sm:w-48">
            <select
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              className="input-field !mt-0 !py-2 text-xs"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <Button type="submit" variant="secondary" icon={Filter} className="!py-2 !px-4 !text-xs shrink-0">
            Apply
          </Button>
        </form>
      </GlassCard>

      {message && (
        <p className="rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs text-teal-800 font-medium">
          {message}
        </p>
      )}
      {isError && <ErrorState message={getErrorMessage(error)} />}

      <DataTable>
        <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
          <tr>
            <th className="p-3.5">Material Name</th>
            <th className="p-3.5">Category</th>
            <th className="p-3.5">Strength (MPa)</th>
            <th className="p-3.5">Modulus (GPa)</th>
            <th className="p-3.5 text-center">Sources</th>
            <th className="p-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {isLoading && (
            <tr>
              <td colSpan={6} className="p-8 text-center text-slate-400">
                Loading materials...
              </td>
            </tr>
          )}

          {!isLoading && materials.length === 0 && (
            <tr>
              <td colSpan={6} className="p-8">
                <EmptyState
                  title="No materials found"
                  description="Use the button above to create a new cited biomaterial record."
                />
              </td>
            </tr>
          )}

          {materials.map((m) => (
            <tr key={m.id} className="hover:bg-slate-50/60 transition-colors">
              <td className="p-3.5">
                <div className="flex items-center gap-2">
                  <span className="font-heading font-bold text-navy-900">{m.name}</span>
                  {m.isDemo && <Badge variant="demo">DEMO</Badge>}
                </div>
              </td>
              <td className="p-3.5">
                <Badge variant="info">{m.category}</Badge>
              </td>
              <td className="p-3.5 font-medium text-slate-800">
                {m.properties.yieldStrengthMPa}{' '}
                <span className="text-[11px] text-slate-400">({m.strengthBasis})</span>
              </td>
              <td className="p-3.5 font-medium text-slate-800">{m.properties.elasticModulusGPa}</td>
              <td className="p-3.5 text-center">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                  {m.sources.length}
                </span>
              </td>
              <td className="p-3.5 text-right">
                {m.isDemo ? (
                  <span className="text-[11px] text-slate-400 italic">Seed Managed</span>
                ) : (
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      to={`/admin/materials/${m.id}/edit`}
                      className="btn-secondary !py-1 !px-2.5 !text-xs font-semibold"
                    >
                      <Edit2 className="h-3 w-3 text-teal-600" />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(m)}
                      disabled={remove.isPending}
                      className="rounded-lg p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      aria-label={`Delete ${m.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </DataTable>

      <Pagination
        page={page}
        totalPages={totalPages}
        onPage={setPage}
        totalItems={data?.total}
        label="materials"
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Material Record"
        message={`Delete "${deleteTarget?.name}"? This action cannot be undone and will fail if commercial products reference it.`}
        confirmLabel="Delete Material"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={remove.isPending}
      />
    </div>
  );
}
