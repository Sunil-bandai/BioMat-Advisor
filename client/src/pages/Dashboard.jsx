import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import SystemCheck from '../components/SystemCheck.jsx';
import {
  PageHeader,
  GlassCard,
  Badge,
} from '../components/ui/index.js';
import {
  Layers,
  Dna,
  History,
  Building2,
  Boxes,
  Package,
  Users,
  ShieldCheck,
  ClipboardList,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);

  const roleVariants = { admin: 'admin', engineer: 'engineer', supplier: 'supplier' };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name || 'Researcher'}`}
        subtitle="Clinical evidence evaluation & multi-criteria biomaterials decision support."
        badge={
          <Badge variant={roleVariants[user?.role] || 'default'} className="!text-xs !py-1 !px-3 font-semibold uppercase tracking-wider">
            {user?.role} Portal
          </Badge>
        }
      />

      {/* Engineer Dashboard */}
      {user?.role === 'engineer' && (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            <Link to="/select" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 mb-4 group-hover:scale-105 transition-transform">
                    <Dna className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-navy-900 group-hover:text-teal-600 transition-colors">
                    Select a Material
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    Set multi-criteria weights, apply application filters, and compute TOPSIS rankings.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-600">
                  <span>Start evaluation</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </GlassCard>
            </Link>

            <Link to="/selections" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 mb-4 group-hover:scale-105 transition-transform">
                    <History className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-navy-900 group-hover:text-cyan-600 transition-colors">
                    Saved Selections
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    Review past evaluation snapshots, sensitivity models, and excluded materials.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-cyan-600">
                  <span>View history</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </GlassCard>
            </Link>

            <Link to="/materials" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4 group-hover:scale-105 transition-transform">
                    <Layers className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-navy-900 group-hover:text-emerald-600 transition-colors">
                    Browse & Compare
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    Inspect cited properties, literature provenance, and compare up to 4 materials side-by-side.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-600">
                  <span>Explore database</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </GlassCard>
            </Link>
          </div>

          <GlassCard className="bg-gradient-to-r from-teal-50/50 to-cyan-50/50 border-teal-100">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-white shadow-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-heading font-bold text-navy-900">
                  Methodology Reminder
                </h4>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed max-w-3xl">
                  BioMat Advisor ranks materials using vector-normalized TOPSIS with positive and negative ideal solutions.
                  Strength values are strictly compared against matching test bases (yield, flexural, or compressive).
                  Every value is cited in published peer-reviewed journals or official ASTM standards.
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Supplier Dashboard */}
      {user?.role === 'supplier' && (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            <Link to="/supplier/profile" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 mb-4 group-hover:scale-105 transition-transform">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-navy-900 group-hover:text-teal-600 transition-colors">
                    Company Profile
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    Manage your business details and check administrator verification status.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-600">
                  <span>Check status</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </GlassCard>
            </Link>

            <Link to="/supplier/products" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 mb-4 group-hover:scale-105 transition-transform">
                    <Boxes className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-navy-900 group-hover:text-cyan-600 transition-colors">
                    Product Listings
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    Add certified material stock, specify ASTM/ISO grades, and update INR prices.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-cyan-600">
                  <span>Manage listings</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </GlassCard>
            </Link>

            <Link to="/materials" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4 group-hover:scale-105 transition-transform">
                    <Layers className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-heading font-bold text-navy-900 group-hover:text-emerald-600 transition-colors">
                    Biomaterials Catalog
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    Explore available materials in the database to identify supply listing opportunities.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-600">
                  <span>View catalog</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </GlassCard>
            </Link>
          </div>
        </div>
      )}

      {/* Admin Dashboard */}
      {user?.role === 'admin' && (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Link to="/admin/materials" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 mb-3">
                    <Package className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-heading font-bold text-navy-900 group-hover:text-teal-600 transition-colors">
                    Materials
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Add, edit, and curate cited biomaterial entries.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-600">
                  <span>Manage</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </GlassCard>
            </Link>

            <Link to="/admin/users" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 mb-3">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-heading font-bold text-navy-900 group-hover:text-cyan-600 transition-colors">
                    Users
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Control active accounts and block unauthorized access.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-cyan-600">
                  <span>Manage</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </GlassCard>
            </Link>

            <Link to="/admin/suppliers" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 mb-3">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-heading font-bold text-navy-900 group-hover:text-purple-600 transition-colors">
                    Suppliers
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Review and verify commercial material vendors.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-purple-600">
                  <span>Verify</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </GlassCard>
            </Link>

            <Link to="/admin/audit" className="group">
              <GlassCard className="h-full hover:border-teal-500/50 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 mb-3">
                    <ClipboardList className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-heading font-bold text-navy-900 group-hover:text-amber-600 transition-colors">
                    Audit Log
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Review system mutations and security events.
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-amber-600">
                  <span>Inspect</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </GlassCard>
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <GlassCard>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-2 w-2 rounded-full bg-teal-500" />
                  <h3 className="text-base font-heading font-bold text-navy-900">
                    Service Health Check
                  </h3>
                </div>
                <SystemCheck />
              </GlassCard>
            </div>

            <div className="lg:col-span-6">
              <GlassCard className="h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-heading font-bold text-navy-900 mb-2">
                    Quick Administration Guide
                  </h3>
                  <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4">
                    <li>Add new materials with complete provenance and valid DOI/URL sources.</li>
                    <li>Verify suppliers only after checking legitimate incorporation.</li>
                    <li>Audit logs are retained for 180 days with immutable actor IP hashing.</li>
                  </ul>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400">
                  Platform Admin session active
                </div>
              </GlassCard>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
