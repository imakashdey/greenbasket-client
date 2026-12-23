'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  ShoppingBag,
  DollarSign,
  ShieldCheck,
  Store,
  Package,
  Clock,
  CheckCircle2,
  Receipt,
  User as UserIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { IAdminStats, ITransaction, IUser, UserRole } from '@/types';
import { useAuth } from '@/context/AuthContext';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<'users' | 'transactions'>('users');
  const [roleFilter, setRoleFilter] = useState<'all' | 'manager' | 'customer'>('all');
  const [txStatusFilter, setTxStatusFilter] = useState<'all' | 'Paid' | 'Unpaid'>('all');

  const [stats, setStats] = useState<IAdminStats | null>(null);
  const [users, setUsers] = useState<IUser[]>([]);
  const [transactions, setTransactions] = useState<ITransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace('/login?redirect=/dashboard/admin');
      } else if (user.role !== 'admin') {
        router.replace('/');
      }
    }
  }, [authLoading, user, router]);

  const loadData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    try {
      setLoading(true);
      const txQuery = txStatusFilter !== 'all' ? `?status=${txStatusFilter}` : '';
      const [statsRes, usersRes, txRes] = await Promise.all([
        api.get('/admin/stats').catch(() => ({ data: { data: null } })),
        api.get('/admin/users').catch(() => ({ data: { data: [] } })),
        api.get(`/admin/transactions${txQuery}`).catch(() => ({ data: { data: [] } })),
      ]);
      setStats(statsRes.data.data || null);
      const uList = usersRes.data.data || [];
      const tList = txRes.data.data || [];
      setUsers(Array.isArray(uList) ? uList : []);
      setTransactions(Array.isArray(tList) ? tList : []);
    } finally {
      setLoading(false);
    }
  }, [user, txStatusFilter]);

  useEffect(() => {
    if (!authLoading && user?.role === 'admin') {
      void loadData();
    }
  }, [authLoading, user, loadData]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      toast.success('Role updated');
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role } : u)));
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleToggleActive = async (userId: string, current?: boolean) => {
    try {
      const nextState = current === false;
      await api.patch(`/admin/users/${userId}/status`, { isActive: nextState });
      toast.success(`Account ${nextState ? 'activated' : 'deactivated'}`);
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isActive: nextState } : u)));
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  const filteredUsers =
    roleFilter === 'all' ? users : users.filter((u) => u.role === roleFilter);

  const overviewChart = [
    { name: 'Customers', value: stats?.totalCustomers ?? 0 },
    { name: 'Managers', value: stats?.totalManagers ?? 0 },
    { name: 'Stores', value: stats?.totalStores ?? 0 },
    { name: 'Products', value: stats?.totalProducts ?? 0 },
    { name: 'Orders', value: stats?.totalOrders ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Admin Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Platform-wide analytics, store manager controls, and payment transactions.
          </p>
        </div>
        <Link
          href="/profile"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <UserIcon className="h-4 w-4" />
          Admin Profile
        </Link>
      </div>

      {/* 8 Dynamic KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Customers</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.totalCustomers ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Store Managers</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.totalManagers ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Stores</span>
            <Store className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.totalStores ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Products</span>
            <Package className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.totalProducts ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Orders</span>
            <ShoppingBag className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.totalOrders ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pending Orders</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.pendingOrders ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Delivered Orders</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.deliveredOrders ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Revenue</span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">৳{stats?.totalRevenue ?? 0}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">
          Platform Growth Metrics
        </h2>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={overviewChart}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Bar dataKey="value" fill="#059669" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('users')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'users'
              ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Users className="h-4 w-4" />
          Manage Store Managers & Users ({users.length})
        </button>
        <button
          onClick={() => setTab('transactions')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'transactions'
              ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Receipt className="h-4 w-4" />
          Manage Transactions ({transactions.length})
        </button>
      </div>

      {/* Users / Managers Table */}
      {tab === 'users' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Store Managers & Users
            </h2>
            <div className="flex gap-1.5">
              {(['all', 'manager', 'customer'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize ${
                    roleFilter === r
                      ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {r === 'all' ? 'All' : `${r}s`}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((u) => (
                  <tr key={u._id}>
                    <td className="px-5 py-3 font-semibold">{u.name}</td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{u.email}</td>
                    <td className="px-5 py-3">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value as UserRole)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="customer">customer</option>
                        <option value="manager">manager</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => handleToggleActive(u._id, u.isActive)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          u.isActive !== false
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400'
                        }`}
                      >
                        {u.isActive !== false ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transactions Table */}
      {tab === 'transactions' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Payment Transactions
            </h2>
            <div className="flex gap-1.5">
              {(['all', 'Paid', 'Unpaid'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setTxStatusFilter(st)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    txStatusFilter === st
                      ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {st === 'all' ? 'All' : st}
                </button>
              ))}
            </div>
          </div>

          {transactions.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No payment transactions available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Transaction ID</th>
                    <th className="px-5 py-3">Order #</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Method</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {transactions.map((tx) => {
                    const orderNum =
                      typeof tx.orderId === 'object' ? tx.orderId?.orderNumber : tx.orderId;
                    const customerName =
                      typeof tx.customerId === 'object'
                        ? tx.customerId?.name || tx.customerId?.email
                        : tx.customerId;
                    return (
                      <tr key={tx._id}>
                        <td className="px-5 py-3 font-mono text-xs font-semibold">
                          {tx.transactionId}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs">{orderNum || '—'}</td>
                        <td className="px-5 py-3">{customerName || 'Customer'}</td>
                        <td className="px-5 py-3 font-semibold tabular-nums">৳{tx.amount}</td>
                        <td className="px-5 py-3 text-xs">{tx.paymentMethod}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              tx.status === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
