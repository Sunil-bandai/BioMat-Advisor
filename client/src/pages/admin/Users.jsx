import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api, { getErrorMessage } from '../../lib/api.js';
import { useAuthStore } from '../../store/authStore.js';
import {
  PageHeader,
  DataTable,
  Badge,
  Pagination,
  EmptyState,
  ErrorState,
  ConfirmDialog,
} from '../../components/ui/index.js';
import { Shield, UserX, UserCheck } from 'lucide-react';

const LIMIT = 15;

export default function Users() {
  const queryClient = useQueryClient();
  const me = useAuthStore((s) => s.user);
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [actionTarget, setActionTarget] = useState(null); // { user, nextStatus }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: async () => (await api.get('/admin/users', { params: { page, limit: LIMIT } })).data.data,
    placeholderData: keepPreviousData,
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/admin/users/${id}/status`, { status }),
    onSuccess: () => {
      setActionTarget(null);
      setMessage('');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => {
      setActionTarget(null);
      setMessage(getErrorMessage(err));
    },
  });

  const users = data?.users ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / LIMIT));

  const roleVariants = { admin: 'admin', engineer: 'engineer', supplier: 'supplier' };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Accounts"
        subtitle="Manage access permissions, user roles, and account active/blocked status."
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
            <th className="p-3.5">User</th>
            <th className="p-3.5">Email Address</th>
            <th className="p-3.5">Role</th>
            <th className="p-3.5">Status</th>
            <th className="p-3.5 text-right">Access Control</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {isLoading && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-400">
                Loading user directory...
              </td>
            </tr>
          )}

          {!isLoading && users.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8">
                <EmptyState title="No users found" />
              </td>
            </tr>
          )}

          {users.map((u) => {
            const locked = u.role === 'admin' || u.id === me?.id;
            const next = u.status === 'active' ? 'blocked' : 'active';
            return (
              <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="p-3.5 font-bold text-navy-900">{u.name}</td>
                <td className="p-3.5 text-slate-600 font-mono text-[11px]">{u.email}</td>
                <td className="p-3.5">
                  <Badge variant={roleVariants[u.role] || 'default'} className="capitalize">
                    {u.role}
                  </Badge>
                </td>
                <td className="p-3.5">
                  <Badge variant={u.status === 'active' ? 'success' : 'danger'}>
                    {u.status}
                  </Badge>
                </td>
                <td className="p-3.5 text-right">
                  {locked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 italic">
                      <Shield className="h-3 w-3" /> Protected
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActionTarget({ user: u, nextStatus: next })}
                      disabled={setStatus.isPending}
                      className={`inline-flex items-center gap-1 text-xs font-semibold underline ${
                        next === 'blocked' ? 'text-rose-600 hover:text-rose-800' : 'text-teal-600 hover:text-teal-800'
                      }`}
                    >
                      {next === 'blocked' ? (
                        <>
                          <UserX className="h-3.5 w-3.5" />
                          <span>Block Account</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Unblock Account</span>
                        </>
                      )}
                    </button>
                  )}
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
        label="users"
      />

      <ConfirmDialog
        isOpen={Boolean(actionTarget)}
        title={actionTarget?.nextStatus === 'blocked' ? 'Block User Account' : 'Unblock User Account'}
        message={`Are you sure you want to ${actionTarget?.nextStatus === 'blocked' ? 'block' : 'unblock'} ${actionTarget?.user?.name} (${actionTarget?.user?.email})? Blocked users lose active session access immediately.`}
        confirmLabel={actionTarget?.nextStatus === 'blocked' ? 'Block Account' : 'Unblock Account'}
        variant={actionTarget?.nextStatus === 'blocked' ? 'danger' : 'primary'}
        onConfirm={() => setStatus.mutate({ id: actionTarget.user.id, status: actionTarget.nextStatus })}
        onCancel={() => setActionTarget(null)}
        loading={setStatus.isPending}
      />
    </div>
  );
}
