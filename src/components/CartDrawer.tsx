'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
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
  } = useCart();

  const getProductId = (item: (typeof items)[number]) =>
    typeof item.productId === 'string' ? item.productId : item.productId._id;

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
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
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-white dark:bg-emerald-500 dark:text-black">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Your Basket
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    {totalQuantity} item{totalQuantity === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close cart drawer"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 space-y-3 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-3 h-10 w-10 text-slate-300 dark:text-zinc-700" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">
                    Your basket is empty
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">
                    Add fresh groceries to see them here.
                  </p>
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
                      className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-zinc-950"
                    >
                      <Image
                        src={
                          item.imageUrl ||
                          'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80'
                        }
                        alt={item.name}
                        width={64}
                        height={64}
                        className="h-16 w-16 rounded-xl object-cover bg-slate-200 dark:bg-zinc-900"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          {item.storeName} · {item.unit}
                        </p>
                        <p className="mt-1 text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                          ৳{item.price * item.quantity}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <button
                          onClick={() => removeFromCart(productId)}
                          aria-label="Remove item"
                          className="text-slate-400 transition hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <div className="flex items-center rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-black">
                          <button
                            onClick={() => updateQuantity(productId, item.quantity - 1)}
                            className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(productId, item.quantity + 1)}
                            className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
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
              <div className="space-y-4 border-t border-slate-200 bg-slate-50/80 p-6 dark:border-white/10 dark:bg-zinc-950">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-zinc-400">Subtotal</span>
                  <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                    ৳{totalPrice}
                  </span>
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
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-900 py-3 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-black dark:hover:bg-emerald-400"
                  >
                    Checkout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
