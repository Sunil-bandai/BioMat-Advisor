import { Link } from 'react-router-dom';
import {
  FlaskConical,
  ArrowRight,
  ShieldCheck,
  Scale,
  Sparkles,
  GitCompare,
  Database,
  Lock,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import BiomaterialLattice3D from '../components/art/BiomaterialLattice3D.jsx';
import HexGrid from '../components/art/HexGrid.jsx';

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-700 selection:bg-indigo-600 selection:text-white">
      {/* 1. Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-white shadow-sm">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading font-bold text-navy-900 text-base tracking-tight">
                BioMat Advisor
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200/60">
                Orthopedic & Dental
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-teal-600 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-teal-600 transition-colors">
              Features
            </a>
            <a href="#criteria" className="hover:text-teal-600 transition-colors">
              Criteria
            </a>
            <a href="#for-suppliers" className="hover:text-teal-600 transition-colors">
              For Suppliers
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="btn-secondary !py-2 !px-3.5 !text-xs font-semibold"
            >
              Log In
            </Link>
            <Link
              to="/register"
              className="btn-primary !py-2 !px-4 !text-xs font-semibold shadow-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#0b1f3a_0%,#173b67_52%,#2b6f9f_100%)] py-16 sm:py-24 text-white">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-[26rem] h-[26rem] rounded-full bg-sky-400/20 blur-3xl animate-float" />
          <div className="absolute -bottom-24 -right-24 w-[26rem] h-[26rem] rounded-full bg-amber-300/15 blur-3xl animate-float" style={{ animationDelay: '-4s' }} />
          <HexGrid className="absolute inset-0 w-full h-full text-sky-100/10 object-cover" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left text */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-sky-100 backdrop-blur-md border border-white/20">
                <ShieldCheck className="h-4 w-4 text-amber-300" />
                <span>Citation-gated medical decision support</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight text-white leading-tight">
                Choose implant biomaterials with{' '}
                <span className="text-sky-300">
                  evidence you can trace
                </span>
                .
              </h1>

              <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-xl">
                A multi-criteria decision system designed for orthopedic and dental applications.
                Every single property links directly to a peer-reviewed paper or standard citation.
                Rank materials using TOPSIS with mathematical weight sensitivity.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/register"
                  className="btn-primary !bg-amber-300 hover:!bg-amber-200 !text-slate-900 !font-bold !py-3 !px-6 text-sm shadow-xl shadow-slate-950/20"
                >
                  <span>Get Started — It's Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="btn-secondary !bg-white/10 !border-white/20 !text-white hover:!bg-white/20 !py-3 !px-5 text-sm backdrop-blur-md"
                >
                  Log In
                </Link>
              </div>

              <div className="pt-4 flex items-center gap-6 text-xs text-sky-100/80">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" /> No unverified data
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sky-300" /> TOPSIS algorithm
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-300" /> Verified suppliers
                </span>
              </div>
            </div>

            {/* Right illustration in glass card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-sky-200/25 bg-[linear-gradient(145deg,rgba(15,23,42,.82),rgba(30,64,175,.66))] p-6 sm:p-8 relative shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between pb-4 border-b border-sky-200/15">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-amber-300 animate-pulse" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-sky-100">
                      Biomaterial Structure
                    </span>
                  </div>
                  <span className="text-[11px] text-sky-100/70">Orthopedic & Dental</span>
                </div>

                <div className="my-5 overflow-hidden rounded-2xl border border-white/15 bg-[linear-gradient(135deg,#dbeafe,#e0e7ff)] py-3 shadow-inner">
                  <BiomaterialLattice3D className="max-w-[360px]" />
                </div>

                <div className="pt-4 border-t border-sky-200/15 text-xs text-sky-100/80 flex items-center justify-between">
                  <span>Method: TOPSIS Ranking</span>
                  <span className="font-mono text-amber-300">5-Criteria Synthesis</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works (3 Steps) */}
      <section id="how-it-works" className="py-20 border-b border-slate-200/60 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-200/60">
              Workflow
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-heading font-bold text-navy-900">
              How BioMat Advisor Works
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              A transparent, 3-step decision flow from curated literature to objective ranking.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {/* Step 1 */}
            <div className="glass-card p-6 relative flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 font-heading font-bold text-lg mb-5 border border-teal-100">
                  01
                </div>
                <h3 className="text-lg font-heading font-bold text-navy-900 mb-2">
                  Browse Cited Materials
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Search orthopedic and dental biomaterials. Every numeric property links directly
                  to an ASTM standard, peer-reviewed paper, or curated citation with exact test conditions.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-medium text-teal-600 flex items-center gap-1">
                <span>View provenance for all values</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Step 2 */}
            <div className="glass-card p-6 relative flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 font-heading font-bold text-lg mb-5 border border-cyan-100">
                  02
                </div>
                <h3 className="text-lg font-heading font-bold text-navy-900 mb-2">
                  Set What Matters
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Customize criterion importance on a 0 to 10 scale (strength, low elastic modulus,
                  corrosion resistance, biocompatibility, cost tier). Add optional minimum strength or basis filters.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-medium text-cyan-600 flex items-center gap-1">
                <span>5-criteria weighting sliders</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="glass-card p-6 relative flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-teal-300 font-heading font-bold text-lg mb-5 shadow-sm">
                  03
                </div>
                <h3 className="text-lg font-heading font-bold text-navy-900 mb-2">
                  Get TOPSIS Ranking
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  The Python ML service calculates Euclidean distances to positive and negative ideal solutions,
                  returning a ranked list and automated weight-sensitivity stability analysis.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-medium text-navy-900 flex items-center gap-1">
                <span>Rankings + Sensitivity check</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Features Grid */}
      <section id="features" className="py-20 bg-mint-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-600 bg-white px-3 py-1 rounded-full border border-teal-200/60 shadow-xs">
              System Capabilities
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-heading font-bold text-navy-900">
              Built for Engineering Rigor
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Designed according to strict clinical data-curation and algorithmic verification protocols.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <div className="glass-card p-6 hover:border-teal-500/40 transition-all">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 mb-4">
                <Database className="h-5 w-5" />
              </div>
              <h3 className="font-heading font-bold text-navy-900 mb-1.5">
                Every Value Has a Source
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                No unverified numbers. Each property records condition, table or page number, and source URL or DOI.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card p-6 hover:border-teal-500/40 transition-all">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 mb-4">
                <Scale className="h-5 w-5" />
              </div>
              <h3 className="font-heading font-bold text-navy-900 mb-1.5">
                TOPSIS Ranking
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Vector-normalized geometric ranking against ideal best and worst solutions via FastAPI ranking service.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card p-6 hover:border-teal-500/40 transition-all">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 mb-4">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="font-heading font-bold text-navy-900 mb-1.5">
                Sensitivity Check
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tests 10 perturbation scenarios to verify whether the top-ranked material is stable against weight variations.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="glass-card p-6 hover:border-teal-500/40 transition-all">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-4">
                <GitCompare className="h-5 w-5" />
              </div>
              <h3 className="font-heading font-bold text-navy-900 mb-1.5">
                Side-by-Side Compare
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Select 2 to 4 materials for direct cross-comparison, with automatic highlighting of optimal property values.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="glass-card p-6 hover:border-teal-500/40 transition-all">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 mb-4">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-heading font-bold text-navy-900 mb-1.5">
                Verified Supplier Offers in INR
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Suppliers must be verified by administrators before listing prices, stock quantities, and implant grades.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="glass-card p-6 hover:border-teal-500/40 transition-all">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-teal-300 mb-4">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="font-heading font-bold text-navy-900 mb-1.5">
                Role-Based Access
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Strict separation of roles: Engineers evaluate; Suppliers manage inventory; Admins manage users, materials, and audit logs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Criteria Strip */}
      <section id="criteria" className="py-16 border-y border-slate-200/70 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-navy-900">
              The Five Evaluated Criteria
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Balanced between mechanical requirements, biological safety, and commercial feasibility.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="p-4 rounded-xl border border-slate-200/80 bg-mint-50/50">
              <span className="text-xs font-bold text-teal-700 uppercase">Mechanical</span>
              <h3 className="font-heading font-bold text-navy-900 mt-1">Strength (MPa)</h3>
              <p className="text-xs text-slate-500 mt-1">
                Yield, flexural, or compressive strength. Higher is better.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200/80 bg-mint-50/50">
              <span className="text-xs font-bold text-cyan-700 uppercase">Mechanical</span>
              <h3 className="font-heading font-bold text-navy-900 mt-1">Elastic Modulus (GPa)</h3>
              <p className="text-xs text-slate-500 mt-1">
                Stiffness. Lower is better to prevent clinical stress shielding.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200/80 bg-mint-50/50">
              <span className="text-xs font-bold text-emerald-700 uppercase">Durability</span>
              <h3 className="font-heading font-bold text-navy-900 mt-1">Corrosion Resistance</h3>
              <p className="text-xs text-slate-500 mt-1">
                Score 1–10. In vivo corrosion passivity. Higher is better.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200/80 bg-mint-50/50">
              <span className="text-xs font-bold text-purple-700 uppercase">Biological</span>
              <h3 className="font-heading font-bold text-navy-900 mt-1">Biocompatibility</h3>
              <p className="text-xs text-slate-500 mt-1">
                Score 1–10. Tissue acceptance & osseointegration. Higher is better.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200/80 bg-mint-50/50">
              <span className="text-xs font-bold text-amber-700 uppercase">Commercial</span>
              <h3 className="font-heading font-bold text-navy-900 mt-1">Cost Tier</h3>
              <p className="text-xs text-slate-500 mt-1">
                Tier 1–5. Material & machining economy. Lower tier is better.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. For Suppliers Section */}
      <section id="for-suppliers" className="py-20 bg-mint-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl bg-navy-900 p-8 sm:p-12 text-white relative overflow-hidden shadow-xl border border-slate-800">
            <div className="absolute right-0 top-0 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-2xl space-y-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-300 bg-white/10 px-3 py-1 rounded-full border border-white/15">
                Marketplace for Suppliers
              </span>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white">
                List Certified Materials for Biomedical Engineers
              </h2>
              <p className="text-sm text-teal-100/80 leading-relaxed">
                Connect directly with surgeons and biomedical engineers seeking implant-grade stock.
                Register your business, undergo administrator verification, and list real products with transparent pricing in INR.
              </p>

              <div className="grid gap-3 sm:grid-cols-3 pt-2 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-teal-300">1. Register</span>
                  <p className="text-teal-100/70 mt-1">Create an account as a material supplier</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-teal-300">2. Verify</span>
                  <p className="text-teal-100/70 mt-1">Admin validates company authenticity</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="font-bold text-teal-300">3. List</span>
                  <p className="text-teal-100/70 mt-1">Add material grades, INR prices, and stock</p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/register"
                  className="btn-primary !bg-teal-400 hover:!bg-teal-300 !text-navy-900 !font-bold !py-2.5 !px-5 text-sm"
                >
                  Register as a Supplier
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Honest Clinical Disclaimer */}
      <section className="py-12 bg-white border-t border-slate-200/60">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-xs text-amber-900 flex items-start gap-3">
            <span className="font-bold uppercase tracking-wider text-[11px] bg-amber-200/80 px-2 py-0.5 rounded text-amber-900 shrink-0">
              Notice
            </span>
            <p className="leading-relaxed">
              This application is an academic decision-support prototype. It is a screening aid,
              not a clinical diagnostic tool or substitute for laboratory testing and clinical judgement.
              No patient data is collected or processed.
            </p>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-10 text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-500 text-white">
              <FlaskConical className="h-3.5 w-3.5" />
            </div>
            <span className="font-heading font-bold text-navy-900">BioMat Advisor</span>
            <span className="text-slate-400">·</span>
            <span>MCA Semester III Minor Project, KLE Technological University</span>
          </div>

          <div className="flex items-center gap-4 font-medium text-slate-600">
            <Link to="/login" className="hover:text-teal-600 transition-colors">
              Log In
            </Link>
            <Link to="/register" className="hover:text-teal-600 transition-colors">
              Register
            </Link>
            <a href="#how-it-works" className="hover:text-teal-600 transition-colors">
              How It Works
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
