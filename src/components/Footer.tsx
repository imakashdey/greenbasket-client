import Link from 'next/link';
import { Leaf } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-emerald-100 dark:bg-emerald-500 dark:text-slate-950">
                <Leaf className="h-4 w-4" />
              </span>
              <span className="text-lg">
                Green<span className="text-emerald-700 dark:text-emerald-400">Basket</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Smart grocery marketplace connecting you with fresh local stores in Chattogram & beyond.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">Shop</h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/products" className="hover:text-emerald-700 dark:hover:text-emerald-400">All Products</Link></li>
              <li><Link href="/products?category=Vegetables" className="hover:text-emerald-700 dark:hover:text-emerald-400">Fresh Vegetables</Link></li>
              <li><Link href="/products?category=Fruits" className="hover:text-emerald-700 dark:hover:text-emerald-400">Organic Fruits</Link></li>
              <li><Link href="/products?category=Dairy" className="hover:text-emerald-700 dark:hover:text-emerald-400">Dairy & Eggs</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">Account</h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/login" className="hover:text-emerald-700 dark:hover:text-emerald-400">Sign In</Link></li>
              <li><Link href="/register" className="hover:text-emerald-700 dark:hover:text-emerald-400">Create Account</Link></li>
              <li><Link href="/cart" className="hover:text-emerald-700 dark:hover:text-emerald-400">My Cart</Link></li>
              <li><Link href="/profile" className="hover:text-emerald-700 dark:hover:text-emerald-400">Profile</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">Delivery & Support</h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li>Express 60-min Delivery</li>
              <li>Cash on Delivery & Stripe</li>
              <li>support@greenbasket.com</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-200/80 pt-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          © {new Date().getFullYear()} GreenBasket. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
