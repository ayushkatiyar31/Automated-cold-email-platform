'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

type GmailStatusData = { gmail: { connected: boolean; email: string | null } };

export default function GmailStatus({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<GmailStatusData>();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api<GmailStatusData>('/api/gmail/status')
      .then(setStatus)
      .catch(() => setStatus(undefined))
      .finally(() => setLoading(false));
  }, []);

  const connected = status?.gmail.connected;
  const email = status?.gmail.email;
  if (compact) return <Link href="/settings" title={connected && email ? email : undefined} className={`focus-ring inline-flex max-w-[190px] items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition-colors ${connected ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300' : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
    <span className={`h-2 w-2 shrink-0 rounded-full ${loading ? 'animate-pulse bg-slate-400' : connected ? 'bg-emerald-500' : 'bg-slate-400'}`}/>
    <span className="truncate">{loading ? 'Checking Gmail' : connected ? 'Gmail connected' : 'Gmail not connected'}</span>
  </Link>;

  return <section className={`rounded-card border p-5 shadow-card ${connected ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/50' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 font-semibold"><span className={`h-2.5 w-2.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-slate-400'}`}/>{connected ? 'Gmail account connected' : 'No Gmail account connected'}</div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{connected ? email : 'Connect Gmail to send campaigns from your account.'}</p>
      </div>
      <Link href="/settings" className="focus-ring shrink-0 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-medium text-indigo-700 dark:border-indigo-900 dark:bg-slate-900 dark:text-indigo-300">{connected ? 'Manage' : 'Connect Gmail'}</Link>
    </div>
  </section>;
}
