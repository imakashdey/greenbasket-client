'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Minus, Plus, Trash2, ShoppingBag, Loader2, CreditCard, Banknote, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, totalQuantity, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const router = useRouter();

  const [customName, setCustomName] = useState<string | null>(null);
  const name = customName ?? user?.name ?? '';
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'STRIPE'>('COD');
  const [submitting, setSubmitting] = useState(false);

  const deliveryFee = items.length > 0 ? 60 : 0;
  const grandTotal = totalPrice + deliveryFee;

  const getProductId = (item: (typeof items)[number]) =>
    typeof item.productId === 'string' ? item.productId : item.productId._id;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to place an order');
      router.push('/login?redirect=/cart');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/orders', {
        paymentMethod,
        deliveryInfo: {
          name: (name || user.name).trim(),
          contactNumber: contactNumber.trim(),
          address: address.trim(),
        },
      });

      const createdOrders = res.data.data;
      const firstOrderId = Array.isArray(createdOrders)
        ? createdOrders[0]?._id
        : createdOrders?._id;

      if (paymentMethod === 'STRIPE' && firstOrderId) {
        const payRes = await api.post('/payments/create-checkout-session', {
          orderId: firstOrderId,
        });
        const checkoutUrl = payRes.data.data?.checkoutUrl;
        if (checkoutUrl) {
          window.location.href = checkoutUrl;
          return;
        }
      }

      await clearCart();
      toast.success('Order placed successfully!');
      router.push('/dashboard/customer');
    } catch (error: unknown) {
      const message =
        typeof error === 'object' && error !== null && 'response' in error
          ? (error as { response?: { data?: { message?: unknown } } }).response?.data?.message
          : undefined;
      toast.error(typeof message === 'string' ? message : 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
        Loading your cart...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-slate-400" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Login to view your cart
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your saved groceries will appear here after signing in.
        </p>
        <Link
          href="/login?redirect=/cart"
          className="mt-5 inline-block rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
        >
          Login
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-slate-400" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Your cart is empty
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Explore fresh groceries and add items to get started.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-block rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
        >
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            My Cart & Checkout
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {totalQuantity} item{totalQuantity === 1 ? '' : 's'} ready for delivery
          </p>
        </div>
        <button
          onClick={() => void clearCart()}
          className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const productId = getProductId(item);
            return (
              <div
                key={productId}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <Image
                  src={item.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80'}
                  alt={item.name}
                  width={80}
                  height={80}
                  className="h-20 w-20 rounded-xl bg-slate-100 object-cover dark:bg-slate-800"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.storeName} · {item.unit}
                  </p>
                  <p className="mt-1 text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    ৳{item.price} × {item.quantity} = ৳{item.price * item.quantity}
                  </p>
                </div>

                <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => updateQuantity(productId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-semibold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(productId, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(productId)}
                  aria-label="Remove item"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Delivery & Checkout Form */}
        <form
          onSubmit={handleCheckout}
          className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Delivery Information
          </h2>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Customer Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Contact Number
              </label>
              <input
                type="tel"
                required
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Delivery Address
              </label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area, City"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Payment Method</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                  paymentMethod === 'COD'
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Banknote className="h-4 w-4" />
                Cash on Delivery
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('STRIPE')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                  paymentMethod === 'STRIPE'
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <CreditCard className="h-4 w-4" />
                Stripe Card
              </button>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-slate-200 pt-3 text-sm tabular-nums dark:border-slate-800">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Items ({totalQuantity})</span>
              <span>৳{totalPrice}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Delivery Charge</span>
              <span>৳{deliveryFee}</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-slate-900 dark:text-slate-100">
              <span>Payable Total</span>
              <span>৳{grandTotal}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            {paymentMethod === 'STRIPE'
              ? `Proceed to Stripe (৳${grandTotal})`
              : `Place COD Order (৳${grandTotal})`}
          </button>
        </form>
      </div>
    </div>
  );
}
