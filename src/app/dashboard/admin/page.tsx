'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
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
  LayoutDashboard,
  Search,
  Save,
  Loader2,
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
import ImageUploadField from '@/components/ImageUploadField';

type AdminTab = 'overview' | 'users' | 'transactions' | 'profile';

export default function AdminDashboard() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [roleFilter, setRoleFilter] = useState<'all' | 'manager' | 'customer'>('all');
  const [userSearch, setUserSearch] = useState('');
  const [txStatusFilter, setTxStatusFilter] = useState<'all' | 'Paid' | 'Unpaid'>('all');
  const [txSearch, setTxSearch] = useState('');

  const [stats, setStats] = useState<IAdminStats | null>(null);
  const [users, setUsers] = useState<IUser[]>([]);
  const [transactions, setTransactions] = useState<ITransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const [customName, setCustomName] = useState<string | null>(null);
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const profileName = customName ?? user?.name ?? '';
  const profilePhoto = customPhoto ?? user?.photoURL ?? user?.photoUrl ?? '';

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
      const timer = window.setTimeout(() => {
        void loadData();
      }, 0);
      return () => window.clearTimeout(timer);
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

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      await api.patch('/users/me', {
        name: profileName.trim(),
        photoURL: profilePhoto.trim() || undefined,
      });
      await refreshUser();
      toast.success('Admin profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-12 w-64 animate-pulse rounded-xl bg-slate-200 dark:bg-zinc-900" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200 dark:bg-zinc-900" />
          ))}
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchesSearch =
      !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const filteredTx = transactions.filter((tx) => {
    const q = txSearch.trim().toLowerCase();
    if (!q) return true;
    const orderNum = typeof tx.orderId === 'object' ? tx.orderId?.orderNumber : tx.orderId;
    const customer =
      typeof tx.customerId === 'object'
        ? `${tx.customerId?.name || ''} ${tx.customerId?.email || ''}`
        : tx.customerId;
    return (
      tx.transactionId?.toLowerCase().includes(q) ||
      String(orderNum || '').toLowerCase().includes(q) ||
      String(customer || '').toLowerCase().includes(q)
    );
  });

  const overviewChart = [
    { name: 'Customers', value: stats?.totalCustomers ?? 0 },
    { name: 'Managers', value: stats?.totalManagers ?? 0 },
    { name: 'Stores', value: stats?.totalStores ?? 0 },
    { name: 'Products', value: stats?.totalProducts ?? 0 },
    { name: 'Orders', value: stats?.totalOrders ?? 0 },
  ];

  const kpiCards = [
    { label: 'Total Customers', value: stats?.totalCustomers ?? 0, icon: Users, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Store Managers', value: stats?.totalManagers ?? 0, icon: ShieldCheck, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Total Stores', value: stats?.totalStores ?? 0, icon: Store, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Total Products', value: stats?.totalProducts ?? 0, icon: Package, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: ShoppingBag, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? 0, icon: Clock, color: 'text-amber-500' },
    { label: 'Delivered Orders', value: stats?.deliveredOrders ?? 0, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Total Revenue', value: `৳${stats?.totalRevenue ?? 0}`, icon: DollarSign, color: 'text-emerald-600 dark:text-emerald-400' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          {profilePhoto ? (
            <Image
              src={profilePhoto}
              alt={user.name}
              width={48}
              height={48}
              className="h-12 w-12 rounded-2xl object-cover ring-2 ring-emerald-500/20"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900 text-lg font-bold text-white dark:bg-emerald-500 dark:text-black">
              {user.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Admin Control Center
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm dark:text-zinc-400">
              Platform analytics, store manager access, and payment transactions.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-white/10">
        {(
          [
            { key: 'overview', label: 'Overview', icon: LayoutDashboard },
            { key: 'users', label: `Store Managers & Users (${users.length})`, icon: Users },
            { key: 'transactions', label: `Transactions (${transactions.length})`, icon: Receipt },
            { key: 'profile', label: 'Admin Profile', icon: UserIcon },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-emerald-900 text-white shadow-sm dark:bg-emerald-500 dark:text-black'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-950"
                >
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-zinc-400">
                    <span>{card.label}</span>
                    <Icon className={`h-4 w-4 ${card.color}`} />
                  </div>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-950">
            <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
              Platform Growth Metrics
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overviewChart}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: USERS & MANAGERS */}
      {tab === 'users' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-zinc-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-white/10">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 dark:border-white/10 dark:bg-black dark:text-white"
              />
            </div>

            <div className="flex gap-1.5">
              {(['all', 'manager', 'customer'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    roleFilter === r
                      ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-black'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  {r === 'all' ? 'All' : `${r}s`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-900/50">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {u.name}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-zinc-400">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value as UserRole)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium dark:border-white/10 dark:bg-black dark:text-white"
                      >
                        <option value="customer">customer</option>
                        <option value="manager">manager</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => handleToggleActive(u._id, u.isActive)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          u.isActive !== false
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400'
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
        </motion.div>
      )}

      {/* TAB 3: TRANSACTIONS */}
      {tab === 'transactions' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-zinc-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-white/10">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Search ID, order #, customer..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 dark:border-white/10 dark:bg-black dark:text-white"
              />
            </div>

            <div className="flex gap-1.5">
              {(['all', 'Paid', 'Unpaid'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setTxStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    txStatusFilter === st
                      ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-black'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  {st === 'all' ? 'All' : st}
                </button>
              ))}
            </div>
          </div>

          {filteredTx.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500 dark:text-zinc-400">
              No payment transactions available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">Transaction ID</th>
                    <th className="px-5 py-3">Order #</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Method</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {filteredTx.map((tx) => {
                    const orderNum =
                      typeof tx.orderId === 'object' ? tx.orderId?.orderNumber : tx.orderId;
                    const customerName =
                      typeof tx.customerId === 'object'
                        ? tx.customerId?.name || tx.customerId?.email
                        : tx.customerId;
                    return (
                      <tr key={tx._id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-900/50">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                          {tx.transactionId}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs">{orderNum || '—'}</td>
                        <td className="px-5 py-3.5">{customerName || 'Customer'}</td>
                        <td className="px-5 py-3.5 font-semibold tabular-nums">৳{tx.amount}</td>
                        <td className="px-5 py-3.5 text-xs">{tx.paymentMethod}</td>
                        <td className="px-5 py-3.5">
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
        </motion.div>
      )}

      {/* TAB 4: ADMIN PROFILE */}
      {tab === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-zinc-950"
        >
          <h2 className="mb-1 text-lg font-bold text-slate-900 dark:text-white">
            Admin Profile Management
          </h2>
          <p className="mb-6 text-xs text-slate-500 dark:text-zinc-400">
            Update your administrator name and avatar.
          </p>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-zinc-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-emerald-600 dark:border-white/10 dark:bg-black dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-zinc-300">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-500 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400"
              />
            </div>

            <ImageUploadField
              label="Profile Photo"
              value={profilePhoto}
              onChange={setCustomPhoto}
              placeholder="https://example.com/avatar.jpg or upload"
            />

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-500 dark:text-black dark:hover:bg-emerald-400"
            >
              {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
}
