import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api, { getErrorMessage } from '../../lib/api.js';
import { formatINR } from '../../lib/money.js';
import {
  PageHeader,
  GlassCard,
  DataTable,
  Badge,
  Button,
  FormField,
  AlertBox,
  EmptyState,
  ConfirmDialog,
  Skeleton,
} from '../../components/ui/index.js';
import { Plus, Edit2, Trash2, Boxes, ShieldAlert, ArrowRight } from 'lucide-react';

const emptyForm = { materialId: '', grade: '', price: '', unit: 'per kg', stock: '0' };

export default function Products() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null); // the product being edited, or null
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const profile = useQuery({
    queryKey: ['my-supplier'],
    queryFn: async () => (await api.get('/suppliers/me')).data.data.supplier,
  });
  const verified = profile.data?.verified === true;

  const mine = useQuery({
    queryKey: ['my-products'],
    queryFn: async () => (await api.get('/products/mine')).data.data.products,
  });

  const materials = useQuery({
    queryKey: ['material-options'],
    queryFn: async () => (await api.get('/materials', { params: { limit: 100 } })).data.data.materials,
    enabled: verified,
  });

  const save = useMutation({
    mutationFn: ({ id, body }) => (id ? api.put(`/products/${id}`, body) : api.post('/products', body)),
    onSuccess: () => {
      setError('');
      setMessage(editing ? 'Listing updated successfully.' : 'New product listing created.');
      setEditing(null);
      setForm(emptyForm);
      queryClient.invalidateQueries({ queryKey: ['my-products'] });
      queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
    onError: (err) => {
      setMessage('');
      setError(getErrorMessage(err));
    },
  });

  const remove = useMutation({
    mutationFn: (id) => api.delete(`/products/${id}`),
    onSuccess: () => {
      setDeleteTarget(null);
      setError('');
      setMessage('Product listing removed.');
      queryClient.invalidateQueries({ queryKey: ['my-products'] });
      queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
    onError: (err) => {
      setDeleteTarget(null);
      setError(getErrorMessage(err));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const body = { grade: form.grade, price: Number(form.price), unit: form.unit, stock: Number(form.stock) };
    if (editing) save.mutate({ id: editing.id, body });
    else save.mutate({ body: { ...body, materialId: form.materialId } });
  };

  const startEdit = (p) => {
    setEditing(p);
    setMessage('');
    setError('');
    setForm({ materialId: p.materialId, grade: p.grade, price: String(p.price), unit: p.unit, stock: String(p.stock) });
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm(emptyForm);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      remove.mutate(deleteTarget.id);
    }
  };

  if (profile.isLoading) return <Skeleton rows={6} />;

  const products = mine.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commercial Product Listings"
        subtitle="Offer verified implant-grade stock to engineers and clinical researchers."
      />

      {!profile.data && (
        <AlertBox variant="warning" title="Company Profile Required">
          Please register your{' '}
          <Link to="/supplier/profile" className="underline font-bold">
            Company Profile
          </Link>{' '}
          before listing materials for sale.
        </AlertBox>
      )}

      {profile.data && !verified && (
        <AlertBox variant="warning" title="Verification Pending Review">
          Your company profile is waiting for administrator verification. Product listings cannot be created or updated
          until verified, and any existing listings are temporarily hidden from search.
        </AlertBox>
      )}

      {/* Listing Form for Verified Suppliers */}
      {verified && (
        <GlassCard>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
            <Boxes className="h-4 w-4 text-teal-600" />
            <h2 className="text-sm font-heading font-bold text-navy-900">
              {editing ? `Edit Listing: ${editing.materialName}` : 'Add New Commercial Material Offer'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Target Biomaterial" required>
              <select
                value={form.materialId}
                onChange={(e) => setForm({ ...form, materialId: e.target.value })}
                required
                disabled={Boolean(editing)}
                className="input-field !mt-0 text-xs"
              >
                <option value="">Select a material from the database...</option>
                {(materials.data ?? [])
                  .filter((m) => !m.isDemo)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.category})
                    </option>
                  ))}
              </select>
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Grade / Standard Specification" required hint="e.g. ASTM F136 Wrought Annealed Bar">
                <input
                  value={form.grade}
                  onChange={(e) => setForm({ ...form, grade: e.target.value })}
                  required
                  maxLength={60}
                  placeholder="e.g. Medical Grade 23 ELI"
                  className="input-field !mt-0 text-xs"
                />
              </FormField>

              <FormField label="Unit Price in INR (₹)" required hint="Numeric value in Indian Rupees">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                  placeholder="e.g. 14500.00"
                  className="input-field !mt-0 text-xs"
                />
              </FormField>

              <FormField label="Pricing Unit" required hint="e.g. per kg, per rod, per ingot">
                <input
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  required
                  maxLength={30}
                  placeholder="per kg"
                  className="input-field !mt-0 text-xs"
                />
              </FormField>

              <FormField label="Available Stock (Whole Units)" required hint="Quantity currently available in inventory">
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  required
                  placeholder="e.g. 150"
                  className="input-field !mt-0 text-xs"
                />
              </FormField>
            </div>

            {error && <AlertBox variant="danger">{error}</AlertBox>}

            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                loading={save.isPending}
                className="!py-2 !px-5 text-xs font-bold"
              >
                {save.isPending ? 'Saving Listing...' : editing ? 'Save Changes' : 'Publish Listing'}
              </Button>
              {editing && (
                <Button type="button" variant="secondary" onClick={cancelEdit} className="!py-2 !px-4 text-xs">
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </GlassCard>
      )}

      {message && (
        <p className="rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs text-teal-800 font-medium">
          {message}
        </p>
      )}

      {/* Products Table */}
      <DataTable>
        <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
          <tr>
            <th className="p-3.5">Material</th>
            <th className="p-3.5">Grade Specification</th>
            <th className="p-3.5">Price (INR)</th>
            <th className="p-3.5">Unit</th>
            <th className="p-3.5">Stock</th>
            <th className="p-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {mine.isLoading && (
            <tr>
              <td colSpan={6} className="p-8 text-center text-slate-400">
                Loading your product inventory...
              </td>
            </tr>
          )}

          {!mine.isLoading && products.length === 0 && (
            <tr>
              <td colSpan={6} className="p-8">
                <EmptyState
                  title="No material listings published yet"
                  description="Use the form above to add your available implant-grade material stock."
                />
              </td>
            </tr>
          )}

          {products.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
              <td className="p-3.5 font-bold text-navy-900">{p.materialName}</td>
              <td className="p-3.5 font-semibold text-slate-700">{p.grade}</td>
              <td className="p-3.5 font-mono font-bold text-teal-700 text-sm">{formatINR(p.price)}</td>
              <td className="p-3.5 text-slate-600">{p.unit}</td>
              <td className="p-3.5">
                <Badge variant={p.stock > 0 ? 'success' : 'warning'}>
                  {p.stock} units
                </Badge>
              </td>
              <td className="p-3.5 text-right">
                <div className="flex items-center justify-end gap-2">
                  {verified && (
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="btn-secondary !py-1 !px-2.5 !text-xs font-semibold"
                    >
                      <Edit2 className="h-3 w-3 text-teal-600" />
                      <span>Edit</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    disabled={remove.isPending}
                    className="rounded-lg p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    aria-label={`Remove ${p.grade}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </DataTable>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Remove Material Listing"
        message={`Are you sure you want to remove "${deleteTarget?.materialName} / ${deleteTarget?.grade}" from active offerings?`}
        confirmLabel="Remove Listing"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={remove.isPending}
      />
    </div>
  );
}
