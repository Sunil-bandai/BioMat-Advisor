import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api, { getErrorMessage } from '../lib/api.js';
import { useAuthStore } from '../store/authStore.js';
import SelectionResult from '../components/SelectionResult.jsx';
import {
  PageHeader,
  GlassCard,
  Button,
  FormField,
  AlertBox,
} from '../components/ui/index.js';
import { Sliders, Sparkles, AlertCircle } from 'lucide-react';

const APPLICATIONS = ['orthopedic', 'dental'];
const STRENGTH_BASES = ['yield', 'flexural', 'compressive', 'ultimate-tensile'];

const WEIGHT_FIELDS = [
  {
    key: 'yieldStrengthMPa',
    label: 'Mechanical Strength',
    unit: 'Yield / Compressive / Flexural',
    hint: 'Higher is better. Resistance to mechanical fracture under functional loads.',
  },
  {
    key: 'elasticModulusGPa',
    label: 'Low Elastic Modulus (Flexibility)',
    unit: 'Stiffness match with bone',
    hint: 'Lower is better. Closer modulus to cortical bone (10–30 GPa) reduces stress shielding and implant loosening.',
  },
  {
    key: 'corrosionResistance',
    label: 'Corrosion Resistance',
    unit: 'Score 1–10 based on citation',
    hint: 'Higher is better. Chemical stability in physiological fluids to prevent metallic ion release.',
  },
  {
    key: 'biocompatibility',
    label: 'Biocompatibility & Osseointegration',
    unit: 'Score 1–10 based on citation',
    hint: 'Higher is better. Absence of toxicity and capacity to integrate directly with adjacent tissue.',
  },
  {
    key: 'costTier',
    label: 'Cost Economy (Low Cost)',
    unit: 'Tier 1–5 (1 is cheapest)',
    hint: 'Lower tier is better. Evaluates raw stock, machining complexity, and supply chain availability.',
  },
];

export default function Select() {
  const queryClient = useQueryClient();
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin');
  const [form, setForm] = useState({
    application: 'orthopedic',
    weights: Object.fromEntries(WEIGHT_FIELDS.map((f) => [f.key, 5])),
    minStrength: '',
    basis: '',
    includeDemo: false,
  });
  const [error, setError] = useState('');

  const rank = useMutation({
    mutationFn: (payload) => api.post('/selections', payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['selections'] }),
    onError: (err) => setError(getErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      application: form.application,
      weights: Object.fromEntries(Object.entries(form.weights).map(([k, v]) => [k, Number(v)])),
      constraints: {},
    };
    if (form.minStrength !== '') payload.constraints.minYieldStrengthMPa = Number(form.minStrength);
    if (form.basis) payload.strengthBasisFilter = form.basis;
    if (isAdmin && form.includeDemo) payload.includeDemo = true;
    rank.mutate(payload);
  };

  const selection = rank.data?.data.data.selection;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Multi-Criteria Material Selection"
        subtitle="Rank candidates with vector-normalized TOPSIS and automated weight-sensitivity checks."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Application & Constraints */}
        <GlassCard>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
            <Sliders className="h-4 w-4 text-teal-600" />
            <h2 className="text-sm font-heading font-bold text-navy-900">
              1. Application Scope & Constraints
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <FormField label="Clinical Application" required>
              <select
                value={form.application}
                onChange={(e) => setForm({ ...form, application: e.target.value })}
                className="input-field"
              >
                {APPLICATIONS.map((a) => (
                  <option key={a} value={a} className="capitalize">
                    {a} Application
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Min Strength in MPa (Optional)" hint="Leave blank to include all strength ranges">
              <input
                type="number"
                min="0"
                max="5000"
                value={form.minStrength}
                onChange={(e) => setForm({ ...form, minStrength: e.target.value })}
                placeholder="e.g. 500"
                className="input-field"
              />
            </FormField>

            <FormField label="Strength Basis Filter (Optional)" hint="Avoid mixing tensile, flexural or compressive tests">
              <select
                value={form.basis}
                onChange={(e) => setForm({ ...form, basis: e.target.value })}
                className="input-field"
              >
                <option value="">Any Basis (Warning shows if mixed)</option>
                {STRENGTH_BASES.map((b) => (
                  <option key={b} value={b}>
                    {b} only
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          {isAdmin && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.includeDemo}
                  onChange={(e) => setForm({ ...form, includeDemo: e.target.checked })}
                  className="h-4 w-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                />
                <span className="font-semibold text-amber-900 bg-amber-100 px-2 py-0.5 rounded text-[11px]">
                  Include DEMO materials (Admin testing mode)
                </span>
              </label>
            </div>
          )}
        </GlassCard>

        {/* 5 Weight Sliders */}
        <GlassCard>
          <div className="flex items-center justify-between mb-5 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal-600" />
              <h2 className="text-sm font-heading font-bold text-navy-900">
                2. Weight Criteria Importance (0 = Ignore, 10 = Essential)
              </h2>
            </div>
            <span className="text-xs text-slate-400">Normalized automatically by TOPSIS</span>
          </div>

          <div className="space-y-6">
            {WEIGHT_FIELDS.map((f) => {
              const val = form.weights[f.key];
              return (
                <div key={f.key} className="p-4 rounded-xl border border-slate-200/70 bg-slate-50/50 hover:bg-white transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                    <div>
                      <span className="font-heading font-bold text-sm text-navy-900">{f.label}</span>
                      <span className="text-xs text-slate-400 ml-2">({f.unit})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Weight:</span>
                      <span className="inline-flex h-7 w-9 items-center justify-center rounded-lg bg-teal-500 font-heading font-bold text-white text-xs shadow-xs">
                        {val}
                      </span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={val}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        weights: { ...form.weights, [f.key]: e.target.value },
                      })
                    }
                    className="w-full accent-teal-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
                    aria-label={`${f.label} weight slider`}
                  />

                  <p className="mt-2 text-xs text-slate-500 leading-normal">{f.hint}</p>
                </div>
              );
            })}
          </div>

          {error && (
            <div className="mt-5">
              <AlertBox variant="danger">{error}</AlertBox>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end">
            <Button
              type="submit"
              variant="primary"
              loading={rank.isPending}
              icon={Sparkles}
              className="!py-3 !px-6 !text-sm !font-bold"
            >
              {rank.isPending ? 'Computing Ranking...' : 'Compute TOPSIS Ranking'}
            </Button>
          </div>
        </GlassCard>
      </form>

      {/* Render Selection Result */}
      {selection && (
        <div className="mt-8 animate-fade-in">
          <SelectionResult selection={selection} />
        </div>
      )}
    </div>
  );
}
