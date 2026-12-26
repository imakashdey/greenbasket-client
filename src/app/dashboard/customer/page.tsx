'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  User as UserIcon,
  CreditCard,
  LayoutDashboard,
  Eye,
  X,
  MapPin,
  Phone,
  Truck,
  Save,
  Loader2,
  ArrowRight,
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
import { ICustomerStats, IOrder } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import ImageUploadField from '@/components/ImageUploadField';

type TabKey = 'overview' | 'orders' | 'profile';

const TRACKING_STEPS = [
  'Pending',
  'Confirm',
  'Processing',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
];

export default function CustomerDashboard() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { totalQuantity, totalPrice, setDrawerOpen } = useCart();
  const router = useRouter();

  const [tab, setTab] = useState<TabKey>('overview');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Delivered' | 'Cancelled'>('All');
  const [stats, setStats] = useState<ICustomerStats | null>(null);
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

  const [customName, setCustomName] = useState<string | null>(null);
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const profileName = customName ?? user?.name ?? '';
  const profilePhoto = customPhoto ?? user?.photoURL ?? user?.photoUrl ?? '';

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login?redirect=/dashboard/customer');
    }
  }, [authLoading, user, router]);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [statsRes, ordersRes] = await Promise.all([
        api.get('/admin/customer-stats').catch(() => ({ data: { data: null } })),
        api.get('/orders/my-orders').catch(() => ({ data: { data: [] } })),
      ]);
      setStats(statsRes.data.data || null);
      const list = ordersRes.data.data || [];
      setOrders(Array.isArray(list) ? list : []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user) {
      void loadData();
    }
  }, [authLoading, user, loadData]);

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      toast.success('Order cancelled');
      setSelectedOrder(null);
      await loadData();
    } catch (error: unknown) {
      const msg =
        typeof error === 'object' && error !== null && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || 'Cannot cancel this order');
    }
  };

  const handlePayNow = async (orderId: string) => {
    try {
      const res = await api.post('/payments/create-checkout-session', { orderId });
      if (res.data.data?.checkoutUrl) {
        window.location.assign(res.data.data.checkoutUrl);
      }
    } catch {
      toast.error('Failed to initiate Stripe checkout');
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
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200 dark:bg-zinc-900" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-zinc-900" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-slate-200 dark:bg-zinc-900" />
      </div>
    );
  }

  if (!user) return null;

  const totalOrders = stats?.totalOrders ?? orders.length;
  const pendingOrders =
    stats?.pendingOrders ??
    orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.orderStatus)).length;
  const completedOrders =
    stats?.completedOrders ?? orders.filter((o) => o.orderStatus === 'Delivered').length;
  const cancelledOrders =
    stats?.cancelledOrders ?? orders.filter((o) => o.orderStatus === 'Cancelled').length;

  const recentOrders = stats?.recentOrders?.length ? stats.recentOrders : orders.slice(0, 5);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Pending') return !['Delivered', 'Cancelled'].includes(o.orderStatus);
    return o.orderStatus === statusFilter;
  });

  const chartData = [
    { name: 'Pending', count: pendingOrders },
    { name: 'Completed', count: completedOrders },
    { name: 'Cancelled', count: cancelledOrders },
  ];

  const statusBadgeClass = (status: string) => {
    if (status === 'Delivered')
      return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400';
    if (status === 'Cancelled')
      return 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400';
    return 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
  };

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
              {user.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Welcome, {user.name}
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm dark:text-zinc-400">
              Track orders, manage your basket, and update your profile.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            <ShoppingBag className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            My Cart ({totalQuantity}) · ৳{totalPrice}
          </button>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-black dark:hover:bg-emerald-400"
          >
            Shop Groceries
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-white/10">
        {(
          [
            { key: 'overview', label: 'Overview', icon: LayoutDashboard },
            { key: 'orders', label: `My Orders (${orders.length})`, icon: Package },
            { key: 'profile', label: 'Profile Settings', icon: UserIcon },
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
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
              <div className="flex items-center justify-between text-sm text-slate-500 dark:text-zinc-400">
                <span>Total Orders</span>
                <Package className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {totalOrders}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
              <div className="flex items-center justify-between text-sm text-slate-500 dark:text-zinc-400">
                <span>Pending Orders</span>
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {pendingOrders}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
              <div className="flex items-center justify-between text-sm text-slate-500 dark:text-zinc-400">
                <span>Completed Orders</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {completedOrders}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
              <div className="flex items-center justify-between text-sm text-slate-500 dark:text-zinc-400">
                <span>Cancelled Orders</span>
                <XCircle className="h-4 w-4 text-rose-500" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {cancelledOrders}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-white/10 dark:bg-zinc-950">
              <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
                Order Activity Summary
              </h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis allowDecimals={false} fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-white/10 dark:bg-zinc-950">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Orders
                </h2>
                <button
                  onClick={() => setTab('orders')}
                  className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  View All →
                </button>
              </div>

              {recentOrders.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-zinc-400">
                  No orders placed yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {recentOrders.map((order) => (
                    <div
                      key={order._id}
                      onClick={() => setSelectedOrder(order)}
                      role="button"
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 transition hover:border-emerald-500/40 hover:bg-slate-50/70 dark:border-white/10 dark:hover:bg-zinc-900"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                          #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-zinc-400">
                          {order.storeName} · {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                          ৳{order.totalAmount}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: MY ORDERS */}
      {tab === 'orders' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-zinc-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-white/10">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Order History</h2>
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Pending', 'Delivered', 'Cancelled'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    statusFilter === st
                      ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-black'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500 dark:text-zinc-400">
              No orders match this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">Order #</th>
                    <th className="px-5 py-3">Store</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Payment</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {filteredOrders.map((order) => {
                    const canCancel = ['Pending', 'Confirm'].includes(order.orderStatus);
                    const canPay =
                      order.paymentMethod === 'STRIPE' &&
                      order.paymentStatus === 'Unpaid' &&
                      order.orderStatus !== 'Cancelled';
                    return (
                      <tr key={order._id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-900/50">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                          {order.orderNumber || order._id.slice(-6).toUpperCase()}
                        </td>
                        <td className="px-5 py-3.5 text-slate-700 dark:text-zinc-300">
                          {order.storeName || 'GreenBasket Store'}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-zinc-400">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3.5 font-semibold tabular-nums">
                          ৳{order.totalAmount}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              order.paymentStatus === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                                : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            {order.paymentMethod} · {order.paymentStatus}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(
                              order.orderStatus
                            )}`}
                          >
                            {order.orderStatus}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Track
                            </button>
                            {canPay && (
                              <button
                                onClick={() => handlePayNow(order._id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-black"
                              >
                                <CreditCard className="h-3.5 w-3.5" />
                                Pay
                              </button>
                            )}
                            {canCancel && (
                              <button
                                onClick={() => handleCancelOrder(order._id)}
                                className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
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

      {/* TAB 3: PROFILE */}
      {tab === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-zinc-950"
        >
          <h2 className="mb-1 text-lg font-bold text-slate-900 dark:text-white">
            Profile Management
          </h2>
          <p className="mb-6 text-xs text-slate-500 dark:text-zinc-400">
            Update your personal details and profile picture.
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

      {/* ORDER TRACKING SLIDE-OVER DRAWER */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[60] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-black"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
                <div>
                  <p className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    ORDER #{selectedOrder.orderNumber || selectedOrder._id.slice(-6).toUpperCase()}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedOrder.storeName}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Close order details"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                {/* Delivery Timeline */}
                {selectedOrder.orderStatus === 'Cancelled' ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    This order was cancelled.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      <Truck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      Live Delivery Progress
                    </h4>
                    <div className="space-y-2.5 pl-1">
                      {TRACKING_STEPS.map((step, idx) => {
                        const currentIdx = TRACKING_STEPS.indexOf(selectedOrder.orderStatus);
                        const done = currentIdx >= idx;
                        return (
                          <div key={step} className="flex items-center gap-3">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                done
                                  ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-black'
                                  : 'border border-slate-300 text-slate-400 dark:border-zinc-700'
                              }`}
                            >
                              {done ? '✓' : idx + 1}
                            </span>
                            <span
                              className={`text-sm ${
                                done
                                  ? 'font-semibold text-slate-900 dark:text-white'
                                  : 'text-slate-400 dark:text-zinc-500'
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Delivery Address */}
                <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs dark:border-white/10 dark:bg-zinc-950">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {selectedOrder.deliveryInfo?.name}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                    <Phone className="h-3.5 w-3.5" />
                    {selectedOrder.deliveryInfo?.contactNumber}
                  </p>
                  <p className="flex items-start gap-1.5 text-slate-600 dark:text-zinc-400">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {selectedOrder.deliveryInfo?.address}
                  </p>
                </div>

                {/* Items */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Ordered Items
                  </h4>
                  {selectedOrder.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-2.5 text-sm dark:border-white/10"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          ৳{item.price} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                        ৳{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 bg-slate-50/80 p-5 dark:border-white/10 dark:bg-zinc-950">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {selectedOrder.paymentMethod} · {selectedOrder.paymentStatus}
                  </span>
                  <span className="text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                    ৳{selectedOrder.totalAmount}
                  </span>
                </div>
                {['Pending', 'Confirm'].includes(selectedOrder.orderStatus) && (
                  <button
                    onClick={() => handleCancelOrder(selectedOrder._id)}
                    className="w-full rounded-xl border border-red-200 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
