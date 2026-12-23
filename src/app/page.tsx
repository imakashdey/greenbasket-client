'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Truck,
  ShieldCheck,
  Leaf,
  Tag,
  ChevronLeft,
  ChevronRight,
  ShoppingBasket,
  CreditCard,
  PackageCheck,
  Star,
} from 'lucide-react';
import api from '@/lib/api';
import { IProduct } from '@/types';
import ProductCard from '@/components/ProductCard';

const HERO_SLIDES = [
  {
    badge: 'Farm-to-Doorstep Freshness',
    title: 'Organic Vegetables & Crisp Greens',
    highlight: 'Delivered in 60 Minutes.',
    desc: 'Shop hand-picked seasonal produce directly from verified neighborhood grocery stores with real-time order tracking.',
    cta: 'Shop Now',
    href: '/products?category=Vegetables',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=80',
  },
  {
    badge: 'Weekend Super Savers',
    title: 'Up to 30% Off Daily',
    highlight: 'Pantry & Dairy Essentials.',
    desc: 'Compare prices across trusted local stores, apply instant discounts, and pay securely with Stripe or Cash on Delivery.',
    cta: 'Shop Now',
    href: '/products?discountedOnly=true',
    image: 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?w=1200&q=80',
  },
  {
    badge: 'AI-Powered Grocery Assistant',
    title: 'Plan Weekly Meals &',
    highlight: 'Smart Shopping Lists.',
    desc: 'Ask GreenBasket AI for recipe ingredients, healthy alternatives, and budget-friendly grocery recommendations in seconds.',
    cta: 'Shop Now',
    href: '/products',
    image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&q=80',
  },
];

const CATEGORIES = [
  { name: 'Vegetables', desc: 'Farm-fresh greens', emoji: '🥦' },
  { name: 'Fruits', desc: 'Seasonal & organic', emoji: '🍎' },
  { name: 'Dairy', desc: 'Milk, cheese & eggs', emoji: '🥛' },
  { name: 'Meat', desc: 'Halal & chilled', emoji: '🍗' },
  { name: 'Bakery', desc: 'Warm daily bakes', emoji: '🥖' },
  { name: 'Beverages', desc: 'Juices & teas', emoji: '🧃' },
];

