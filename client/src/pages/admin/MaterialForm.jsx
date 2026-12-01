import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api, { getErrorMessage } from '../../lib/api.js';
import {
  PageHeader,
  GlassCard,
  Button,
  FormField,
  AlertBox,
  Skeleton,
} from '../../components/ui/index.js';
import { ArrowLeft, Plus, Trash2, BookOpen, Layers, Sliders } from 'lucide-react';

const CATEGORIES = ['metal alloy', 'polymer', 'ceramic', 'composite'];
const APPLICATIONS = ['orthopedic', 'dental'];
const STRENGTH_BASES = ['yield', 'flexural', 'compressive', 'ultimate-tensile'];
const PROPERTY_FIELDS = [
  { key: 'yieldStrengthMPa', label: 'Mechanical Strength (MPa)', step: 'any' },
  { key: 'elasticModulusGPa', label: 'Elastic Modulus (GPa)', step: 'any' },
  { key: 'corrosionResistance', label: 'Corrosion Resistance (Score 1–10)', step: 1 },
  { key: 'biocompatibility', label: 'Biocompatibility (Score 1–10)', step: 1 },
  { key: 'costTier', label: 'Cost Tier (1 = Cheapest, 5 = Highest)', step: 1 },
];
const KEYS = PROPERTY_FIELDS.map((f) => f.key);

const emptyForm = () => ({
  name: '',
  category: 'metal alloy',
  applications: ['orthopedic'],
  strengthBasis: 'yield',
  properties: Object.fromEntries(KEYS.map((k) => [k, ''])),
  provenance: Object.fromEntries(KEYS.map((k) => [k, { sourceIndex: '0', note: '' }])),
  sources: [{ title: '', doi: '', url: '', note: '' }],
});

const fromApi = (m) => ({
  name: m.name,
  category: m.category,
  applications: m.applications,
  strengthBasis: m.strengthBasis,
  properties: Object.fromEntries(KEYS.map((k) => [k, String(m.properties[k])])),
  provenance: Object.fromEntries(
    KEYS.map((k) => [k, { sourceIndex: String(m.provenance[k].sourceIndex), note: m.provenance[k].note || '' }]),
  ),
  sources: m.sources.map((s) => ({ title: s.title, doi: s.doi || '', url: s.url || '', note: s.note || '' })),
});

const toPayload = (f) => ({
  name: f.name,
  category: f.category,
  applications: f.applications,
  strengthBasis: f.strengthBasis,
  properties: Object.fromEntries(KEYS.map((k) => [k, f.properties[k] === '' ? undefined : Number(f.properties[k])])),
  provenance: Object.fromEntries(
    KEYS.map((k) => [k, { sourceIndex: Number(f.provenance[k].sourceIndex), note: f.provenance[k].note }]),
  ),
  sources: f.sources.map((s) => ({
    title: s.title,
    note: s.note,
    ...(s.doi.trim() ? { doi: s.doi.trim() } : {}),
    ...(s.url.trim() ? { url: s.url.trim() } : {}),
  })),
});

