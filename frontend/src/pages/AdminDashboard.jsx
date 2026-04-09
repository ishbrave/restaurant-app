import { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '../utils/currency';

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await adminService.getDashboard();
      setDashboardData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      setLoading(false);
    }
  };

  const statusPalette = {
    pending: '#f59e0b',
    paid: '#3b82f6',
    preparing: '#8b5cf6',
    ready: '#10b981',
    delivered: '#14b8a6',
    cancelled: '#ef4444',
  };

  const statusData = (dashboardData?.statusCounts || []).map((item) => ({
    ...item,
    label: item._id.charAt(0).toUpperCase() + item._id.slice(1),
    fill: statusPalette[item._id] || '#64748b',
  }));

  const topStatus = statusData.reduce(
    (current, item) => (item.count > current.count ? item : current),
    { label: 'None', count: 0 }
  );

  if (loading) {
    return <div className="px-8 py-12 text-center text-slate-600">Loading dashboard...</div>;
  }

  return (
    <div className="px-6 py-8 md:px-10">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 bg-slate-950 px-8 py-10 text-white shadow-2xl shadow-slate-300/60">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.32),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.22),_transparent_24%)]" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-orange-300">
              Operations Overview
            </p>
            <h1 className="mt-4 text-4xl font-black leading-tight md:text-5xl">
              Keep the restaurant floor, kitchen, and customer flow in sync.
            </h1>
            <p className="mt-4 max-w-xl text-sm text-slate-300 md:text-base">
              This dashboard gives you a quick pulse on orders, revenue, staffing, and what needs attention right now.
            </p>
          </div>

          <div className="grid min-w-[280px] gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-300">Revenue</p>
              <p className="mt-3 text-3xl font-black text-orange-300">
                {formatCurrency(dashboardData?.totalRevenue)}
              </p>
              <p className="mt-2 text-sm text-slate-300">Total completed payments recorded</p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-300">Top Order State</p>
              <p className="mt-3 text-3xl font-black text-cyan-300">{topStatus.label}</p>
              <p className="mt-2 text-sm text-slate-300">
                {topStatus.count} orders currently in this stage
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
        <div className="group rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-sm font-black text-white">
            MI
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">Menu Items</p>
          <p className="mt-2 text-4xl font-black text-slate-950">{dashboardData?.totalItems || 0}</p>
          <p className="mt-2 text-sm text-slate-500">Active catalog entries available to staff.</p>
        </div>

        <div className="group rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500 text-sm font-black text-white">
            OR
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">Orders</p>
          <p className="mt-2 text-4xl font-black text-blue-600">{dashboardData?.totalOrders || 0}</p>
          <p className="mt-2 text-sm text-slate-500">All customer orders currently on record.</p>
        </div>

        <div className="group rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-sm font-black text-white">
            CU
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">Customers</p>
          <p className="mt-2 text-4xl font-black text-emerald-600">{dashboardData?.totalCustomers || 0}</p>
          <p className="mt-2 text-sm text-slate-500">Registered customer accounts.</p>
        </div>

        <div className="group rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500 text-sm font-black text-white">
            EM
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">Employees</p>
          <p className="mt-2 text-4xl font-black text-violet-600">{dashboardData?.totalEmployees || 0}</p>
          <p className="mt-2 text-sm text-slate-500">Staff members with operational access.</p>
        </div>

        <div className="group rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-sm font-black text-white">
            FRW
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">Revenue</p>
          <p className="mt-2 text-4xl font-black text-orange-600">{formatCurrency(dashboardData?.totalRevenue)}</p>
          <p className="mt-2 text-sm text-slate-500">Completed payments collected so far.</p>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        <div className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-xl shadow-slate-200/60">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-950">Order Status Overview</h2>
              <p className="mt-1 text-sm text-slate-500">
                Compare how many orders are sitting in each operational stage.
              </p>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Live Summary
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} barCategoryGap={28}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(148,163,184,0.10)' }}
                  contentStyle={{
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 18px 45px rgba(15, 23, 42, 0.12)',
                  }}
                />
                <Bar dataKey="count" radius={[14, 14, 6, 6]}>
                  {statusData.map((entry) => (
                    <Cell key={entry._id} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-xl shadow-slate-200/60">
          <div className="mb-6">
            <h2 className="text-xl font-black text-slate-950">Status Distribution</h2>
            <p className="mt-1 text-sm text-slate-500">
              See where the operational workload is concentrated.
            </p>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  innerRadius={62}
                  outerRadius={96}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="label"
                  stroke="none"
                >
                  {statusData.map((entry) => (
                    <Cell key={entry._id} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 18px 45px rgba(15, 23, 42, 0.12)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 space-y-3">
            {statusData.map((item) => (
              <div key={item._id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span className="font-medium text-slate-700">{item.label}</span>
                </div>
                <span className="text-lg font-black text-slate-950">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-[1.75rem] border border-amber-200 bg-amber-50/80 p-6 shadow-lg shadow-amber-100/70">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-amber-700">Need Attention</p>
          <p className="mt-4 text-4xl font-black text-amber-900">
            {statusData.find((item) => item._id === 'pending')?.count || 0}
          </p>
          <p className="mt-3 text-sm text-amber-800">
            Pending orders waiting for confirmation or payment follow-up.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-violet-200 bg-violet-50/80 p-6 shadow-lg shadow-violet-100/70">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-violet-700">In Progress</p>
          <p className="mt-4 text-4xl font-black text-violet-900">
            {(statusData.find((item) => item._id === 'preparing')?.count || 0) +
              (statusData.find((item) => item._id === 'ready')?.count || 0)}
          </p>
          <p className="mt-3 text-sm text-violet-800">
            Orders currently being prepared or waiting for pickup/delivery.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-emerald-200 bg-emerald-50/80 p-6 shadow-lg shadow-emerald-100/70">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-emerald-700">Completed Flow</p>
          <p className="mt-4 text-4xl font-black text-emerald-900">
            {statusData.find((item) => item._id === 'delivered')?.count || 0}
          </p>
          <p className="mt-3 text-sm text-emerald-800">
            Delivered orders successfully completed for customers.
          </p>
        </div>
      </section>
    </div>
  );
}
