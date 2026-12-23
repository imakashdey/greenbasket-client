import Link from 'next/link';
import { Ban, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
        <Ban className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
        Payment Cancelled
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Your payment was cancelled. Your order has not been paid yet—you can retry from your orders or return to the shop.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
        <Link
          href="/dashboard/customer"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
        >
          <ShoppingBag className="h-4 w-4" />
          My Orders
        </Link>
      </div>
    </div>
  );
}
