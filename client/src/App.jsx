import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import api from './lib/api.js';
import { useAuthStore } from './store/authStore.js';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Browse from './pages/Browse.jsx';
import Compare from './pages/Compare.jsx';
import MaterialDetail from './pages/MaterialDetail.jsx';
import Select from './pages/Select.jsx';
import Selections from './pages/Selections.jsx';
import SelectionView from './pages/SelectionView.jsx';
import AdminMaterials from './pages/admin/Materials.jsx';
import MaterialForm from './pages/admin/MaterialForm.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminSuppliers from './pages/admin/Suppliers.jsx';
import AdminAudit from './pages/admin/AuditLog.jsx';
import SupplierProfile from './pages/supplier/Profile.jsx';
import SupplierProducts from './pages/supplier/Products.jsx';

function Home() {
  const token = useAuthStore((s) => s.token);
  return token ? <Layout /> : <Landing />;
}

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-mint-50">
      <div className="max-w-sm w-full text-center p-8 glass-card">
        <h1 className="text-2xl font-bold font-heading text-navy-900">Page Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">The requested address does not exist.</p>
        <Link to="/" className="btn-primary mt-6 inline-flex text-xs">
          Return to BioMat Advisor
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  const { token, setUser } = useAuthStore();

  // On page load, confirm the stored token is still valid and refresh the user's details.
  // A 401 here logs the user out automatically through the axios interceptor.
  useEffect(() => {
    if (!token) return;
    api.get('/auth/me').then((res) => setUser(res.data.data.user)).catch(() => {});
  }, [token, setUser]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Public "/" renders Landing when logged out, Dashboard inside Layout when logged in */}
        <Route path="/" element={<Home />}>
          <Route index element={<Dashboard />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/materials" element={<Browse />} />
            <Route path="/materials/:id" element={<MaterialDetail />} />
            <Route path="/compare" element={<Compare />} />
            {/* UX guard only. The server enforces admin on every one of these APIs. */}
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/admin/materials" element={<AdminMaterials />} />
              <Route path="/admin/materials/new" element={<MaterialForm />} />
              <Route path="/admin/materials/:id/edit" element={<MaterialForm />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/suppliers" element={<AdminSuppliers />} />
              <Route path="/admin/audit" element={<AdminAudit />} />
            </Route>
            {/* UX guard only. The server enforces engineer/admin on every selections API. */}
            <Route element={<ProtectedRoute roles={['engineer', 'admin']} />}>
              <Route path="/select" element={<Select />} />
              <Route path="/selections" element={<Selections />} />
              <Route path="/selections/:id" element={<SelectionView />} />
            </Route>
            {/* UX guard only. The server enforces supplier (and verified) on every product write. */}
            <Route element={<ProtectedRoute roles={['supplier']} />}>
              <Route path="/supplier/profile" element={<SupplierProfile />} />
              <Route path="/supplier/products" element={<SupplierProducts />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
