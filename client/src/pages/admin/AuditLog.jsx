import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import api, { getErrorMessage } from '../../lib/api.js';
import {
  PageHeader,
  GlassCard,
  DataTable,
  Badge,
  Pagination,
  EmptyState,
  ErrorState,
} from '../../components/ui/index.js';
import { ShieldAlert, Filter, Clock } from 'lucide-react';

const LIMIT = 25;
const ACTIONS = [
  'REGISTER', 'LOGIN_OK', 'LOGIN_FAILED', 'LOGIN_BLOCKED',
  'MATERIAL_CREATE', 'MATERIAL_UPDATE', 'MATERIAL_DELETE',
  'USER_BLOCK', 'USER_UNBLOCK',
  'SELECTION_CREATE', 'SELECTION_DELETE',
  'SUPPLIER_PROFILE_SAVE', 'SUPPLIER_VERIFY', 'SUPPLIER_UNVERIFY',
  'PRODUCT_CREATE', 'PRODUCT_UPDATE', 'PRODUCT_DELETE',
];

export default function AuditLog() {
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-audit', action, page],
    queryFn: async () => {
      const params = { page, limit: LIMIT };
      if (action) params.action = action;
      return (await api.get('/admin/audit', { params })).data.data;
    },
    placeholderData: keepPreviousData,
  });

  const logs = data?.logs ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security & System Audit Log"
        subtitle="Immutable tamper-evident record of security actions and data modifications. Automatically purged after 180 days."
        actions={
          <div className="w-64">
            <select
              value={action}
              onChange={(e) => {
                setPage(1);
                setAction(e.target.value);
              }}
              className="input-field !mt-0 !py-2 text-xs"
            >
              <option value="">All Action Types</option>
              {ACTIONS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        }
      />

      <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs text-slate-500 flex items-center gap-3">
        <Clock className="h-4 w-4 text-slate-400 shrink-0" />
        <p>
          Read-only audit stream. Target identifiers and client IPs are recorded for traceability. Do not share raw audit data externally.
        </p>
      </div>

      {isError && <ErrorState message={getErrorMessage(error)} />}

      <DataTable>
        <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
          <tr>
            <th className="p-3.5">Timestamp</th>
            <th className="p-3.5">Action Code</th>
            <th className="p-3.5">Initiating User</th>
            <th className="p-3.5">Target Identifier</th>
            <th className="p-3.5 font-mono text-right">IP Address</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {isLoading && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-400">
                Loading audit trail...
              </td>
            </tr>
          )}

          {!isLoading && logs.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8">
                <EmptyState title="No matching audit records" />
              </td>
            </tr>
          )}

          {logs.map((l) => (
            <tr key={l.id} className="hover:bg-slate-50/60 transition-colors">
              <td className="p-3.5 text-slate-500 whitespace-nowrap">
                {new Date(l.createdAt).toLocaleString()}
              </td>
              <td className="p-3.5">
                <Badge
                  variant={
                    l.action.includes('DELETE') || l.action.includes('BLOCK') || l.action.includes('FAILED')
                      ? 'danger'
                      : l.action.includes('VERIFY') || l.action.includes('OK')
                      ? 'success'
                      : 'info'
                  }
                  className="font-mono !text-[11px]"
                >
                  {l.action}
                </Badge>
              </td>
              <td className="p-3.5 text-slate-700">
                {l.user ? (
                  <span>
                    <span className="font-semibold text-navy-900">{l.user.name}</span>{' '}
                    <span className="font-mono text-slate-400 text-[11px]">({l.user.email})</span>
                  </span>
                ) : (
                  <span className="text-slate-400 italic">System / Anonymous</span>
                )}
              </td>
              <td className="p-3.5 font-mono text-[11px] text-slate-600">
                {l.target ?? '-'}
              </td>
              <td className="p-3.5 text-right font-mono text-[11px] text-slate-400">
                {l.ip ?? '-'}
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
        label="audit records"
      />
    </div>
  );
}
