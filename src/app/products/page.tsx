'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, ChevronLeft, ChevronRight, PackageOpen, Tag, ArrowUpDown } from 'lucide-react';
import api from '@/lib/api';
import { IProduct } from '@/types';
import ProductCard from '@/components/ProductCard';

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Dairy', 'Meat', 'Bakery', 'Beverages', 'Snacks', 'Grains'];

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get('search') || '';
  const urlCategory = searchParams.get('category') || 'All';
  const urlDiscounted = searchParams.get('discountedOnly') === 'true';

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const syncUrl = (nextSearch: string, nextCat: string, nextDisc: boolean) => {
    const params = new URLSearchParams();
    if (nextSearch.trim()) params.set('search', nextSearch.trim());
    if (nextCat !== 'All') params.set('category', nextCat);
    if (nextDisc) params.set('discountedOnly', 'true');
    router.push(`/products${params.toString() ? `?${params.toString()}` : ''}`);
  };

  useEffect(() => {
    let active = true;
    const load = async (attempt = 0) => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', '8');
        if (urlSearch.trim()) params.set('search', urlSearch.trim());
        if (urlCategory && urlCategory !== 'All') params.set('category', urlCategory);
        if (urlDiscounted) params.set('discountedOnly', 'true');

        const res = await api.get(`/products?${params.toString()}`);
        if (!active) return;
        const list = res.data.data || [];
        const meta = res.data.meta;
        setProducts(Array.isArray(list) ? list : []);
        setTotalPages(meta?.totalPages || 1);
        setTotalItems(meta?.total || (Array.isArray(list) ? list.length : 0));
        setLoading(false);
      } catch {
        if (!active) return;
        if (attempt < 2) {
          window.setTimeout(() => {
            if (active) void load(attempt + 1);
          }, 1200);
          return;
        }
        setProducts([]);
        setTotalPages(1);
        setTotalItems(0);
        setLoading(false);
      }
    };
    const timeoutId = window.setTimeout(() => {
      void load(0);
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [page, urlSearch, urlCategory, urlDiscounted]);

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.discountedPrice || a.price) - (b.discountedPrice || b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.discountedPrice || b.price) - (a.discountedPrice || a.price));
    }
    return list;
  }, [products, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    syncUrl(searchInput, urlCategory, urlDiscounted);
  };

  const handleCategoryChange = (cat: string) => {
    setPage(1);
    syncUrl(searchInput, cat, urlDiscounted);
  };

  const handleDiscountToggle = () => {
    setPage(1);
    syncUrl(searchInput, urlCategory, !urlDiscounted);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Shop Groceries
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Browse {totalItems} fresh items from verified local stores
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, category, store..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </form>

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'price-asc' | 'price-desc')}
              aria-label="Sort products"
              className="rounded-xl border border-slate-200 bg-white py-2.5 pl-8 pr-3 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleDiscountToggle}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
              urlDiscounted
                ? 'border-emerald-700 bg-emerald-900 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <Tag className="h-4 w-4" />
            On Sale
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              urlCategory === cat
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : sortedProducts.length === 0 ? (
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
              setSearchInput('');
              setSortBy('newest');
              setPage(1);
              router.push('/products');
            }}
            className="mt-4 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-medium text-white dark:bg-emerald-500 dark:text-slate-950"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sortedProducts.map((product) => (
            <ProductCard key={product._id} product={product} showViewDetails />
          ))}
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
          <span className="px-3 text-sm font-medium tabular-nums text-slate-600 dark:text-slate-300">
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
