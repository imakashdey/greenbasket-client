'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, ShoppingBag, ChevronLeft, ChevronRight, PackageOpen } from 'lucide-react';
import api from '@/lib/api';
import { IProduct } from '@/types';
import { useCart } from '@/context/CartContext';

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Dairy', 'Meat', 'Bakery', 'Beverages'];

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToCart } = useCart();

  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '8');
      if (search.trim()) params.set('search', search.trim());
      if (category && category !== 'All') params.set('category', category);

      const res = await api.get(`/products?${params.toString()}`);
      const payload = res.data.data;
      const list = payload?.products || payload || [];
      setProducts(Array.isArray(list) ? list : []);
      setTotalPages(payload?.pagination?.totalPages || payload?.totalPages || 1);
    } catch {
      setProducts([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchProducts();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchProducts]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category !== 'All') params.set('category', category);
    router.push(`/products${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setPage(1);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (cat !== 'All') params.set('category', cat);
    router.push(`/products${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            All Groceries
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Browse fresh produce, dairy, meat, and daily essentials
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </form>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === cat
                ? 'bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <PackageOpen className="mb-3 h-10 w-10 text-slate-400" />
          <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
            No products found
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search or selecting another category.
          </p>
          <button
            onClick={() => {
              setSearch('');
              handleCategoryChange('All');
            }}
            className="mt-4 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-medium text-white dark:bg-emerald-500 dark:text-slate-950"
          >
            Reset Filters
          </button>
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
                <Link
                  href={`/products/${product._id}`}
                  className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800"
                >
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
                  {product.stock < 1 && (
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                      Out of stock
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>
          <span className="px-3 text-sm font-medium text-slate-600 tabular-nums dark:text-slate-300">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
          Loading products...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