const BENEFITS = [
  {
    icon: Leaf,
    title: 'Fresh & Quality Products',
    desc: 'Every item is sourced daily from vetted local stores with strict freshness checks.',
  },
  {
    icon: Tag,
    title: 'Affordable Prices',
    desc: 'Transparent store pricing, seasonal bundles, and verified discount deals every day.',
  },
  {
    icon: Truck,
    title: 'Fast Home Delivery',
    desc: 'Express doorstep delivery with live status updates from confirmation to drop-off.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payment System',
    desc: 'Pay effortlessly via encrypted Stripe checkout or Cash on Delivery at your door.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: ShoppingBasket,
    title: 'Browse & Add to Cart',
    desc: 'Explore local grocery stores, filter by category, or ask our AI assistant for meal ideas.',
  },
  {
    step: '02',
    icon: CreditCard,
    title: 'Checkout & Pay Securely',
    desc: 'Enter your delivery address and choose Cash on Delivery or instant Stripe payment.',
  },
  {
    step: '03',
    icon: PackageCheck,
    title: 'Track Live Delivery',
    desc: 'Store managers pack your order fresh and update delivery status until it arrives.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Nusrat Jahan',
    role: 'Home Chef, Chattogram',
    quote: 'The vegetables arrive crisp every morning, and the AI assistant helps me build my weekly menu in minutes.',
  },
  {
    name: 'Tanvir Ahmed',
    role: 'Working Professional',
    quote: 'Ordering from my neighborhood store with live status updates saves me hours every week.',
  },
  {
    name: 'Farhana Islam',
    role: 'Mother of Two',
    quote: 'Special offers on dairy and fruits are genuinely affordable, and Stripe checkout is super smooth.',
  },
];

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [offers, setOffers] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchData = async (attempt = 0) => {
      try {
        const [featuredRes, offersRes] = await Promise.all([
          api.get('/products?limit=8'),
          api.get('/products?discountedOnly=true&limit=4'),
        ]);
        if (!active) return;
        const featuredList = featuredRes.data.data || [];
        const offerList = offersRes.data.data || [];
        setProducts(Array.isArray(featuredList) ? featuredList : []);
        setOffers(Array.isArray(offerList) ? offerList : []);
        setLoading(false);
      } catch {
        if (!active) return;
        if (attempt < 2) {
          setTimeout(() => {
            if (active) void fetchData(attempt + 1);
          }, 1200);
          return;
        }
        setProducts([]);
        setOffers([]);
        setLoading(false);
      }
    };
    void fetchData();
    return () => {
      active = false;
    };
  }, []);

  const currentSlide = HERO_SLIDES[slide];

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. Hero Slider Section */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/10 bg-emerald-950 text-white shadow-xl dark:border-emerald-500/20">
        <div className="grid items-center gap-8 px-6 py-12 sm:px-12 lg:grid-cols-12 lg:py-16">
          <div className="relative z-10 space-y-6 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="space-y-5"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {currentSlide.badge}
                </span>

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
                  {currentSlide.title}{' '}
                  <span className="text-emerald-400">{currentSlide.highlight}</span>
                </h1>

                <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {currentSlide.desc}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={currentSlide.href}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
                  >
                    {currentSlide.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Explore All
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slider Controls */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                aria-label="Previous slide"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex gap-2">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      slide === idx ? 'w-7 bg-emerald-400' : 'w-2 bg-white/30 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative hidden h-80 overflow-hidden rounded-2xl border border-white/10 lg:col-span-5 lg:block">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="relative h-full w-full"
              >
                <Image
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/60 via-transparent to-transparent" />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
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
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:-translate-y-1 hover:border-emerald-600/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-400/40"
            >
              <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-2xl transition group-hover:scale-105 dark:bg-slate-800">
                {cat.emoji}
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{cat.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* 3. Featured Products (Dynamic) */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Fresh arrivals directly from verified local grocery stores
            </p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
            See catalog →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No products available right now.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Ensure your backend API is running and seeded with products.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </motion.section>

      {/* 4. Special Offers */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl border border-emerald-200/70 bg-emerald-50/60 p-6 sm:p-8 dark:border-emerald-500/20 dark:bg-emerald-950/20"
      >
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950">
              <Tag className="h-3.5 w-3.5" />
              Limited Time Deals
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              Special Offers
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Save more on discounted groceries from neighborhood stores
            </p>
          </div>
          <Link
            href="/products?discountedOnly=true"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            Shop Now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
            ))}
          </div>
        ) : offers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-300 bg-white/80 p-10 text-center dark:border-emerald-800 dark:bg-slate-900/60">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No active discount offers at the moment. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map((item) => {
              const finalPrice = item.discountedPrice || item.price;
              const discountPct = Math.round(((item.price - finalPrice) / item.price) * 100);
              return (
                <motion.div
                  key={item._id}
                  whileHover={{ y: -4 }}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      Save {discountPct}%
                    </span>
                  </div>
                  <div className="mt-3 flex flex-1 flex-col">
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {item.storeName}
                    </p>
                    <h3 className="mt-0.5 line-clamp-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                      {item.name}
                    </h3>
                    <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                      <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                        ৳{finalPrice}
                      </span>
                      <span className="text-xs text-slate-400 line-through">৳{item.price}</span>
                    </div>
                    <Link
                      href={`/products/${item._id}`}
                      className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-900 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                    >
                      Shop Now
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* 5. Why Choose GreenBasket? */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Why Choose GreenBasket?
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Built to make daily grocery shopping faster, fresher, and completely reliable
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {b.desc}
                </p>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* 6. Additional Section 1: How GreenBasket Works */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            How GreenBasket Works
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            From your kitchen list to doorstep delivery in three effortless steps
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="absolute right-5 top-5 text-3xl font-black text-slate-100 dark:text-slate-800">
                  {item.step}
                </span>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-900 text-white dark:bg-emerald-500 dark:text-slate-950">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* 7. Additional Section 2: Customer Testimonials */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4 }}
        className="space-y-6 pb-4"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Loved by Local Households
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Real feedback from customers ordering fresh groceries every day
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="mb-3 flex gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
