'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import { useCart } from '@/context/CartContext';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { clearCart } = useCart();

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying your Stripe payment...');
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    const verify = async () => {
      if (!sessionId) {
        setStatus('error');
        setMessage('Missing Stripe session ID.');
        return;
      }
      try {
        const res = await api.post('/payments/verify', { sessionId });
        const order = res.data.data;
        setOrderNumber(order?.orderNumber || '');
        await clearCart();
        setStatus('success');
        setMessage('Payment verified! Your order is now confirmed.');
      } catch {
        setStatus('error');
        setMessage('Unable to verify payment. Please contact support if you were charged.');
      }
    };
    void verify();
  }, [sessionId, clearCart]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      {status === 'verifying' && (
        <>
          <Loader2 className="mb-4 h-12 w-12 animate-spin text-emerald-700 dark:text-emerald-400" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Confirming Payment</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{message}</p>
        </>
      )}

      {status === 'success' && (
        <>
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            Payment Successful!
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{message}</p>
          {orderNumber && (
            <p className="mt-3 rounded-xl bg-slate-100 px-4 py-2 font-mono text-sm font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              Order #{orderNumber}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/customer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950"
            >
              View My Orders
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/products"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Continue Shopping
            </Link>
          </div>
        </>
      )}

      {status === 'error' && (
        <>
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <XCircle className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Verification Failed
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{message}</p>
          <Link
            href="/dashboard/customer"
            className="mt-6 rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
          >
            Go to My Orders
          </Link>
        </>
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-20 text-center text-sm text-slate-500">
          Loading payment status...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
