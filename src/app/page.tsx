'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ShoppingBag, Sparkles, Truck, ShieldCheck, Clock } from 'lucide-react';
import api from '@/lib/api';
import { IProduct } from '@/types';
import { useCart } from '@/context/CartContext';

const CATEGORIES = [
  { name: 'Vegetables', desc: 'Farm-fresh greens', emoji: '🥦' },
  { name: 'Fruits', desc: 'Seasonal & organic', emoji: '🍎' },
  { name: 'Dairy', desc: 'Milk, cheese & eggs', emoji: '🥛' },
  { name: 'Meat', desc: 'Halal & chilled', emoji: '🍗' },
  { name: 'Bakery', desc: 'Warm daily bakes', emoji: '🥖' },
  { name: 'Beverages', desc: 'Juices & teas', emoji: '🧃' },
];

export default function HomePage() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/products?limit=8');
        const list = res.data.data?.products || res.data.data || [];
        setProducts(Array.isArray(list) ? list : []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/10 bg-emerald-950 px-6 py-14 text-white sm:px-12 lg:py-20 dark:border-emerald-500/20">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative max-w-2xl space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI-powered grocery marketplace
          </span>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Fresh local groceries, <span className="text-emerald-400">delivered in 60 minutes.</span>
          </h1>

          <p className="text-base text-slate-300 sm:text-lg">
            Shop farm-fresh produce, dairy, and pantry essentials directly from trusted neighborhood stores with real-time order tracking.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
            >
              Browse Products
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs text-slate-300 sm:text-sm">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-emerald-400" />
              <span>Express delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Stripe & COD</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-400" />
              <span>Freshness guarantee</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Pick from our most-ordered daily essentials
            </p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:-translate-y-0.5 hover:border-emerald-600/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-400/40"
            >
              <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-2xl transition group-hover:scale-105 dark:bg-slate-800">
                {cat.emoji}
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{cat.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Featured Groceries
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Fresh arrivals directly from verified stores
            </p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
            See catalog →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No products available yet.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Check your NEXT_PUBLIC_API_URL or add products from the Manager dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => {
              const finalPrice = product.discountPrice || product.price;
              const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
              return (
                <div
                  key={product._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <Link href={`/products/${product._id}`} className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    {hasDiscount && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                        SALE
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {product.category}
                    </p>
                    <Link
                      href={`/products/${product._id}`}
                      className="mt-0.5 line-clamp-1 text-sm font-semibold text-slate-900 hover:text-emerald-700 dark:text-slate-100 dark:hover:text-emerald-400"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{product.unit}</p>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="tabular-nums">
                        <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                          ৳{finalPrice}
                        </span>
                        {hasDiscount && (
                          <span className="ml-1.5 text-xs text-slate-400 line-through">
                            ৳{product.price}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => addToCart(product._id, 1)}
                        disabled={product.stock < 1}
                        aria-label={`Add ${product.name} to cart`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-white transition hover:bg-emerald-800 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                      >
                        <ShoppingBag className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
