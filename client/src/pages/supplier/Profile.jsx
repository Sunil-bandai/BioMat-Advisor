import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api, { getErrorMessage } from '../../lib/api.js';
import {
  PageHeader,
  GlassCard,
  Button,
  FormField,
  Badge,
  AlertBox,
  Skeleton,
} from '../../components/ui/index.js';
import { Building2, ShieldCheck, AlertCircle } from 'lucide-react';

export default function Profile() {
  const queryClient = useQueryClient();
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { data: supplier, isLoading, isError, error: loadError } = useQuery({
    queryKey: ['my-supplier'],
    queryFn: async () => (await api.get('/suppliers/me')).data.data.supplier,
  });

  useEffect(() => {
    if (supplier) setCompany(supplier.company);
  }, [supplier]);

  const save = useMutation({
    mutationFn: () => api.put('/suppliers/me', { company }),
    onSuccess: (res) => {
      setError('');
      setMessage(
        res.data.data.verificationReset
          ? 'Profile saved. Note: Because the company name was updated, administrator re-verification is required before listings are visible.'
          : 'Profile saved successfully.',
      );
      queryClient.invalidateQueries({ queryKey: ['my-supplier'] });
    },
    onError: (err) => {
      setMessage('');
      setError(getErrorMessage(err));
    },
  });

  if (isLoading) return <Skeleton rows={4} />;
  if (isError) return <AlertBox variant="danger">{getErrorMessage(loadError)}</AlertBox>;

  const statusText = !supplier ? 'No profile registered' : supplier.verified ? 'Verified Commercial Vendor' : 'Pending Admin Verification';
  const statusVariant = supplier?.verified ? 'success' : supplier ? 'warning' : 'default';

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        title="Supplier Business Profile"
        subtitle="Manage legal business identity and review platform verification status."
        badge={<Badge variant={statusVariant}>{statusText}</Badge>}
      />

      <div className="rounded-xl border border-slate-200/80 bg-white p-4 text-xs text-slate-600 space-y-1">
        <p className="font-semibold text-navy-900">Platform Listing Policy:</p>
        <p>
          Product offerings and prices are visible to surgeons and engineers only when your company is verified by a platform administrator.
          Changing your company name automatically resets verification.
        </p>
      </div>

      <GlassCard>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setMessage('');
            setError('');
            save.mutate();
          }}
          className="space-y-4"
        >
          <FormField
            label="Registered Company Name"
            required
            hint="Legal entity name matching corporate registration and material test reports."
          >
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Building2 className="h-4 w-4" />
              </div>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
                minLength={2}
                maxLength={120}
                placeholder="e.g. Apex BioImplants & Alloys Pvt Ltd"
                className="input-field !mt-0 pl-10"
              />
            </div>
          </FormField>

          {message && (
            <AlertBox variant="info">{message}</AlertBox>
          )}
          {error && (
            <AlertBox variant="danger">{error}</AlertBox>
          )}

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              loading={save.isPending}
              className="!py-2.5 !px-5 text-xs font-bold"
            >
              {save.isPending ? 'Saving Profile...' : supplier ? 'Save Changes' : 'Create Company Profile'}
            </Button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
