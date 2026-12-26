'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Trash2,
  Edit3,
  Package,
  ShoppingCart,
  Loader2,
  X,
  AlertTriangle,
  DollarSign,
  CheckCircle2,
  Clock,
  User as UserIcon,
  LayoutDashboard,
  Search,
  Eye,
  Phone,
  MapPin,
  Save,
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
import { IManagerStats, IOrder, IProduct, OrderStatus } from '@/types';
import { useAuth } from '@/context/AuthContext';
import ImageUploadField from '@/components/ImageUploadField';

type ManagerTab = 'overview' | 'products' | 'orders' | 'profile';

const EMPTY_FORM = {
  name: '',
  category: 'Vegetables',
  storeName: '',
  price: '',
  discountedPrice: '',
  unit: '1 kg',
  stock: '',
  imageUrl: '',
  description: '',
};

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirm',
  'Processing',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function ManagerDashboard() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<ManagerTab>('overview');
  const [productSearch, setProductSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [stats, setStats] = useState<IManagerStats | null>(null);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

  const [customName, setCustomName] = useState<string | null>(null);
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const profileName = customName ?? user?.name ?? '';
  const profilePhoto = customPhoto ?? user?.photoURL ?? user?.photoUrl ?? '';

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace('/login?redirect=/dashboard/manager');
      } else if (user.role !== 'manager') {
        router.replace('/');
      }
    }
  }, [authLoading, user, router]);

  const loadData = useCallback(async () => {
    if (!user || user.role !== 'manager') return;
    try {
      setLoading(true);
      const [statsRes, prodRes, ordRes] = await Promise.all([
        api.get('/admin/manager-stats').catch(() => ({ data: { data: null } })),
        api.get('/products/my-store?limit=100').catch(() => ({ data: { data: [] } })),
        api.get('/orders/store-orders').catch(() => ({ data: { data: [] } })),
      ]);
      setStats(statsRes.data.data || null);
      const prodList = prodRes.data.data || [];
      const ordList = ordRes.data.data || [];
      setProducts(Array.isArray(prodList) ? prodList : []);
      setOrders(Array.isArray(ordList) ? ordList : []);
    } catch {
      toast.error('Failed to load store data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user?.role === 'manager') {
      const timer = window.setTimeout(() => {
        void loadData();
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [authLoading, user, loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      storeName: user?.storeName || `${user?.name}'s Store`,
    });
    setModalOpen(true);
  };

  const openEdit = (p: IProduct) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      category: p.category,
      storeName: p.storeName || '',
      price: String(p.price),
      discountedPrice: p.discountedPrice ? String(p.discountedPrice) : '',
      unit: p.unit,
      stock: String(p.stock),
      imageUrl: p.imageUrl,
      description: p.description,
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      discountedPrice: form.discountedPrice ? Number(form.discountedPrice) : null,
      unit: form.unit.trim(),
      stock: Number(form.stock),
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
    };

    try {
      setSaving(true);
      if (editingId) {
        await api.patch(`/products/${editingId}`, payload);
        toast.success('Product updated successfully!');
      } else {
        await api.post('/products', payload);
        toast.success('Product added to your store!');
      }
      setModalOpen(false);
      await loadData();
    } catch (error: unknown) {
      const msg =
        typeof error === 'object' && error !== null && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product from your store?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      await loadData();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleStatusChange = async (orderId: string, orderStatus: OrderStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus });
      toast.success(`Order status updated to ${orderStatus}`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, orderStatus } : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder({ ...selectedOrder, orderStatus });
      }
    } catch {
      toast.error('Failed to update order status');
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
      toast.success('Manager profile updated!');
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

  if (!user || user.role !== 'manager') return null;

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
  });

  const filteredOrders = orders.filter(
    (o) => orderStatusFilter === 'All' || o.orderStatus === orderStatusFilter
  );

  const inventoryChart = [
    { name: 'Available', count: stats?.availableProducts ?? products.filter((p) => p.stock > 0).length },
    { name: 'Low Stock', count: stats?.lowStockProducts ?? products.filter((p) => p.stock > 0 && p.stock <= 5).length },
    { name: 'Out of Stock', count: stats?.outOfStockProducts ?? products.filter((p) => p.stock === 0).length },
  ];

  const kpiCards = [
    { label: 'Total Products', value: stats?.totalProducts ?? products.length, icon: Package, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Available Products', value: stats?.availableProducts ?? 0, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Low Stock', value: stats?.lowStockProducts ?? 0, icon: AlertTriangle, color: 'text-amber-500' },
    { label: 'Out of Stock', value: stats?.outOfStockProducts ?? 0, icon: X, color: 'text-rose-500' },
    { label: 'Total Orders', value: stats?.totalOrders ?? orders.length, icon: ShoppingCart, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? 0, icon: Clock, color: 'text-amber-500' },
    { label: 'Completed Orders', value: stats?.completedOrders ?? 0, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Total Sales', value: `৳${stats?.totalSales ?? 0}`, icon: DollarSign, color: 'text-emerald-600 dark:text-emerald-400' },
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
              {user.name?.charAt(0)?.toUpperCase() || 'M'}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Store Manager Hub
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm dark:text-zinc-400">
              Manage your store inventory, products, and incoming customer orders.
            </p>
          </div>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-black dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-white/10">
        {(
          [
            { key: 'overview', label: 'Overview', icon: LayoutDashboard },
            { key: 'products', label: `My Store (${products.length})`, icon: Package },
            { key: 'orders', label: `Manage Orders (${orders.length})`, icon: ShoppingCart },
            { key: 'profile', label: 'Manager Profile', icon: UserIcon },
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
              Store Inventory Health
            </h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inventoryChart}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: MY STORE PRODUCTS */}
      {tab === 'products' && (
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
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search store products..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 dark:border-white/10 dark:bg-black dark:text-white"
              />
            </div>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-black"
            >
              <Plus className="h-3.5 w-3.5" />
              New Product
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500 dark:text-zinc-400">
              No products found in your store.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Stock</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {filteredProducts.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-900/50">
                      <td className="flex items-center gap-3 px-5 py-3">
                        <Image
                          src={p.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80'}
                          alt={p.name}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{p.name}</p>
                          <p className="text-xs text-slate-500 dark:text-zinc-400">{p.unit}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-zinc-300">{p.category}</td>
                      <td className="px-5 py-3 font-semibold tabular-nums">
                        ৳{p.discountedPrice || p.price}
                        {p.discountedPrice && p.discountedPrice < p.price && (
                          <span className="ml-1.5 text-xs font-normal text-slate-400 line-through">
                            ৳{p.price}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 tabular-nums">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            p.stock === 0
                              ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                              : p.stock <= 5
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="mr-2 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-700 dark:hover:bg-zinc-800"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          aria-label={`Delete ${p.name}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}

      {/* TAB 3: MANAGE ORDERS */}
      {tab === 'orders' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-zinc-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-white/10">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Incoming Store Orders
            </h2>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value as 'All' | OrderStatus)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold dark:border-white/10 dark:bg-black dark:text-white"
            >
              <option value="All">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500 dark:text-zinc-400">
              No incoming orders match this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">Order #</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Payment</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {filteredOrders.map((o) => (
                    <tr key={o._id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-900/50">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        {o.orderNumber || o._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="px-5 py-3.5">{o.customerName || o.deliveryInfo?.name || 'Customer'}</td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-zinc-400">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 font-semibold tabular-nums">৳{o.totalAmount}</td>
                      <td className="px-5 py-3.5 text-xs">
                        {o.paymentMethod} · {o.paymentStatus}
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={o.orderStatus}
                          onChange={(e) => handleStatusChange(o._id, e.target.value as OrderStatus)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium dark:border-white/10 dark:bg-black dark:text-white"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => setSelectedOrder(o)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}

      {/* TAB 4: MANAGER PROFILE */}
      {tab === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-zinc-950"
        >
          <h2 className="mb-1 text-lg font-bold text-slate-900 dark:text-white">
            Manager Profile Management
          </h2>
          <p className="mb-6 text-xs text-slate-500 dark:text-zinc-400">
            Update your personal info and profile image.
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

      {/* SLIDE-OVER ORDER DETAILS DRAWER */}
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
                    {selectedOrder.customerName || selectedOrder.deliveryInfo?.name}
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

              <div className="flex-1 space-y-5 overflow-y-auto p-6">
                <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs dark:border-white/10 dark:bg-zinc-950">
                  <p className="font-bold text-slate-900 dark:text-white">Delivery Details</p>
                  <p className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                    <Phone className="h-3.5 w-3.5" />
                    {selectedOrder.deliveryInfo?.contactNumber}
                  </p>
                  <p className="flex items-start gap-1.5 text-slate-600 dark:text-zinc-400">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {selectedOrder.deliveryInfo?.address}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Update Order Status
                  </label>
                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(e) =>
                      handleStatusChange(selectedOrder._id, e.target.value as OrderStatus)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Items ({selectedOrder.items?.length || 0})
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

              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/80 p-5 text-sm dark:border-white/10 dark:bg-zinc-950">
                <span className="text-slate-500 dark:text-zinc-400">
                  {selectedOrder.paymentMethod} · {selectedOrder.paymentStatus}
                </span>
                <span className="text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                  ৳{selectedOrder.totalAmount}
                </span>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Create / Edit Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onSubmit={handleSaveProduct}
              className="relative z-10 w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-950"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Product Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-black dark:text-white"
                />
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-black dark:text-white"
                >
                  {['Vegetables', 'Fruits', 'Dairy', 'Meat', 'Bakery', 'Beverages', 'Snacks', 'Grains'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="number"
                  min={0}
                  placeholder="Regular Price (৳)"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-black dark:text-white"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Discounted Price (optional)"
                  value={form.discountedPrice}
                  onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-black dark:text-white"
                />
                <input
                  required
                  placeholder="Unit (e.g. 1 kg, 500 ml)"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-black dark:text-white"
                />
                <input
                  required
                  type="number"
                  min={0}
                  placeholder="Stock Quantity"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-black dark:text-white"
                />
              </div>

              <ImageUploadField
                label="Product Image"
                required
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                placeholder="Paste product image URL or upload"
              />
              <textarea
                required
                rows={2}
                placeholder="Product Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-black dark:text-white"
              />

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 py-2.5 text-sm font-semibold text-white dark:bg-emerald-500 dark:text-black"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? 'Update Product' : 'Add Product'}
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
