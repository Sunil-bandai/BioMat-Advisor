import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import api, { getErrorMessage } from '../lib/api.js';
import {
  PageHeader,
  GlassCard,
  DataTable,
  Badge,
  Button,
  Pagination,
  EmptyState,
  ErrorState,
} from '../components/ui/index.js';
import { Search, Filter, GitCompare, X, Eye } from 'lucide-react';

const CATEGORIES = ['metal alloy', 'polymer', 'ceramic', 'composite'];
const LIMIT = 10;
const MAX_PICKED = 4;

export default function Browse() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState({ q: '', category: '' });
  const [filters, setFilters] = useState({ q: '', category: '' });
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState([]); // [{ id, name }], kept while you change pages

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['browse-materials', filters, page],
    queryFn: async () => {
      const params = { page, limit: LIMIT };
      if (filters.q.trim()) params.q = filters.q.trim();
      if (filters.category) params.category = filters.category;
      return (await api.get('/materials', { params })).data.data;
    },
    placeholderData: keepPreviousData,
  });

  const applyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters(draft);
  };

  const isPicked = (id) => picked.some((p) => p.id === id);
  const toggle = (m) =>
    setPicked((list) => {
      if (list.some((p) => p.id === m.id)) return list.filter((p) => p.id !== m.id);
      if (list.length >= MAX_PICKED) return list;
      return [...list, { id: m.id, name: m.name }];
    });

  const goCompare = () => navigate(`/compare?ids=${picked.map((p) => p.id).join(',')}`);

  const materials = data?.materials ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Biomaterials Catalog"
        subtitle="Explore verified orthopedic and dental biomaterials with fully cited physical properties."
        actions={
          picked.length >= 2 && (
            <Button
              variant="primary"
              onClick={goCompare}
              icon={GitCompare}
              className="!text-xs"
            >
              Compare Selected ({picked.length})
            </Button>
          )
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
              placeholder="Search by material name (e.g. Titanium, ASTM F136)..."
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
            Filter
          </Button>
        </form>
      </GlassCard>

      {/* Compare selection bar */}
      {picked.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5 shadow-sm animate-fade-in">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-teal-900">
              Selected for Compare ({picked.length}/{MAX_PICKED}):
            </span>
            {picked.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-navy-900 shadow-xs border border-teal-200"
              >
                <span>{p.name}</span>
                <button
                  type="button"
                  onClick={() => setPicked(picked.filter((x) => x.id !== p.id))}
                  className="rounded text-slate-400 hover:text-rose-600 focus:outline-none"
                  aria-label={`Remove ${p.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {picked.length < 2 && (
              <span className="text-xs text-teal-700/80 italic">Select at least 2 materials</span>
            )}
          </div>

          <Button
            onClick={goCompare}
            disabled={picked.length < 2}
            variant="primary"
            icon={GitCompare}
            className="!py-1.5 !px-3.5 !text-xs"
          >
            Compare Now
          </Button>
        </div>
      )}

      {isError && <ErrorState message={getErrorMessage(error)} />}

      {/* Materials Table */}
      <DataTable>
        <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
          <tr>
            <th className="p-3.5 w-12 text-center">Pick</th>
            <th className="p-3.5">Material Name</th>
            <th className="p-3.5">Category</th>
            <th className="p-3.5">Applications</th>
            <th className="p-3.5">Strength (MPa)</th>
            <th className="p-3.5">Modulus (GPa)</th>
            <th className="p-3.5 text-right">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {isLoading && (
            <tr>
              <td colSpan={7} className="p-8 text-center text-xs text-slate-400">
                Loading materials catalog...
              </td>
            </tr>
          )}

          {!isLoading && materials.length === 0 && (
            <tr>
              <td colSpan={7} className="p-8">
                <EmptyState
                  title="No biomaterials match your search"
                  description="Try adjusting your query or resetting category filters."
                />
              </td>
            </tr>
          )}

          {materials.map((m) => {
            const pickedState = isPicked(m.id);
            return (
              <tr
                key={m.id}
                className={`hover:bg-slate-50/80 transition-colors ${pickedState ? 'bg-teal-50/30' : ''}`}
              >
                <td className="p-3.5 text-center">
                  <input
                    type="checkbox"
                    aria-label={`Pick ${m.name} for comparison`}
                    checked={pickedState}
                    disabled={!pickedState && picked.length >= MAX_PICKED}
                    onChange={() => toggle(m)}
                    className="h-4 w-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                  />
                </td>
                <td className="p-3.5">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/materials/${m.id}`}
                      className="font-heading font-semibold text-navy-900 hover:text-teal-600 transition-colors"
                    >
                      {m.name}
                    </Link>
                    {m.isDemo && <Badge variant="demo">DEMO</Badge>}
                  </div>
                </td>
                <td className="p-3.5">
                  <Badge variant="info">{m.category}</Badge>
                </td>
                <td className="p-3.5">
                  <div className="flex flex-wrap gap-1">
                    {m.applications.map((app) => (
                      <span
                        key={app}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 capitalize"
                      >
                        {app}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-3.5 font-medium text-slate-800">
                  {m.properties.yieldStrengthMPa}{' '}
                  <span className="text-[11px] text-slate-400 font-normal">
                    ({m.strengthBasis})
                  </span>
                </td>
                <td className="p-3.5 font-medium text-slate-800">
                  {m.properties.elasticModulusGPa}
                </td>
                <td className="p-3.5 text-right">
                  <Link
                    to={`/materials/${m.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-800"
                  >
                    <span>Inspect</span>
                    <Eye className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </DataTable>

      <Pagination
        page={page}
        totalPages={totalPages}
        onPage={setPage}
        totalItems={data?.total}
        label="materials"
      />
    </div>
  );
}
