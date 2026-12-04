'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, Modal, Skeleton, Textarea } from '@/components/ui';
import { FileText, Plus, Star, Trash2 } from 'lucide-react';

type Template = { _id:string; name:string; subject:string; body:string; resumeLink?:string; isDefault:boolean };
const blank = { name:'', subject:'', body:'', resumeLink:'', isDefault:false };
export default function Templates() {
  const queryClient = useQueryClient();
  const [form,setForm] = useState<any>(blank);
  const [editing,setEditing] = useState<string|null>(null);
  const [open,setOpen] = useState(false);
  const [deleteTarget,setDeleteTarget] = useState<Template|null>(null);
  const [pageError,setPageError] = useState('');
  const [deleting,setDeleting] = useState(false);
  const {data,isLoading,isError,error} = useQuery({queryKey:['templates'],queryFn:()=>api<{items:Template[]}>('/api/templates')});
  const save = useMutation({
    mutationFn:()=>api(editing?`/api/templates/${editing}`:'/api/templates',{method:editing?'PATCH':'POST',body:JSON.stringify(form)}),
    onSuccess:()=>{queryClient.invalidateQueries({queryKey:['templates']});setOpen(false);setEditing(null);setForm(blank);}
  });
  function edit(template:Template) { setEditing(template._id);setForm({name:template.name,subject:template.subject,body:template.body,resumeLink:template.resumeLink??'',isDefault:template.isDefault});setOpen(true); }
  async function remove() {
    if(!deleteTarget)return;
    setDeleting(true);setPageError('');
    try { await api(`/api/templates/${deleteTarget._id}`,{method:'DELETE'});await queryClient.invalidateQueries({queryKey:['templates']});setDeleteTarget(null); }
    catch(requestError) { setPageError(requestError instanceof Error?requestError.message:'Could not delete this template.'); }
    finally { setDeleting(false); }
  }
  async function setDefault(id:string) {
    setPageError('');
    try { await api(`/api/templates/${id}`,{method:'PATCH',body:JSON.stringify({isDefault:true})});await queryClient.invalidateQueries({queryKey:['templates']}); }
    catch(requestError) { setPageError(requestError instanceof Error?requestError.message:'Could not update the default template.'); }
  }

  return <>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Your library</p><h1 className="page-heading mt-1">Templates</h1><p className="mt-2 text-sm text-slate-500">Reuse your best-performing email copy.</p></div><Button onClick={()=>{setEditing(null);setForm(blank);save.reset();setOpen(true);}}><Plus size={17}/>New template</Button></div>
    {pageError&&<div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{pageError}</div>}
    {isError&&<div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{error instanceof Error?error.message:'Could not load templates.'}</div>}
    {isLoading?<div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[1,2,3].map(key=><Card key={key} className="space-y-4 p-5"><Skeleton className="h-5 w-1/2"/><Skeleton className="h-4 w-3/4"/><Skeleton className="h-24"/><Skeleton className="h-8 w-1/3"/></Card>)}</div>
      :data?.items?.length?<div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data.items.map(template=><Card key={template._id} className="flex flex-col p-5 transition-shadow hover:shadow-lg">
        <div className="flex items-start justify-between gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"><FileText size={19}/></span>{template.isDefault&&<Badge status="running"><span className="inline-flex items-center gap-1"><Star size={12} fill="currentColor"/>Default</span></Badge>}</div>
        <h2 className="mt-4 text-base font-semibold">{template.name}</h2><p className="mt-2 line-clamp-1 text-sm font-medium text-slate-700 dark:text-slate-200">{template.subject}</p><p className="mt-2 line-clamp-4 min-h-20 whitespace-pre-wrap text-sm leading-6 text-slate-500">{template.body}</p>
        {template.resumeLink&&<p className="mt-3 truncate text-xs text-slate-400" title={template.resumeLink}>{template.resumeLink}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Button variant="secondary" onClick={()=>{save.reset();edit(template);}}>Edit</Button>
          {!template.isDefault&&<Button variant="ghost" onClick={()=>void setDefault(template._id)}><Star size={15}/>Set default</Button>}
          <button type="button" aria-label={`Delete ${template.name}`} onClick={()=>setDeleteTarget(template)} className="focus-ring ml-auto rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"><Trash2 size={16}/></button>
        </div>
      </Card>)}</div>:!isError&&<div className="mt-7"><EmptyState title="No saved templates" description="Create a reusable message to speed up your next campaign." action={<Button onClick={()=>{setEditing(null);setForm(blank);setOpen(true);}}><Plus size={16}/>Create your first template</Button>}/></div>}
    <Modal open={open} onClose={()=>setOpen(false)} title={editing?'Edit template':'New template'} className="max-w-2xl">
      <form onSubmit={event=>{event.preventDefault();save.mutate();}} className="space-y-4">
        <label className="block text-sm font-medium">Name<Input required value={form.name} onChange={event=>setForm({...form,name:event.target.value})} className="mt-1.5"/></label>
        <label className="block text-sm font-medium">Subject<Input required value={form.subject} onChange={event=>setForm({...form,subject:event.target.value})} className="mt-1.5"/></label>
        <label className="block text-sm font-medium">Message<Textarea required rows={8} value={form.body} onChange={event=>setForm({...form,body:event.target.value})} className="mt-1.5"/></label>
        <label className="block text-sm font-medium">Resume link<Input type="url" value={form.resumeLink} onChange={event=>setForm({...form,resumeLink:event.target.value})} className="mt-1.5"/></label>
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><input type="checkbox" checked={form.isDefault} onChange={event=>setForm({...form,isDefault:event.target.checked})} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"/>Set as default template</label>
        {save.error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{String((save.error as Error).message)}</p>}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><Button type="button" variant="secondary" onClick={()=>setOpen(false)}>Cancel</Button><Button type="submit" loading={save.isPending}>Save template</Button></div>
      </form>
    </Modal>
    <ConfirmDialog open={deleteTarget!==null} title="Delete template?" description={`This will permanently delete “${deleteTarget?.name??'this template'}”.`} confirmLabel="Delete template" loading={deleting} onCancel={()=>setDeleteTarget(null)} onConfirm={()=>void remove()}/>
  </>;
}
