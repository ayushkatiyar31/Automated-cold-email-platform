'use client';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Badge, Card, EmptyState, Skeleton, Table } from '@/components/ui';
import { Activity, ArrowRight, Mail, Plus, Send, Users } from 'lucide-react';

export default function Dashboard() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ['campaigns'], queryFn: () => api<any>('/api/campaigns') });
  const list = data?.items ?? [];
  const cards = [
    { name: 'Total campaigns', value: list.length, Icon: Mail, tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300' },
    { name: 'Emails sent', value: list.reduce((n: number, c: any) => n + (c.counts?.sent || 0), 0), Icon: Send, tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300' },
    { name: 'Failed', value: list.reduce((n: number, c: any) => n + (c.counts?.failed || 0), 0), Icon: Users, tone: 'bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-300' },
    { name: 'Running', value: list.filter((c: any) => c.status === 'sending' || c.status === 'pending').length, Icon: Activity, tone: 'bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300' }
  ];
  return <>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Overview</p><h1 className="page-heading mt-1">Dashboard</h1><p className="mt-2 text-sm text-slate-500">A quick look at how your campaigns are doing.</p></div>
      <Link href="/campaigns/new" className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"><Plus size={17}/>New campaign</Link>
    </div>
    {isError && <div role="alert" className="mt-6"><Card className="border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{error instanceof Error ? error.message : 'Could not load dashboard data.'}</Card></div>}
    <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ name, value, Icon, tone }) => <Card key={name} className="p-5">
        <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{name}</span><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon size={19}/></span></div>
        {isLoading ? <Skeleton className="mt-4 h-8 w-20"/> : <div className="mt-4 text-3xl font-semibold tracking-tight">{value}</div>}
      </Card>)}
    </div>
    <section className="mt-8">
      <div className="mb-4 flex items-center justify-between"><div><h2 className="text-lg font-semibold">Recent campaigns</h2><p className="mt-1 text-sm text-slate-500">Your latest campaign activity</p></div><Link href="/campaigns" className="focus-ring inline-flex items-center gap-1 rounded text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">View all<ArrowRight size={15}/></Link></div>
      {isLoading ? <Card className="space-y-4 p-5"><Skeleton className="h-10"/><Skeleton className="h-10"/><Skeleton className="h-10"/></Card> : list.length ? <Table>
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950"><tr><th className="px-5 py-3.5 font-medium">Campaign</th><th className="px-5 py-3.5 font-medium">Status</th><th className="px-5 py-3.5 font-medium">Sent</th><th className="px-5 py-3.5 font-medium">Created</th><th className="px-5 py-3.5"/></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{list.slice(0, 5).map((campaign: any) => <tr key={campaign._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
          <td className="px-5 py-4 font-medium">{campaign.name}</td><td className="px-5 py-4"><Badge status={campaign.status}>{campaign.status}</Badge></td><td className="px-5 py-4 text-slate-600 dark:text-slate-300">{campaign.counts?.sent || 0}</td><td className="px-5 py-4 text-slate-500">{campaign.createdAt ? new Date(campaign.createdAt).toLocaleDateString() : '—'}</td><td className="px-5 py-4 text-right"><Link href={`/campaigns/${campaign._id}`} className="focus-ring rounded text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">Open</Link></td>
        </tr>)}</tbody>
      </Table> : !isError && <EmptyState title="No campaigns yet" description="Create your first campaign to start reaching your audience." action={<Link href="/campaigns/new" className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"><Plus size={16}/>New campaign</Link>}/>}
    </section>
  </>;
}
