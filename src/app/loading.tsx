import { Leaf } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 px-4">
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-900 text-emerald-100 shadow-lg dark:bg-emerald-500 dark:text-slate-950">
        <Leaf className="h-7 w-7 animate-pulse" />
        <span className="absolute -inset-1.5 animate-ping rounded-2xl border border-emerald-500/40" />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Loading GreenBasket...
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Preparing fresh groceries from local stores
        </p>
      </div>
    </div>
  );
}
