import { useQuery } from '@tanstack/react-query';
import api, { getErrorMessage } from '../lib/api.js';
import { formatINR } from '../lib/money.js';
import { DataTable, Badge } from './ui/index.js';
import { Building2, ShieldCheck } from 'lucide-react';

export default function SupplierOffers({ materialId }) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['offers', materialId],
    queryFn: async () => (await api.get('/products', { params: { materialId, limit: 50 } })).data.data,
    retry: false,
  });

  if (isLoading) return <p className="text-xs text-slate-500 py-4">Checking active supplier offers...</p>;
  if (isError) return <p className="text-xs text-rose-600 py-4">{getErrorMessage(error)}</p>;

  return (
    <div className="space-y-3">
      {data.products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
          <Building2 className="mx-auto h-8 w-8 text-slate-300 mb-2" />
          <p className="font-medium text-slate-700">No verified listings for this material yet.</p>
          <p className="mt-0.5 text-slate-400">Verified suppliers can list stock and prices from their portal.</p>
        </div>
      ) : (
        <DataTable>
          <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
            <tr>
              <th className="p-3">Verified Supplier</th>
              <th className="p-3">Specification / Grade</th>
              <th className="p-3">Price</th>
              <th className="p-3">Pricing Unit</th>
              <th className="p-3">Available Stock</th>
              <th className="p-3 text-right">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {data.products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="p-3">
                  <div className="flex items-center gap-1.5 font-medium text-navy-900">
                    <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{p.supplier.company}</span>
                  </div>
                </td>
                <td className="p-3 font-semibold text-slate-800">{p.grade}</td>
                <td className="p-3 font-mono font-bold text-teal-700 text-sm">{formatINR(p.price)}</td>
                <td className="p-3 text-slate-600">{p.unit}</td>
                <td className="p-3">
                  <Badge variant={p.stock > 0 ? 'success' : 'warning'}>
                    {p.stock} units
                  </Badge>
                </td>
                <td className="p-3 text-right text-slate-400">
                  {new Date(p.updatedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}

      <p className="text-[11px] text-slate-400 leading-relaxed">
        Prices and stock are entered directly by suppliers. "Verified" denotes administrator review of company
        authenticity, not clinical quality assurance. Always request certified material test reports (MTR) prior to clinical purchase.
      </p>
    </div>
  );
}
