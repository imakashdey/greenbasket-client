'use client';

import { useEffect, useRef, useState } from 'react';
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
import { useCart } from '@/context/CartContext';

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
  {
    name: 'Vegetables',
    desc: 'Farm-fresh greens',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&q=80',
  },
  {
    name: 'Fruits',
    desc: 'Seasonal & organic',
    image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=600&q=80',
  },
  {
    name: 'Dairy',
    desc: 'Milk, cheese & eggs',
    image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&q=80',
  },
  {
    name: 'Meat',
    desc: 'Halal & chilled',
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&q=80',
  },
  {
    name: 'Bakery',
    desc: 'Warm daily bakes',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80',
  },
  {
    name: 'Beverages',
    desc: 'Juices & teas',
    image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=600&q=80',
  },
  {
    name: 'Grains',
    desc: 'Rice & pantry',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80',
  },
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
  const { addToCart } = useCart();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [slide, setSlide] = useState(0);
  const [catStart, setCatStart] = useState(0);
  const [catPaused, setCatPaused] = useState(false);
  const [newIdx, setNewIdx] = useState(0);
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
    if (catPaused) return;
    const timer = setInterval(() => {
      setCatStart((c) => (c + 1) % CATEGORIES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [catPaused]);

  useEffect(() => {
    if (products.length <= 1) return;
    const timer = setInterval(() => {
      setNewIdx((n) => (n + 1) % Math.min(products.length, 4));
    }, 4200);
    return () => clearInterval(timer);
  }, [products.length]);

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

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.playbackRate = 0.65;
    }
  }, []);

  const handleVideoLoaded = () => {
    const video = videoRef.current;
    if (video) {
      video.playbackRate = 0.65;
    }
  };

  const handleVideoTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration || Number.isNaN(video.duration)) return;
    const cutoff = Math.max(video.duration - 2.2, video.duration * 0.72);
    if (video.currentTime >= cutoff) {
      video.currentTime = 0;
      void video.play();
    }
  };

  const currentSlide = HERO_SLIDES[slide];

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. Hero Slider Section */}
      <section className="relative min-h-[28rem] overflow-hidden rounded-3xl border border-emerald-900/15 bg-black text-white shadow-2xl sm:min-h-[34rem] dark:border-white/10">
        <video
          ref={videoRef}
          src="/videos/hero-grocery.mp4"
          autoPlay
          muted
          playsInline
          onLoadedMetadata={handleVideoLoaded}
          onTimeUpdate={handleVideoTimeUpdate}
          poster={currentSlide.image}
          className="absolute inset-0 h-full w-full scale-[1.03] object-cover brightness-105 contrast-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-black/65" />

        <div className="relative z-10 flex min-h-[28rem] flex-col items-center justify-between px-6 py-10 text-center sm:min-h-[34rem] sm:px-12 sm:py-14">
          <div />

          <div className="mx-auto max-w-3xl space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide}
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.98 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col items-center space-y-5"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-black/45 px-4 py-1.5 text-xs font-semibold text-emerald-300 shadow-sm backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5" />
                  {currentSlide.badge}
                </span>

                <h1 className="text-3xl font-extrabold tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-5xl lg:text-6xl">
                  {currentSlide.title}{' '}
                  <span className="text-emerald-400">{currentSlide.highlight}</span>
                </h1>

                <p className="max-w-2xl text-sm leading-relaxed text-slate-100 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)] sm:text-base">
                  {currentSlide.desc}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    href={currentSlide.href}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:scale-[1.02] hover:bg-emerald-300"
                  >
                    {currentSlide.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-black/40 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/15"
                  >
                    Explore All
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Centered Dynamic Slider Controls */}
          <div className="mt-8 flex items-center justify-center">
            <div className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-black/50 px-3.5 py-2 shadow-xl backdrop-blur-md">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-emerald-400 hover:text-slate-950"
              >
                <ChevronLeft className="h-4 w-4" />
              </motion.button>

              <div className="flex items-center gap-2 px-1">
                {HERO_SLIDES.map((s, idx) => {
                  const isActive = slide === idx;
                  return (
                    <button
                      key={s.badge}
                      onClick={() => setSlide(idx)}
                      aria-label={`Go to slide ${idx + 1}: ${s.badge}`}
                      className={`relative h-2.5 overflow-hidden rounded-full transition-all duration-300 ${
                        isActive ? 'w-10 bg-white/25' : 'w-2.5 bg-white/40 hover:bg-white/70'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          key={`progress-${slide}`}
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 5.5, ease: 'linear' }}
                          className="absolute inset-y-0 left-0 rounded-full bg-emerald-400"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <span className="hidden px-1 font-mono text-[11px] font-semibold text-white/80 sm:inline">
                0{slide + 1} / 0{HERO_SLIDES.length}
              </span>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-emerald-400 hover:text-slate-950"
              >
                <ChevronRight className="h-4 w-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category Slider + Dynamic New Arrivals */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4 }}
        className="grid gap-6 lg:grid-cols-12"
      >
        {/* Left: Rotating Category Photo Slider */}
        <div
          onMouseEnter={() => setCatPaused(true)}
          onMouseLeave={() => setCatPaused(false)}
          className="flex flex-col justify-between space-y-5 rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-white/10 dark:bg-zinc-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Shop by Category
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                Click any category to explore fresh store items
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCatStart((c) => (c - 1 + CATEGORIES.length) % CATEGORIES.length)}
                aria-label="Previous category"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-emerald-900 hover:text-white dark:border-white/10 dark:text-zinc-300 dark:hover:bg-emerald-500 dark:hover:text-black"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCatStart((c) => (c + 1) % CATEGORIES.length)}
                aria-label="Next category"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-emerald-900 hover:text-white dark:border-white/10 dark:text-zinc-300 dark:hover:bg-emerald-500 dark:hover:text-black"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((offset) => {
              const cat = CATEGORIES[(catStart + offset) % CATEGORIES.length];
              return (
                <motion.div
                  key={`${cat.name}-${catStart}`}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: offset * 0.05 }}
                >
                  <Link
                    href={`/products?category=${encodeURIComponent(cat.name)}`}
                    className="group relative block h-52 overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10"
                  >
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="text-base font-bold tracking-tight">{cat.name}</p>
                      <p className="text-xs text-slate-200">{cat.desc}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/10">
            <div className="flex gap-1.5">
              {CATEGORIES.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setCatStart(idx)}
                  aria-label={`Select ${c.name}`}
                  className={`h-1.5 rounded-full transition-all ${
                    catStart === idx
                      ? 'w-6 bg-emerald-600 dark:bg-emerald-400'
                      : 'w-2 bg-slate-300 dark:bg-zinc-700'
                  }`}
                />
              ))}
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              View all categories →
            </Link>
          </div>
        </div>

        {/* Right: Dynamic New Arrivals Spotlight */}
        <div className="flex flex-col justify-between rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950 via-emerald-900 to-black p-6 text-white shadow-xl lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
              <Sparkles className="h-3 w-3" />
              New Arrival
            </span>
            {products.length > 1 && (
              <div className="flex gap-1">
                {products.slice(0, 4).map((p, idx) => (
                  <button
                    key={p._id}
                    type="button"
                    onClick={() => setNewIdx(idx)}
                    aria-label={`View new product ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      newIdx === idx ? 'w-5 bg-emerald-400' : 'w-1.5 bg-white/30'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {loading ? (
            <div className="my-6 h-48 animate-pulse rounded-2xl bg-white/10" />
          ) : products.length === 0 ? (
            <div className="my-8 text-center text-sm text-emerald-100/70">
              Fresh products will appear here as stores add them.
            </div>
          ) : (
            (() => {
              const latest = products[newIdx % Math.min(products.length, 4)];
              const finalP = latest.discountedPrice || latest.price;
              const hasDisc = Boolean(latest.discountedPrice && latest.discountedPrice < latest.price);
              return (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={latest._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                    className="mt-4 flex flex-1 flex-col justify-between space-y-4"
                  >
                    <Link
                      href={`/products/${latest._id}`}
                      className="group relative block h-44 overflow-hidden rounded-2xl border border-white/15 bg-black/30"
                    >
                      <Image
                        src={latest.imageUrl}
                        alt={latest.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    </Link>

                    <div>
                      <p className="text-xs font-medium text-emerald-300">
                        {latest.category} · {latest.storeName}
                      </p>
                      <Link
                        href={`/products/${latest._id}`}
                        className="mt-0.5 line-clamp-1 text-lg font-bold text-white hover:text-emerald-300"
                      >
                        {latest.name}
                      </Link>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="tabular-nums">
                          <span className="text-xl font-extrabold text-emerald-400">৳{finalP}</span>
                          {hasDisc && (
                            <span className="ml-2 text-xs text-slate-300 line-through">
                              ৳{latest.price}
                            </span>
                          )}
                          <span className="ml-1.5 text-xs text-slate-300">/ {latest.unit}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void addToCart(latest._id, 1)}
                          disabled={latest.stock < 1}
                          className="rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-40"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              );
            })()
          )}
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
