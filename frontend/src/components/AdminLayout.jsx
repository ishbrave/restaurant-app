import { useContext } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function AdminLayout() {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const navItems = user?.role === 'admin'
    ? [
        { path: '/admin', label: 'Dashboard' },
        { path: '/admin/products', label: 'Products' },
        { path: '/admin/orders', label: 'Orders' },
        { path: '/admin/customers', label: 'Accounts' },
      ]
    : [{ path: '/admin/orders', label: 'Orders' }];

  if (user?.role === 'employee' && location.pathname === '/admin') {
    return <Navigate to="/admin/orders" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="w-72 shrink-0 border-r border-slate-200 bg-slate-950 text-slate-100 shadow-2xl">
        <div className="border-b border-white/10 bg-gradient-to-br from-orange-500 via-amber-400 to-yellow-300 p-6 text-slate-950">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-lg font-black shadow-lg">
            F
          </div>
          <h2 className="text-2xl font-black">
            {user?.role === 'admin' ? 'Admin Panel' : 'Employee Panel'}
          </h2>
          <p className="mt-2 text-sm text-slate-800/80">
            {user?.role === 'admin'
              ? 'Manage accounts, products, and operations.'
              : 'Handle pending orders and customer details.'}
          </p>
          <div className="mt-4 inline-flex rounded-full bg-slate-950/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em]">
            {user?.role}
          </div>
        </div>

        <nav className="space-y-2 p-4">
          {navItems.map((item) => {
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-white text-slate-950 shadow-lg shadow-orange-500/20'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`h-2.5 w-2.5 rounded-full transition ${
                    active ? 'bg-orange-500' : 'bg-slate-600 group-hover:bg-orange-400'
                  }`}
                />
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 overflow-auto bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.16),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)]">
        <Outlet />
      </div>
    </div>
  );
}
