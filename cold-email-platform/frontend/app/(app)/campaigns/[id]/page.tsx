'use client';
import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, download } from '@/lib/api';
import { Badge, Button, Card, EmptyState, ProgressBar, Select, Skeleton, Table } from '@/components/ui';
import { AlertCircle, Download, Pause, Play, RotateCcw, Square, Users } from 'lucide-react';

export default function CampaignDetail() {
  const params = useParams();
  const id = String(params.id);
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');
  const campaign = useQuery({ queryKey: ['campaign', id], queryFn: () => api<any>(`/api/campaigns/${id}`), refetchInterval: 3000 });
  const recipients = useQuery({ queryKey: ['campaign-recipients', id, status], queryFn: () => api<any>(`/api/recipients?campaignId=${id}&status=${status}&limit=100`) });
  const action = useMutation({ mutationFn: (name: string) => api(`/api/campaigns/${id}/${name}`, { method: 'POST' }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaign', id] }) });
  const c = campaign.data?.campaign;
  const counts = c?.counts || { total: 0, pending: 0, sending: 0, sent: 0, failed: 0, skipped: 0 };
  const total = counts.total || 1;
  const complete = Math.round(((counts.sent + counts.failed + counts.skipped) / total) * 100);
  const actions = [
    { key: 'pause', label: 'Pause', Icon: Pause },
    { key: 'resume', label: 'Resume', Icon: Play },
    { key: 'cancel', label: 'Cancel', Icon: Square },
    { key: 'retry-failed', label: 'Retry failed', Icon: RotateCcw }
  ];

  if (campaign.isLoading) return <div className="space-y-5"><Skeleton className="h-10 w-64"/><Card className="space-y-5 p-6"><Skeleton className="h-4 w-32"/><Skeleton className="h-3"/><div className="grid gap-3 sm:grid-cols-3"><Skeleton className="h-24"/><Skeleton className="h-24"/><Skeleton className="h-24"/></div></Card></div>;
  if (campaign.isError) return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{campaign.error instanceof Error ? campaign.error.message : 'Could not load this campaign.'}</div>;
  if (!c) return <EmptyState title="Campaign not found" description="This campaign may have been deleted or is no longer available."/>;

  return <>
    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
      <div className="min-w-0"><div className="flex flex-wrap items-center gap-3"><h1 className="page-heading break-words">{c.name}</h1><Badge status={c.status}>{c.status}</Badge></div>
        {c.pauseReason&&<p className="mt-2 inline-flex items-center gap-1.5 text-sm text-amber-700 dark:text-amber-300"><AlertCircle size={15}/>{c.pauseReason}</p>}
        {!c.pauseReason&&<p className="mt-2 text-sm text-slate-500">Campaign performance and recipient activity.</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map(({key,label,Icon})=><Button key={key} variant={key==='cancel'?'danger':'secondary'} loading={action.isPending&&action.variables===key} disabled={action.isPending} onClick={()=>action.mutate(key)}><Icon size={15}/>{label}</Button>)}
      </div>
    </div>
    {action.isError&&<div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{action.error instanceof Error?action.error.message:'Campaign action could not be completed.'}</div>}
    <Card className="mt-7 p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="font-semibold">Campaign progress</h2><p className="mt-1 text-sm text-slate-500">{counts.sent+counts.failed+counts.skipped} of {counts.total} recipients processed</p></div><span className="text-2xl font-semibold text-indigo-600 dark:text-indigo-400">{complete}%</span></div>
      <ProgressBar value={complete} className="mt-4 h-3"/>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/60"><p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Sent</p><p className="mt-2 text-3xl font-semibold text-emerald-800 dark:text-emerald-200">{counts.sent}</p></div>
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/60"><p className="text-sm font-medium text-red-700 dark:text-red-300">Failed</p><p className="mt-2 text-3xl font-semibold text-red-800 dark:text-red-200">{counts.failed}</p></div>
        <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/60"><p className="text-sm font-medium text-amber-700 dark:text-amber-300">Pending</p><p className="mt-2 text-3xl font-semibold text-amber-800 dark:text-amber-200">{campaign.data?.remainingCount??counts.pending+counts.sending}</p></div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" onClick={()=>download(`/api/campaigns/${id}/export/recipients`,`${c.name}-recipients.csv`)}><Download size={15}/>Download recipients</Button>
        <Button type="button" variant="secondary" onClick={()=>download(`/api/campaigns/${id}/export/report`,`${c.name}-report.csv`)}><Download size={15}/>Download report</Button>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Remaining</p><p className="mt-1 text-lg font-semibold">{campaign.data?.remainingCount??counts.pending+counts.sending}</p></div>
        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Expected finish</p><p className="mt-1 text-sm font-semibold">{campaign.data?.expectedFinishAt?new Date(campaign.data.expectedFinishAt).toLocaleString():'—'}</p></div>
      </div>
      {c.pauseReason==='waiting for quota'&&c.quotaResumeAt&&<p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">Waiting for quota until {new Date(c.quotaResumeAt).toLocaleString()}. The campaign will resume automatically.</p>}
    </Card>
    <section className="mt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-semibold">Recipients</h2><p className="mt-1 text-sm text-slate-500">Review delivery status and recipient errors.</p></div><label className="flex items-center gap-2 text-sm text-slate-500"><Users size={16}/><span className="sr-only">Filter recipients by status</span><Select value={status} onChange={event=>setStatus(event.target.value)}><option value="">All statuses</option>{['pending','sending','sent','failed','skipped'].map(item=><option key={item} value={item}>{item[0].toUpperCase()+item.slice(1)}</option>)}</Select></label></div>
      {recipients.isError&&<p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{recipients.error instanceof Error?recipients.error.message:'Could not load recipients.'}</p>}
      {recipients.isLoading&&!recipients.data?<Card className="space-y-3 p-5"><Skeleton className="h-9"/><Skeleton className="h-9"/><Skeleton className="h-9"/></Card>:recipients.data?.items?.length?<Table>
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950"><tr><th className="px-4 py-3.5 font-medium">Recipient</th><th className="px-4 py-3.5 font-medium">Status</th><th className="px-4 py-3.5 font-medium">Error</th></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{recipients.data.items.map((recipient:any)=><tr key={recipient._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40"><td className="px-4 py-3.5"><div className="font-medium">{recipient.email}</div><div className="mt-0.5 text-xs text-slate-500">{recipient.name}</div></td><td className="px-4 py-3.5"><Badge status={recipient.status}>{recipient.status}</Badge></td><td className="max-w-xs px-4 py-3.5 text-sm text-red-600 dark:text-red-400">{recipient.error||'—'}</td></tr>)}</tbody>
      </Table>:!recipients.isError&&<EmptyState title="No recipients found" description="No recipients match this status filter."/>}
    </section>
  </>;
}
