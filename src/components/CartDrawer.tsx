'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CartDrawer() {
  const {
    items,
    totalQuantity,
    totalPrice,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const getProductId = (item: (typeof items)[number]) =>
    typeof item.productId === 'string' ? item.productId : item.productId._id;

  const deliveryFee = items.length > 0 ? 60 : 0;
  const grandTotal = totalPrice + deliveryFee;

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          {/* Backdrop with blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-black"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-white shadow-sm dark:bg-emerald-500 dark:text-black">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                    Your Basket
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    {totalQuantity} item{totalQuantity === 1 ? '' : 's'} · Ready for delivery
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void clearCart()}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close cart drawer"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Express Delivery Banner */}
            {items.length > 0 && (
              <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50/70 px-6 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/15 dark:bg-emerald-500/10 dark:text-emerald-300">
                <Truck className="h-4 w-4 shrink-0" />
                <span>Express 60-minute doorstep delivery available</span>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-zinc-900 dark:text-zinc-600">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">
                    Your basket is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-zinc-500">
                    Explore fresh vegetables, fruits, and daily essentials to fill your basket.
                  </p>
                  <Link
                    href="/products"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-black"
                  >
                    Browse Shop
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const productId = getProductId(item);
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      key={productId}
                      className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:border-emerald-500/30 dark:border-white/10 dark:bg-zinc-950"
                    >
                      <Image
                        src={
                          item.imageUrl ||
                          'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80'
                        }
                        alt={item.name}
                        width={68}
                        height={68}
                        className="h-16 w-16 shrink-0 rounded-xl bg-slate-100 object-cover dark:bg-zinc-900"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          {item.storeName} · {item.unit}
                        </p>
                        <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                          <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                            ৳{item.price * item.quantity}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            (৳{item.price} each)
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <button
                          onClick={() => removeFromCart(productId)}
                          aria-label="Remove item"
                          className="rounded-lg p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-black">
                          <button
                            onClick={() => updateQuantity(productId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center rounded-l-xl text-slate-600 transition hover:bg-slate-200/70 dark:text-zinc-300 dark:hover:bg-zinc-900"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(productId, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center rounded-r-xl text-slate-600 transition hover:bg-slate-200/70 dark:text-zinc-300 dark:hover:bg-zinc-900"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="space-y-4 border-t border-slate-200 bg-slate-50/90 p-5 dark:border-white/10 dark:bg-zinc-950">
                <div className="space-y-1.5 text-xs tabular-nums">
                  <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-medium text-slate-700 dark:text-zinc-200">৳{totalPrice}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400">
                    <span>Delivery Charge</span>
                    <span className="font-medium text-slate-700 dark:text-zinc-200">৳{deliveryFee}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200/80 pt-2 text-sm dark:border-white/10">
                    <span className="font-bold text-slate-900 dark:text-white">Total Payable</span>
                    <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                      ৳{grandTotal}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-black dark:text-zinc-200 dark:hover:bg-zinc-900"
                  >
                    View Full Cart
                  </Link>
                  <Link
                    href="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-900 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-black dark:hover:bg-emerald-400"
                  >
                    Checkout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Secure Checkout via Stripe & Cash on Delivery
                </p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
