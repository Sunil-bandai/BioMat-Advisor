import { PROPERTY_ROWS } from '../lib/properties.js';
import { sourceHref } from '../lib/links.js';
import { Badge, DataTable } from './ui/index.js';
import { ExternalLink, BookOpen } from 'lucide-react';

export default function ProvenanceList({ material }) {
  return (
    <div className="space-y-6">
      {/* Properties Table */}
      <div>
        <h3 className="text-sm font-heading font-bold text-navy-900 mb-3 flex items-center gap-2">
          <span>Physical & Clinical Properties</span>
          <span className="text-xs text-slate-400 font-normal">(Curated per protocol)</span>
        </h3>

        <DataTable>
          <thead className="border-b border-slate-200/80 bg-slate-50/70 text-slate-700 text-xs font-semibold uppercase tracking-wider">
            <tr>
              <th className="p-3.5">Property</th>
              <th className="p-3.5">Measured / Score Value</th>
              <th className="p-3.5 text-center">Source #</th>
              <th className="p-3.5">Condition & Location in Citation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {PROPERTY_ROWS.map((row) => {
              const prov = material.provenance[row.key];
              return (
                <tr key={row.key} className="hover:bg-slate-50/60 transition-colors">
                  <td className="p-3.5 font-medium text-navy-900">
                    <div className="flex items-center gap-2">
                      <span>{row.label}</span>
                      {row.kind === 'score' && (
                        <Badge variant="default" className="!text-[10px] !py-0 !px-1.5">
                          team score
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-3.5 font-semibold text-slate-800">
                    <span>{material.properties[row.key]}</span>
                    {row.key === 'yieldStrengthMPa' && (
                      <span className="ml-1.5 text-xs text-slate-500 font-normal">
                        ({material.strengthBasis})
                      </span>
                    )}
                    <span className="ml-1 text-xs text-slate-400 font-normal">
                      {row.unit}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700 border border-teal-200">
                      {prov.sourceIndex + 1}
                    </span>
                  </td>
                  <td className="p-3.5 text-xs text-slate-600">
                    {prov.note ? (
                      <span className="rounded bg-slate-100/70 px-2 py-1 inline-block">
                        {prov.note}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">No notes</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      </div>

      {/* Sources Bibliography */}
      <div>
        <h3 className="text-sm font-heading font-bold text-navy-900 mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-teal-600" />
          <span>Cited Literature & Standards</span>
        </h3>

        <div className="space-y-2.5">
          {material.sources.map((source, i) => {
            const href = sourceHref(source);
            return (
              <div
                key={i}
                className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 hover:bg-white transition-colors"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-teal-300">
                  {i + 1}
                </span>
                <div className="flex-1 text-xs leading-relaxed">
                  <div className="font-semibold text-navy-900">
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-teal-700 hover:text-teal-900 underline decoration-teal-300"
                      >
                        <span>{source.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span>{source.title}</span>
                    )}
                  </div>
                  {source.doi && (
                    <span className="mt-1 block font-mono text-[11px] text-slate-500">
                      DOI: {source.doi}
                    </span>
                  )}
                  {source.note && (
                    <p className="mt-1 text-slate-500 italic">{source.note}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
