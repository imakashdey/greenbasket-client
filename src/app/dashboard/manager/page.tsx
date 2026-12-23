'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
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
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [stats, setStats] = useState<IManagerStats | null>(null);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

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
    } catch {
      toast.error('Failed to update order status');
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

  if (!user || user.role !== 'manager') return null;

  const inventoryChart = [
    { name: 'Available', count: stats?.availableProducts ?? products.filter((p) => p.stock > 0).length },
    { name: 'Low Stock', count: stats?.lowStockProducts ?? products.filter((p) => p.stock > 0 && p.stock <= 5).length },
    { name: 'Out of Stock', count: stats?.outOfStockProducts ?? products.filter((p) => p.stock === 0).length },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Store Manager Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your assigned store inventory, products, and customer orders.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <UserIcon className="h-4 w-4" />
            Profile
          </Link>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* 8 Dynamic KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Products</span>
            <Package className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.totalProducts ?? products.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Available Products</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.availableProducts ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Low Stock Products</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.lowStockProducts ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Out of Stock</span>
            <X className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.outOfStockProducts ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Orders</span>
            <ShoppingCart className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.totalOrders ?? orders.length}</p>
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
            <span>Completed Orders</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{stats?.completedOrders ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Sales</span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">৳{stats?.totalSales ?? 0}</p>
        </div>
      </div>

      {/* Inventory Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">
          Store Inventory Health
        </h2>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={inventoryChart}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Bar dataKey="count" fill="#059669" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab('products')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'products'
              ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Package className="h-4 w-4" />
          My Store ({products.length})
        </button>
        <button
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'orders'
              ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          Manage Orders ({orders.length})
        </button>
      </div>

      {/* Products Table */}
      {tab === 'products' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {products.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No products in your store yet. Click &ldquo;Add Product&rdquo; to publish your first item.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Stock</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td className="flex items-center gap-3 px-5 py-3">
                        <Image
                          src={p.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80'}
                          alt={p.name}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.unit}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{p.category}</td>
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
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="mr-2 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-700 dark:hover:bg-slate-800"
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
        </div>
      )}

      {/* Orders Table */}
      {tab === 'orders' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {orders.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No incoming orders for your store yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Order #</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Payment</th>
                    <th className="px-5 py-3">Order Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="px-5 py-3 font-mono text-xs font-semibold">
                        {o.orderNumber || o._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="px-5 py-3">
                        {o.customerName || o.deliveryInfo?.name || 'Customer'}
                      </td>
                      <td className="px-5 py-3 text-slate-500">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3 font-semibold tabular-nums">৳{o.totalAmount}</td>
                      <td className="px-5 py-3 text-xs">
                        {o.paymentMethod} · {o.paymentStatus}
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={o.orderStatus}
                          onChange={(e) => handleStatusChange(o._id, e.target.value as OrderStatus)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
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
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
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
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="number"
                min={0}
                placeholder="Discounted Price (optional)"
                value={form.discountedPrice}
                onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                required
                placeholder="Unit (e.g. 1 kg, 500 ml)"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                required
                type="number"
                min={0}
                placeholder="Stock Quantity"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <input
              required
              type="url"
              placeholder="Product Image URL"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <textarea
              required
              rows={2}
              placeholder="Product Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 py-2.5 text-sm font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? 'Update Product' : 'Add Product'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
