import Link from 'next/link';
import { Leaf, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-emerald-100 dark:bg-emerald-500 dark:text-slate-950">
                <Leaf className="h-5 w-5" />
              </span>
              <span className="text-lg">
                Green<span className="text-emerald-700 dark:text-emerald-400">Basket</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Smart grocery marketplace connecting households with verified local stores for farm-fresh produce and 60-minute delivery.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.3l.7-3H13v-1.5c0-.28.22-.5.5-.5z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                  <rect width="18" height="18" x="3" y="3" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81zM10 15V9l5.2 3-5.2 3z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-3.5 text-sm font-semibold text-slate-900 dark:text-slate-100">Shop</h4>
            <ul className="space-y-2.5 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/products" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">All Products</Link></li>
              <li><Link href="/products?category=Vegetables" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">Fresh Vegetables</Link></li>
              <li><Link href="/products?category=Fruits" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">Organic Fruits</Link></li>
              <li><Link href="/products?category=Dairy" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">Dairy & Eggs</Link></li>
              <li><Link href="/products?discountedOnly=true" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">Special Offers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3.5 text-sm font-semibold text-slate-900 dark:text-slate-100">Account</h4>
            <ul className="space-y-2.5 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/login" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">Login</Link></li>
              <li><Link href="/register" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">Create Account</Link></li>
              <li><Link href="/cart" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">My Cart</Link></li>
              <li><Link href="/profile" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3.5 text-sm font-semibold text-slate-900 dark:text-slate-100">Contact & Support</h4>
            <ul className="space-y-2.5 text-sm text-slate-500 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>GEC Circle, Chattogram, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>support@greenbasket.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} GreenBasket. All rights reserved.</p>
          <p>Secure payments via Stripe & Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
