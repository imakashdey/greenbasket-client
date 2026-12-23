import Link from 'next/link';
import { XCircle, RefreshCw, Home } from 'lucide-react';

export default function PaymentFailPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400">
        <XCircle className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
        Payment Failed
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Unfortunately, your payment could not be processed. Please try again or choose Cash on Delivery.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950"
        >
          <RefreshCw className="h-4 w-4" />
          Retry Checkout
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
        >
          <Home className="h-4 w-4" />
          Home
        </Link>
      </div>
    </div>
  );
}
