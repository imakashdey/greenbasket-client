'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Minus, Plus, ShoppingBag, Store, CheckCircle2, XCircle } from 'lucide-react';
import api from '@/lib/api';
import { IProduct } from '@/types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!authLoading && !user && id) {
      router.replace(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
    }
  }, [authLoading, user, id, router]);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!user || !id) return;
      try {
        setLoading(true);
        const res = await api.get(`/products/${id}`);
        setProduct(res.data.data || null);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    if (!authLoading && user) {
      void fetchProduct();
    }
  }, [id, user, authLoading]);

  if (authLoading || (!user && loading) || loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-4 py-6">
            <div className="h-6 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-24 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Product not found</h1>
        <Link
          href="/products"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to shop
        </Link>
      </div>
    );
  }

  const hasDiscount = Boolean(
    product.discountedPrice && product.discountedPrice > 0 && product.discountedPrice < product.price
  );
  const finalPrice = hasDiscount ? (product.discountedPrice as number) : product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - finalPrice) / product.price) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to shop
      </Link>

      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 md:grid-cols-2 md:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
          <Image
            src={product.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80'}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
          {hasDiscount && (
            <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
              {discountPct}% OFF
            </span>
          )}
        </div>

        <div className="flex flex-col justify-center space-y-5">
          <div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              {product.category}
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {product.name}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <Store className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {product.storeName || 'Verified Local Store'} · {product.unit}
            </p>
          </div>

          <div className="flex items-baseline gap-3 tabular-nums">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              ৳{finalPrice}
            </span>
            {hasDiscount && (
              <span className="text-lg text-slate-400 line-through">৳{product.price}</span>
            )}
          </div>

          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {product.description}
          </p>

          <div className="flex items-center gap-2 text-sm font-medium">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400">
                <XCircle className="h-4 w-4" />
                Out of Stock
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-11 w-11 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                aria-label="Increase quantity"
                className="flex h-11 w-11 items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => addToCart(product._id, qty)}
              disabled={product.stock < 1}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart — ৳{finalPrice * qty}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
