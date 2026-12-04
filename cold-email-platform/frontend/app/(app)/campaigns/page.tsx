'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, download } from '@/lib/api';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, Select, Skeleton, Table } from '@/components/ui';
import { ChevronLeft, ChevronRight, Download, Ellipsis, FileSpreadsheet, Plus, Search, Trash2 } from 'lucide-react';

const statuses = ['draft', 'pending', 'sending', 'sent', 'paused', 'cancelled', 'failed'];
type DeleteTarget = { id: string; name: string };

export default function Campaigns() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [menuId, setMenuId] = useState<string | null>(null);
  const { data, isLoading, isError, error } = useQuery({ queryKey: ['campaigns', search, status, page], queryFn: () => api<any>(`/api/campaigns?search=${encodeURIComponent(search)}&status=${status}&page=${page}&limit=20`) });
  const pages = data?.pages ?? 1;
  useEffect(() => { if (data && pages > 0 && page > pages) setPage(pages); }, [data, pages, page]);

  async function deleteCampaign(target: DeleteTarget) {
    setDeletingId(target.id);
    setDeleteError('');
    try {
      await api(`/api/campaigns/${target.id}`, { method: 'DELETE' });
      await queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      setDeleteTarget(null);
    } catch (requestError: any) {
      setDeleteError(requestError?.message || 'Could not delete campaign. Please try again.');
    } finally { setDeletingId(null); }
  }

  return <>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Manage</p><h1 className="page-heading mt-1">Campaigns</h1><p className="mt-2 text-sm text-slate-500">Build and monitor your email campaigns.</p></div>
      <Link href="/campaigns/new" className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"><Plus size={17}/>New campaign</Link>
    </div>
    {deleteError && <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{deleteError}</div>}
    {isError && <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{error instanceof Error ? error.message : 'Could not load campaigns.'}</div>}
    <Card className="mt-7 p-4 sm:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <label className="relative block w-full md:max-w-sm"><span className="sr-only">Search campaigns</span><Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Search campaigns..." className="pl-9"/></label>
        <label className="flex items-center gap-2 text-sm text-slate-500"><span className="whitespace-nowrap">Status</span><Select value={status} onChange={event => { setStatus(event.target.value); setPage(1); }} className="min-w-36"><option value="">All statuses</option>{statuses.map(item => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</Select></label>
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Filter by campaign status">
        {[['', 'All'], ...statuses.map(item => [item, item[0].toUpperCase() + item.slice(1)])].map(([value, label]) => <button key={value} type="button" onClick={() => { setStatus(value); setPage(1); }} aria-pressed={status === value} className={`focus-ring shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${status === value ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300' : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'}`}>{label}</button>)}
      </div>
    </Card>
    <div className="mt-5">
      {isLoading ? <Card className="space-y-4 p-5"><Skeleton className="h-10"/><Skeleton className="h-10"/><Skeleton className="h-10"/></Card> : data?.items?.length ? <Table>
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950"><tr><th className="px-5 py-3.5 font-medium">Campaign</th><th className="px-4 py-3.5 font-medium">Status</th><th className="px-4 py-3.5 font-medium">Sent / Failed / Total</th><th className="px-4 py-3.5 font-medium">Created</th><th className="px-4 py-3.5"/></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{data.items.map((campaign: any) => <tr key={campaign._id} className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
          <td className="px-5 py-4"><Link href={`/campaigns/${campaign._id}`} className="focus-ring rounded font-medium hover:text-indigo-600 dark:hover:text-indigo-400">{campaign.name}</Link></td>
          <td className="px-4 py-4"><Badge status={campaign.status}>{campaign.status}</Badge></td>
          <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{campaign.counts?.sent || 0} / {campaign.counts?.failed || 0} / {campaign.counts?.total || 0}</td>
          <td className="px-4 py-4 text-slate-500">{campaign.createdAt ? new Date(campaign.createdAt).toLocaleDateString() : '—'}</td>
          <td className="px-4 py-4 text-right"><div className="relative inline-block text-left">
            <button type="button" aria-label={`Actions for ${campaign.name}`} aria-haspopup="menu" aria-expanded={menuId === campaign._id} onClick={() => setMenuId(menuId === campaign._id ? null : campaign._id)} className="focus-ring rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Ellipsis size={18}/></button>
            {menuId === campaign._id && <div role="menu" className="absolute right-0 z-10 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <Link role="menuitem" href={`/campaigns/${campaign._id}`} onClick={() => setMenuId(null)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800">Open campaign<ChevronRight size={14} className="ml-auto"/></Link>
              <button role="menuitem" type="button" onClick={() => { setMenuId(null); void download(`/api/campaigns/${campaign._id}/export/recipients`, `${campaign.name}-recipients.csv`); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><Download size={15}/>Export recipients</button>
              <button role="menuitem" type="button" onClick={() => { setMenuId(null); void download(`/api/campaigns/${campaign._id}/export/report`, `${campaign.name}-report.csv`); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><FileSpreadsheet size={15}/>Export report</button>
              <button role="menuitem" type="button" disabled={campaign.status === 'pending' || campaign.status === 'sending' || deletingId === campaign._id} onClick={() => { setMenuId(null); setDeleteTarget({ id: campaign._id, name: campaign.name }); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-40 dark:hover:bg-red-950/50"><Trash2 size={15}/>Delete</button>
            </div>}
          </div></td>
        </tr>)}</tbody>
      </Table> : !isError && <EmptyState title="No campaigns found" description={search || status ? 'Try adjusting your search or filters.' : 'Create your first campaign to get started.'} action={!search && !status ? <Link href="/campaigns/new" className="focus-ring inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"><Plus size={16}/>New campaign</Link> : undefined}/>}
    </div>
    {!isLoading && data?.items?.length > 0 && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
      <span>Page {page} of {pages}</span>
      <div className="flex gap-2"><Button variant="secondary" disabled={page === 1} onClick={() => setPage(current => current - 1)}><ChevronLeft size={16}/>Previous</Button><Button variant="secondary" disabled={page >= pages} onClick={() => setPage(current => current + 1)}>Next<ChevronRight size={16}/></Button></div>
    </div>}
    <ConfirmDialog open={deleteTarget !== null} title="Delete campaign?" description={`This will permanently delete ${deleteTarget?.name ?? 'this campaign'}. This action cannot be undone.`} confirmLabel="Delete campaign" loading={deletingId !== null} onCancel={() => setDeleteTarget(null)} onConfirm={() => { if (deleteTarget) void deleteCampaign(deleteTarget); }}/>
  </>;
}
