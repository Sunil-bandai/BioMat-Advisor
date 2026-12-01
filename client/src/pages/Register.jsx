import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../lib/api.js';
import { useAuthStore } from '../store/authStore.js';
import { FlaskConical, User, Mail, Lock, Eye, EyeOff, ArrowLeft, Stethoscope, Store } from 'lucide-react';
import HexGrid from '../components/art/HexGrid.jsx';
import Button from '../components/ui/Button.jsx';

export default function Register() {
  const { token, setAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'engineer' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Client checks are for convenience only; the server validates everything again.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      setAuth(res.data.data.token, res.data.data.user);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=2000&q=85')",
      }}
    >
      {/* Clinical image overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,.82)_0%,rgba(30,64,175,.58)_58%,rgba(14,116,144,.48)_100%)]" />
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-sky-400/20 blur-3xl animate-float" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-amber-300/15 blur-3xl animate-float" style={{ animationDelay: '-4s' }} />
        <HexGrid className="absolute inset-0 w-full h-full text-sky-100/10 object-cover" />
      </div>

      {/* Main glass card */}
      <div className="relative z-10 w-full max-w-[430px]">
        <div className="rounded-3xl border border-white/30 bg-slate-950/35 p-7 sm:p-8 shadow-[0_24px_80px_rgba(2,6,23,.45)] backdrop-blur-2xl">
          {/* Logo & header */}
          <div className="text-center mb-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-400/20 border border-sky-200/40 text-sky-100 shadow-inner mb-4">
              <FlaskConical className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-heading font-bold text-white tracking-tight">
              Create an Account
            </h1>
            <p className="mt-1.5 text-sm text-sky-100/85">
              Join the clinical biomaterials evaluation platform
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sky-100/95 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-100/75">
                  <User className="h-4 w-4" />
                </div>
                <input
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Dr. Elena Vance"
                  className="w-full rounded-xl bg-white/15 border border-white/35 pl-10 pr-4 py-3 text-sm text-white placeholder-white/55 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:bg-white/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sky-100/95 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-100/75">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="vance@biomat.org"
                  className="w-full rounded-xl bg-white/15 border border-white/35 pl-10 pr-4 py-3 text-sm text-white placeholder-white/55 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:bg-white/20 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-sky-100/95">
                  Password
                </label>
                <span className="text-[10px] text-sky-200/70">8+ chars, letter & digit</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sky-100/75">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  maxLength={72}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl bg-white/15 border border-white/35 pl-10 pr-11 py-3 text-sm text-white placeholder-white/55 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:bg-white/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-sky-100/75 hover:text-white transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Selectable Role Tiles */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sky-100/95 mb-1.5">
                I am registering as
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'engineer' })}
                  className={`flex flex-col text-left p-3 rounded-xl border transition-all ${
                    form.role === 'engineer'
                      ? 'bg-sky-400/25 border-sky-300 ring-2 ring-sky-400/80 text-white shadow-md'
                      : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Stethoscope className={`h-4 w-4 ${form.role === 'engineer' ? 'text-sky-300' : 'text-slate-400'}`} />
                    <span className="text-xs font-bold text-white">Engineer / Surgeon</span>
                  </div>
                  <span className="text-[11px] text-sky-100/70 leading-snug">
                    Rank & evaluate biomaterials for clinical applications
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'supplier' })}
                  className={`flex flex-col text-left p-3 rounded-xl border transition-all ${
                    form.role === 'supplier'
                      ? 'bg-sky-400/25 border-sky-300 ring-2 ring-sky-400/80 text-white shadow-md'
                      : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Store className={`h-4 w-4 ${form.role === 'supplier' ? 'text-sky-300' : 'text-slate-400'}`} />
                    <span className="text-xs font-bold text-white">Supplier</span>
                  </div>
                  <span className="text-[11px] text-sky-100/70 leading-snug">
                    Get verified and list certified implant materials
                  </span>
                </button>
              </div>
            </div>

            {error && (
              <div
                className="rounded-xl bg-rose-500/20 border border-rose-400/40 p-3 text-xs text-rose-100 leading-relaxed font-medium"
                role="alert"
                aria-live="polite"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              className="w-full !py-3 !bg-amber-300 hover:!bg-amber-200 !text-slate-900 !font-bold mt-2 shadow-lg shadow-slate-950/30"
            >
              Create Account
            </Button>
          </form>

          {/* Footer navigation */}
          <div className="mt-6 pt-5 border-t border-sky-100/15 flex flex-col gap-3 text-center text-xs">
            <p className="text-sky-100/85">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-amber-200 underline hover:text-amber-100">
                Sign in
              </Link>
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 text-sky-100/75 hover:text-white transition-colors pt-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
