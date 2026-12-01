import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api, { getErrorMessage } from '../../lib/api.js';
import {
  PageHeader,
  GlassCard,
  DataTable,
  Badge,
  Pagination,
  EmptyState,
  ErrorState,
  ConfirmDialog,
} from '../../components/ui/index.js';
import { CheckCircle2, XCircle, ShieldAlert } from 'lucide-react';

const LIMIT = 15;

export default function Suppliers() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null); // { supplier, nextVerified }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-suppliers', filter, page],
    queryFn: async () => {
      const params = { page, limit: LIMIT };
      if (filter) params.verified = filter;
      return (await api.get('/admin/suppliers', { params })).data.data;
    },
    placeholderData: keepPreviousData,
  });

  const setVerified = useMutation({
    mutationFn: ({ id, verified }) => api.patch(`/admin/suppliers/${id}/verification`, { verified }),
    onSuccess: () => {
      setToggleTarget(null);
      setMessage('');
      queryClient.invalidateQueries({ queryKey: ['admin-suppliers'] });
      queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
    onError: (err) => {
      setToggleTarget(null);
      setMessage(getErrorMessage(err));
    },
  });

  const suppliers = data?.suppliers ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));

  const handleToggle = (s) => {
    setToggleTarget({ supplier: s, nextVerified: !s.verified });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Supplier Verification"
        subtitle="Validate commercial entities before product offers are displayed to surgeons and engineers."
        actions={
          <div className="w-56">
            <select
              value={filter}
              onChange={(e) => {
                setPage(1);
                setFilter(e.target.value);
              }}
              className="input-field !mt-0 !py-2 text-xs"
            >
              <option value="">All Verification States</option>
              <option value="false">Waiting for Verification</option>
              <option value="true">Verified Suppliers Only</option>
            </select>
          </div>
        }
      />

      {message && (
        <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
          {message}
        </p>
      )}
      {isError && <ErrorState message={getErrorMessage(error)} />}

      <DataTable>
        <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
          <tr>
            <th className="p-3.5">Company Entity</th>
            <th className="p-3.5">Registered Account</th>
            <th className="p-3.5">Account Status</th>
            <th className="p-3.5">Verification</th>
            <th className="p-3.5 text-right">Verification Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {isLoading && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-400">
                Loading suppliers...
              </td>
            </tr>
          )}

          {!isLoading && suppliers.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8">
                <EmptyState title="No suppliers match filter criteria" />
              </td>
            </tr>
          )}

          {suppliers.map((s) => (
            <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
              <td className="p-3.5 font-bold text-navy-900">{s.company}</td>
              <td className="p-3.5 text-slate-600">
                {s.owner ? (
                  <span>
                    {s.owner.name}{' '}
                    <span className="font-mono text-slate-400 text-[11px]">({s.owner.email})</span>
                  </span>
                ) : (
                  <span className="italic text-slate-400">(Account removed)</span>
                )}
              </td>
              <td className="p-3.5">
                <Badge variant={s.owner?.status === 'active' ? 'success' : 'default'}>
                  {s.owner?.status ?? '-'}
                </Badge>
              </td>
              <td className="p-3.5">
                <Badge variant={s.verified ? 'success' : 'warning'}>
                  {s.verified ? 'Verified Vendor' : 'Pending Review'}
                </Badge>
              </td>
              <td className="p-3.5 text-right">
                <button
                  type="button"
                  onClick={() => handleToggle(s)}
                  disabled={setVerified.isPending}
                  className={`inline-flex items-center gap-1 text-xs font-semibold underline ${
                    s.verified ? 'text-amber-700 hover:text-amber-900' : 'text-teal-600 hover:text-teal-800'
                  }`}
                >
                  {s.verified ? (
                    <>
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Revoke Verification</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Verify Company</span>
                    </>
                  )}
                </button>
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
        label="suppliers"
      />

      <ConfirmDialog
        isOpen={Boolean(toggleTarget)}
        title={toggleTarget?.nextVerified ? 'Verify Supplier Company' : 'Revoke Supplier Verification'}
        message={
          toggleTarget?.nextVerified
            ? `Verify "${toggleTarget?.supplier?.company}"? Ensure company registration and compliance have been inspected (see docs/supplier-verification.md).`
            : `Remove verification from "${toggleTarget?.supplier?.company}"? Their commercial product listings will be immediately hidden from engineers.`
        }
        confirmLabel={toggleTarget?.nextVerified ? 'Verify Supplier' : 'Revoke Verification'}
        variant={toggleTarget?.nextVerified ? 'primary' : 'danger'}
        onConfirm={() => setVerified.mutate({ id: toggleTarget.supplier.id, verified: toggleTarget.nextVerified })}
        onCancel={() => setToggleTarget(null)}
        loading={setVerified.isPending}
      />
    </div>
  );
}
