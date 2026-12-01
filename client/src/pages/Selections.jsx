import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  ConfirmDialog,
} from '../components/ui/index.js';
import { Plus, Eye, Trash2 } from 'lucide-react';

const LIMIT = 10;

export default function Selections() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['selections', page],
    queryFn: async () => (await api.get('/selections', { params: { page, limit: LIMIT } })).data.data,
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (id) => api.delete(`/selections/${id}`),
    onSuccess: () => {
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['selections'] });
    },
    onError: (err) => {
      setDeleteTarget(null);
      setMessage(getErrorMessage(err));
    },
  });

  const confirmDelete = () => {
    if (deleteTarget) {
      setMessage('');
      remove.mutate(deleteTarget.id);
    }
  };

  const rows = data?.selections ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saved Selection Snapshots"
        subtitle="Review past multi-criteria evaluations and sensitivity results."
        actions={
          <Link to="/select" className="btn-primary !text-xs font-semibold">
            <Plus className="h-3.5 w-3.5" />
            <span>New Evaluation</span>
          </Link>
        }
      />

      {message && <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 font-medium">{message}</p>}
      {isError && <ErrorState message={getErrorMessage(error)} />}

      <DataTable>
        <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
          <tr>
            <th className="p-3.5">Timestamp</th>
            <th className="p-3.5">Scope</th>
            <th className="p-3.5">Top-Ranked Recommendation</th>
            <th className="p-3.5 text-center">Candidates Ranked</th>
            <th className="p-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {isLoading && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-400">
                Loading selection history...
              </td>
            </tr>
          )}

          {!isLoading && rows.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8">
                <EmptyState
                  title="No evaluations saved yet"
                  description="Use the selection wizard to configure weights and compute TOPSIS rankings."
                  action={
                    <Link to="/select" className="btn-primary !text-xs">
                      Run First Selection
                    </Link>
                  }
                />
              </td>
            </tr>
          )}

          {rows.map((s) => (
            <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
              <td className="p-3.5 text-slate-500 whitespace-nowrap">
                {new Date(s.createdAt).toLocaleString()}
              </td>
              <td className="p-3.5 font-medium text-navy-900 capitalize">
                {s.application}
              </td>
              <td className="p-3.5 font-semibold text-navy-900">
                <div className="flex items-center gap-2">
                  <span>{s.topChoice ?? '(none qualified)'}</span>
                  {s.usedDemoData && <Badge variant="demo">DEMO</Badge>}
                </div>
              </td>
              <td className="p-3.5 text-center">
                <Badge variant="info">{s.ranked} materials</Badge>
              </td>
              <td className="p-3.5 text-right">
                <div className="flex items-center justify-end gap-2">
                  <Link
                    to={`/selections/${s.id}`}
                    className="btn-secondary !py-1 !px-2.5 !text-xs font-semibold"
                  >
                    <Eye className="h-3 w-3 text-teal-600" />
                    <span>View</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(s)}
                    disabled={remove.isPending}
                    className="rounded-lg p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    aria-label="Delete selection"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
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
        label="evaluations"
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Saved Evaluation"
        message="Are you sure you want to delete this evaluation snapshot? This cannot be undone."
        confirmLabel="Delete Snapshot"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={remove.isPending}
      />
    </div>
  );
}
