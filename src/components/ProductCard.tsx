'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingBag, Store, Eye, Loader2 } from 'lucide-react';
import { IProduct } from '@/types';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: IProduct;
  showViewDetails?: boolean;
}

export default function ProductCard({ product, showViewDetails = false }: ProductCardProps) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const hasDiscount = Boolean(
    product.discountedPrice && product.discountedPrice > 0 && product.discountedPrice < product.price
  );
  const finalPrice = hasDiscount ? (product.discountedPrice as number) : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - finalPrice) / product.price) * 100)
    : 0;
  const inStock = product.stock > 0;

  const handleAdd = async () => {
    if (!inStock || adding) return;
    setAdding(true);
    try {
      await addToCart(product._id, 1);
    } finally {
      setAdding(false);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:border-emerald-500/40 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
    >
      <Link
        href={`/products/${product._id}`}
        className="relative aspect-square w-full overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        <Image
          src={product.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80'}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
        <span
          className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm ${
            inStock
              ? 'bg-white/95 text-emerald-700 dark:bg-slate-950/90 dark:text-emerald-400'
              : 'bg-red-600 text-white'
          }`}
        >
          {inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            {product.category}
          </span>
          <span className="text-xs text-slate-400">{product.unit}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-1 line-clamp-1 text-base font-semibold text-slate-900 transition hover:text-emerald-700 dark:text-slate-100 dark:hover:text-emerald-400"
        >
          {product.name}
        </Link>

        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <Store className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span className="truncate">{product.storeName || 'GreenBasket Store'}</span>
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="tabular-nums">
              <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                ৳{finalPrice}
              </span>
              {hasDiscount && (
                <span className="ml-1.5 text-xs text-slate-400 line-through">
                  ৳{product.price}
                </span>
              )}
            </div>

            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={handleAdd}
              disabled={!inStock || adding}
              aria-label={`Add ${product.name} to cart`}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-900 px-3 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              {adding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShoppingBag className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{adding ? 'Adding' : 'Add'}</span>
            </motion.button>
          </div>

          {showViewDetails && (
            <Link
              href={`/products/${product._id}`}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Eye className="h-3.5 w-3.5" />
              View Details
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}
