import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import {
  Menu,
  X,
  FlaskConical,
  LogOut,
  LayoutDashboard,
  Layers,
  Dna,
  History,
  Users,
  Package,
  ShieldCheck,
  ClipboardList,
  Building2,
  Boxes,
  UserCheck,
} from 'lucide-react';
import { Badge } from './ui/index.js';

function NavItem({ to, icon: Icon, children, end = false, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-teal-400 ${
          isActive
            ? 'bg-teal-500/20 text-teal-300 font-semibold shadow-inner border border-teal-500/30'
            : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {Icon && <Icon className="h-4 w-4 shrink-0 text-teal-400" />}
      <span>{children}</span>
    </NavLink>
  );
}

function SidebarContent({ user, onLogout, onItemClick }) {
  const roleVariants = { admin: 'admin', engineer: 'engineer', supplier: 'supplier' };

  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        {/* Brand Header */}
        <div className="mb-6 flex items-center gap-3 px-2 py-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 border border-teal-400/30 text-teal-300 shadow-sm">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-heading font-bold text-white tracking-tight">
              BioMat Advisor
            </div>
            <div className="text-xs text-teal-400/80 font-medium">Evidence-based Ranking</div>
          </div>
        </div>

        {/* Navigation Sections */}
        <nav className="space-y-1.5" aria-label="Main Navigation">
          <NavItem to="/" icon={LayoutDashboard} end onClick={onItemClick}>
            Dashboard
          </NavItem>
          <NavItem to="/materials" icon={Layers} onClick={onItemClick}>
            Browse Materials
          </NavItem>

          {(user?.role === 'engineer' || user?.role === 'admin') && (
            <div className="pt-3">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Evaluation
              </p>
              <div className="space-y-1">
                <NavItem to="/select" icon={Dna} onClick={onItemClick}>
                  Select Material
                </NavItem>
                <NavItem to="/selections" icon={History} onClick={onItemClick}>
                  Saved Selections
                </NavItem>
              </div>
            </div>
          )}

          {user?.role === 'admin' && (
            <div className="pt-3">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Administration
              </p>
              <div className="space-y-1">
                <NavItem to="/admin/materials" icon={Package} onClick={onItemClick}>
                  Manage Materials
                </NavItem>
                <NavItem to="/admin/users" icon={Users} onClick={onItemClick}>
                  Users
                </NavItem>
                <NavItem to="/admin/suppliers" icon={ShieldCheck} onClick={onItemClick}>
                  Suppliers
                </NavItem>
                <NavItem to="/admin/audit" icon={ClipboardList} onClick={onItemClick}>
                  Audit Log
                </NavItem>
              </div>
            </div>
          )}

          {user?.role === 'supplier' && (
            <div className="pt-3">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Supplier Hub
              </p>
              <div className="space-y-1">
                <NavItem to="/supplier/profile" icon={Building2} onClick={onItemClick}>
                  My Company
                </NavItem>
                <NavItem to="/supplier/products" icon={Boxes} onClick={onItemClick}>
                  Product Listings
                </NavItem>
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* User profile card & logout */}
      <div className="pt-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-2 py-2 mb-2 rounded-xl bg-white/5 border border-white/10">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500/30 text-sm font-bold text-teal-200">
            {user?.name?.[0]?.toUpperCase() || <UserCheck className="h-4 w-4" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
            <Badge variant={roleVariants[user?.role] || 'default'} className="mt-0.5 !text-[10px] !py-0 !px-1.5">
              {user?.role}
            </Badge>
          </div>
        </div>
        <button
          onClick={onLogout}
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-rose-500/20 hover:text-rose-200 border border-transparent hover:border-rose-500/30 transition-all focus:outline-none focus:ring-2 focus:ring-rose-400"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-mint-50">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-navy-900 border-r border-slate-800 md:flex md:flex-col shadow-xl">
        <SidebarContent user={user} onLogout={handleLogout} />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-navy-900/70 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85%] bg-navy-900 h-full shadow-2xl flex flex-col border-r border-slate-800">
            <div className="absolute right-3 top-3">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent
              user={user}
              onLogout={handleLogout}
              onItemClick={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main Body */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile Top Header */}
        <header className="flex md:hidden items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 py-3 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-500 text-white">
                <FlaskConical className="h-4 w-4" />
              </div>
              <span className="font-heading font-bold text-navy-900 text-sm tracking-tight">
                BioMat Advisor
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600 truncate max-w-[120px]">
              {user?.name}
            </span>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