export default function MaterialForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [details, setDetails] = useState([]);

  const existing = useQuery({
    queryKey: ['material', id],
    queryFn: async () => (await api.get(`/materials/${id}`)).data.data.material,
    enabled: isEdit,
  });

  useEffect(() => {
    if (existing.data) setForm(fromApi(existing.data));
  }, [existing.data]);

  const save = useMutation({
    mutationFn: (payload) => (isEdit ? api.put(`/materials/${id}`, payload) : api.post('/materials', payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-materials'] });
      queryClient.invalidateQueries({ queryKey: ['material', id] });
      navigate('/admin/materials', { replace: true });
    },
    onError: (err) => {
      setError(getErrorMessage(err));
      setDetails(err.response?.data?.error?.details || []);
    },
  });

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const setProperty = (key, value) => setForm((f) => ({ ...f, properties: { ...f.properties, [key]: value } }));
  const setProv = (key, patch) =>
    setForm((f) => ({ ...f, provenance: { ...f.provenance, [key]: { ...f.provenance[key], ...patch } } }));
  const setSource = (i, patch) =>
    setForm((f) => ({ ...f, sources: f.sources.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));

  const toggleApplication = (app) =>
    setForm((f) => ({
      ...f,
      applications: f.applications.includes(app) ? f.applications.filter((a) => a !== app) : [...f.applications, app],
    }));

  const addSource = () => setForm((f) => ({ ...f, sources: [...f.sources, { title: '', doi: '', url: '', note: '' }] }));

  const removeSource = (i) =>
    setForm((f) => {
      const sources = f.sources.filter((_, j) => j !== i);
      const provenance = Object.fromEntries(
        KEYS.map((k) => {
          const idx = Number(f.provenance[k].sourceIndex);
          const next = idx === i ? 0 : idx > i ? idx - 1 : idx;
          return [k, { ...f.provenance[k], sourceIndex: String(next) }];
        }),
      );
      return { ...f, sources, provenance };
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setDetails([]);
    save.mutate(toPayload(form));
  };

  if (isEdit && existing.isLoading) return <Skeleton rows={10} />;
  if (isEdit && existing.isError) return <AlertBox variant="danger">{getErrorMessage(existing.error)}</AlertBox>;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
        <Link to="/admin/materials" className="hover:text-teal-600 transition-colors inline-flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" />
          <span>Curated Materials</span>
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">{isEdit ? 'Edit Material' : 'Add Material'}</span>
      </div>

      <PageHeader
        title={isEdit ? `Edit Material: ${form.name}` : 'Curate New Biomaterial'}
        subtitle="Every property value requires explicit literature citation and test-condition notes."
        actions={
          <Link to="/admin/materials" className="btn-secondary !py-2 !px-3.5 !text-xs">
            Back to List
          </Link>
        }
      />

      {/* 1. Basics */}
      <GlassCard>
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
          <Layers className="h-4 w-4 text-teal-600" />
          <h2 className="text-sm font-heading font-bold text-navy-900">
            1. Classification & Applications
          </h2>
        </div>

        <div className="space-y-4">
          <FormField label="Material Name (as used in cited paper/standard)" required>
            <input
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              required
              minLength={2}
              maxLength={80}
              placeholder="e.g. Ti-6Al-4V ELI (Grade 23)"
              className="input-field"
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Material Category" required>
              <select
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                className="input-field"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="capitalize">
                    {c}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Strength Basis (Measured Test Type)" required hint="Defines how strength was measured in citation">
              <select
                value={form.strengthBasis}
                onChange={(e) => setField('strengthBasis', e.target.value)}
                className="input-field"
              >
                {STRENGTH_BASES.map((b) => (
                  <option key={b} value={b} className="capitalize">
                    {b} Strength
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
              Valid Applications <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-6">
              {APPLICATIONS.map((app) => (
                <label key={app} className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.applications.includes(app)}
                    onChange={() => toggleApplication(app)}
                    className="h-4 w-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                  />
                  <span className="capitalize">{app}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 2. Sources */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-teal-600" />
            <h2 className="text-sm font-heading font-bold text-navy-900">
              2. Source References (ASTM Standards or Peer-Reviewed Articles)
            </h2>
          </div>
          <span className="text-xs text-slate-400">Must supply DOI or URL</span>
        </div>

        <div className="space-y-4">
          {form.sources.map((s, i) => (
            <div key={i} className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-navy-900">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-navy-900 text-white text-[10px]">
                    {i + 1}
                  </span>
                  <span>Reference #{i + 1}</span>
                </span>
                <button
                  type="button"
                  onClick={() => removeSource(i)}
                  disabled={form.sources.length === 1}
                  className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800 disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Reference</span>
                </button>
              </div>

              <input
                placeholder="Full paper or standard title (e.g. ASTM F136-13 Standard Specification...)"
                value={s.title}
                onChange={(e) => setSource(i, { title: e.target.value })}
                required
                maxLength={300}
                className="input-field !mt-0 text-xs"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  placeholder="DOI (e.g. 10.1016/j.actbio.2020...)"
                  value={s.doi}
                  onChange={(e) => setSource(i, { doi: e.target.value })}
                  maxLength={200}
                  className="input-field !mt-0 text-xs"
                />
                <input
                  placeholder="Official URL (https://...)"
                  value={s.url}
                  onChange={(e) => setSource(i, { url: e.target.value })}
                  maxLength={500}
                  className="input-field !mt-0 text-xs"
                />
              </div>

              <input
                placeholder="Citation notes (authors, journal, publication year, volume)"
                value={s.note}
                onChange={(e) => setSource(i, { note: e.target.value })}
                maxLength={300}
                className="input-field !mt-0 text-xs"
              />
            </div>
          ))}

          <Button
            type="button"
            variant="secondary"
            icon={Plus}
            onClick={addSource}
            disabled={form.sources.length >= 20}
            className="!py-2 !text-xs font-semibold"
          >
            Add Another Source Citation
          </Button>
        </div>
      </GlassCard>

      {/* 3. Properties and Provenance */}
      <GlassCard>
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
          <Sliders className="h-4 w-4 text-teal-600" />
          <h2 className="text-sm font-heading font-bold text-navy-900">
            3. Physical Properties & Source Provenance Links
          </h2>
        </div>

        <div className="space-y-4">
          {PROPERTY_FIELDS.map((field) => (
            <div key={field.key} className="grid gap-3 p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/40 sm:grid-cols-3 items-start">
              <FormField label={field.label} required>
                <input
                  type="number"
                  step={field.step}
                  required
                  value={form.properties[field.key]}
                  onChange={(e) => setProperty(field.key, e.target.value)}
                  className="input-field !mt-0 text-xs"
                />
              </FormField>

              <FormField label="Cited In Source" required>
                <select
                  value={form.provenance[field.key].sourceIndex}
                  onChange={(e) => setProv(field.key, { sourceIndex: e.target.value })}
                  className="input-field !mt-0 text-xs"
                >
                  {form.sources.map((s, i) => (
                    <option key={i} value={String(i)}>
                      {i + 1}. {s.title ? s.title.slice(0, 36) + '...' : '(Untitled source)'}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Condition & Table / Page Location" required>
                <input
                  value={form.provenance[field.key].note}
                  onChange={(e) => setProv(field.key, { note: e.target.value })}
                  maxLength={300}
                  placeholder="e.g. Annealed bar, Table 2, p. 142"
                  className="input-field !mt-0 text-xs"
                />
              </FormField>
            </div>
          ))}
        </div>
      </GlassCard>

      {error && (
        <AlertBox variant="danger" title={error}>
          {details.length > 0 && (
            <ul className="mt-1 list-disc pl-4 space-y-1 text-xs">
              {details.map((d, i) => (
                <li key={i}>{d.field}: {d.message}</li>
              ))}
            </ul>
          )}
        </AlertBox>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link to="/admin/materials" className="btn-secondary !py-2.5 !px-5 text-xs font-semibold">
          Cancel
        </Link>
        <Button
          type="submit"
          variant="primary"
          loading={save.isPending}
          className="!py-2.5 !px-6 text-xs font-bold"
        >
          {save.isPending ? 'Saving Material...' : isEdit ? 'Save Changes' : 'Create Cited Material'}
        </Button>
      </div>
    </form>
  );
}
