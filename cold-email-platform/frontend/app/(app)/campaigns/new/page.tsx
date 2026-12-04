'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, ProgressBar, Select, Skeleton, Table, Textarea } from '@/components/ui';
import { Check, CloudUpload, FileText, Mail, Send, Users } from 'lucide-react';
type SavedTemplate = { _id:string; name:string; subject:string; body:string; resumeLink?:string; isDefault:boolean };
export default function NewCampaign(){
 const router=useRouter();const [step,setStep]=useState(0);const [campaign,setCampaign]=useState<any>(null);const [name,setName]=useState('New campaign');const [subject,setSubject]=useState('');const [body,setBody]=useState('');const [resumeLink,setResumeLink]=useState('');const [optOut,setOptOut]=useState(false);const [selectedTemplateId,setSelectedTemplateId]=useState('');const [templates,setTemplates]=useState<SavedTemplate[]>([]);const [templatesLoaded,setTemplatesLoaded]=useState(false);const [templateError,setTemplateError]=useState('');const [uploading,setUploading]=useState(false);const [savingCompose,setSavingCompose]=useState(false);const [stepError,setStepError]=useState('');const [selectedFile,setSelectedFile]=useState<File|null>(null);const [uploadRecord,setUploadRecord]=useState<any>(null);const [statusError,setStatusError]=useState('');const [workerAlive,setWorkerAlive]=useState<boolean|null>(null);const [dragOver,setDragOver]=useState(false);const [confirmLaunch,setConfirmLaunch]=useState(false);const steps=['Upload','Review recipients','Compose','Connect Gmail','Confirm'];
 async function create(){if(!campaign){const {campaign:c}=await api<any>('/api/campaigns',{method:'POST',body:JSON.stringify({name,subject:'Draft subject',body:'Draft message',includeResumeLink:true})});setCampaign(c);}return campaign;}
 async function upload(file:File){setSelectedFile(file);setStatusError('');setUploading(true);
 try {let currentCampaign=campaign;if(!currentCampaign){const {campaign:c}=await api<any>('/api/campaigns',{method:'POST',body:JSON.stringify({name,subject:'Draft subject',body:'Draft message',includeResumeLink:true})});currentCampaign=c;setCampaign(c);}const data=new FormData();data.append('campaignId',currentCampaign._id);data.append('file',file);const result=await api<any>('/api/uploads',{method:'POST',body:data});setUploadRecord({...result.upload,queueState:result.queueState,startedAt:Date.now()});}
 catch(error:any){setUploadRecord({id:undefined,status:'failed',error:error?.message||'Upload failed to start'});}
 finally {setUploading(false);}}
 async function retryUpload(){if(!uploadRecord?.id)return;setUploading(true);setStatusError('');
 try {const result=await api<any>(`/api/uploads/${uploadRecord.id}/retry`,{method:'POST'});setUploadRecord({...result.upload,queueState:result.queueState,startedAt:Date.now()});}
 catch(error:any){setStatusError(error?.message||'Unable to retry upload');}
 finally {setUploading(false);}}
 useEffect(()=>{
  if(!uploadRecord?.id||['processed','failed'].includes(uploadRecord.status))return;
  let active=true;
  const timer=setInterval(async()=>{
   try{const result=await api<any>(`/api/uploads/${uploadRecord.id}`);if(active){setStatusError('');setUploadRecord({...result.upload,queueState:result.queueState,startedAt:uploadRecord.startedAt ?? Date.now()});}}
   catch(error:any){if(active)setStatusError(error?.message||'Unable to check upload status');}
  },2000);
  return()=>{active=false;clearInterval(timer)};
 },[uploadRecord?.id,uploadRecord?.status,uploadRecord?.startedAt]);
 useEffect(()=>{
  let active=true;
  const checkHealth=async()=>{try{const health=await api<any>('/api/health');if(active)setWorkerAlive(Boolean(health.worker?.alive));}catch{if(active)setWorkerAlive(false);}};
  void checkHealth();
  const timer=setInterval(()=>void checkHealth(),10000);
  return()=>{active=false;clearInterval(timer)};
 },[]);
 useEffect(()=>{
  if(step!==2||templatesLoaded)return;
  let active=true;
  api<{items:SavedTemplate[]}>('/api/templates').then(result=>{if(active){setTemplates(result.items);setTemplateError('');}}).catch((error:any)=>{if(active)setTemplateError(error?.message||'Could not load saved templates.');}).finally(()=>{if(active)setTemplatesLoaded(true);});
  return()=>{active=false};
 },[step,templatesLoaded]);
 function applyTemplate(templateId:string){setSelectedTemplateId(templateId);if(!templateId)return;const template=templates.find(item=>item._id===templateId);if(!template)return;setSubject(template.subject);setBody(template.body);setResumeLink(template.resumeLink??'');setStepError('');}
 async function saveCompose(){if(!campaign?._id)throw new Error('Campaign is not ready to save. Go back to the Upload step and try again.');await api(`/api/campaigns/${campaign._id}`,{method:'PATCH',body:JSON.stringify({name,subject,body,resumeLink,optOutEnabled:optOut})});}
 async function continueStep(){setStepError('');if(step===2){setSavingCompose(true);try{await saveCompose();}catch(error:any){setStepError(`${error?.message||'Could not save your message.'} Your edits are still here; they will be saved again when you launch.`);}finally{setSavingCompose(false);}}else if(step===0){try{await create();}catch(error:any){setStepError(error?.message||'Could not create the campaign. Please try again.');return;}}setStep(current=>Math.min(current+1,steps.length-1));}
 async function launch(){setStepError('');try{await saveCompose();await api(`/api/campaigns/${campaign._id}/launch`,{method:'POST'});router.push(`/campaigns/${campaign._id}`);}catch(error:any){setStepError(error?.message||'Could not launch the campaign. Please check the campaign details and try again.');}}
 return <div className="mx-auto max-w-5xl">
  <div><p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Campaign setup</p><h1 className="page-heading mt-1">New campaign</h1><p className="mt-2 text-sm text-slate-500">Build your audience, write your message, and review before launch.</p></div>
  {workerAlive===false&&<div role="alert" className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">Recipient processing is unavailable because the worker has not sent a Redis heartbeat. In Docker, run <code>docker compose up -d --build worker</code>. For local development, start all services with <code>npm run dev</code> from the project folder; the worker will restart automatically if it exits. This warning clears when the worker reconnects.</div>}
  {stepError&&<div role="alert" className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{stepError}</div>}
  <Card className="mt-7 p-4 sm:p-6">
   <ol aria-label="Campaign setup steps" className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-2">
    {steps.map((label,index)=>{const Icon=[CloudUpload,Users,FileText,Mail,Send][index];return <li key={label} aria-current={index===step?'step':undefined} className={`flex items-center gap-2 rounded-xl px-2 py-2.5 text-xs sm:flex-col sm:gap-1.5 sm:text-center ${index===step?'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300':index<step?'text-emerald-700 dark:text-emerald-400':'text-slate-400'}`}><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${index===step?'bg-indigo-600 text-white':index<step?'bg-emerald-100 dark:bg-emerald-950':'bg-slate-100 dark:bg-slate-800'}`}>{index<step?<Check size={15}/>:<Icon size={15}/>}</span><span className="font-medium">{label}</span></li>;})}
   </ol>
   <ProgressBar value={step===steps.length-1?100:Math.round((step/(steps.length-1))*100)} className="mt-4"/>
  </Card>
  <Card className="mt-5 p-5 sm:p-8">
   {step===0&&<section aria-labelledby="upload-step-title">
    <div className="mb-5"><h2 id="upload-step-title" className="text-lg font-semibold">Add your recipients</h2><p className="mt-1 text-sm text-slate-500">Give this campaign a name and upload a recipient file.</p></div>
    <label className="block text-sm font-medium">Campaign name<Input value={name} onChange={e=>setName(e.target.value)} className="mt-1.5"/></label>
    <label onDragOver={event=>{event.preventDefault();setDragOver(true);}} onDragLeave={()=>setDragOver(false)} onDrop={event=>{event.preventDefault();setDragOver(false);const file=event.dataTransfer.files?.[0];if(file&&!uploading){if(/\.(csv|xlsx|pdf)$/i.test(file.name))void upload(file);else setStatusError('Please choose a CSV, XLSX, or PDF file.');}}} className={`mt-5 flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-colors ${dragOver?'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50':'border-slate-300 bg-slate-50/70 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950/40'}`}>
     <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"><CloudUpload size={23}/></span>
     <span className="mt-4 font-medium">{selectedFile ? selectedFile.name : 'Drop your recipient file here'}</span><span className="mt-1 text-sm text-slate-500">or <span className="font-medium text-indigo-600 dark:text-indigo-400">browse files</span> · CSV, XLSX, or PDF</span>
     <input aria-label="Upload recipient file" type="file" accept=".csv,.xlsx,.pdf" disabled={uploading} className="sr-only" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void upload(file);}}/>
    </label>
    {selectedFile&&<p className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><FileText size={16}/>{selectedFile.name}</p>}
    {uploading&&<div role="status" className="mt-4 flex items-center gap-3 rounded-xl bg-indigo-50 p-4 dark:bg-indigo-950/50"><span className="h-2 w-2 animate-pulse rounded-full bg-indigo-600"/><div className="flex-1"><p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">Uploading and queueing parser...</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-900"><div className="h-full w-2/3 animate-pulse rounded-full bg-indigo-500"/></div></div></div>}
    {uploadRecord?.status==='queued'&&Date.now()-(uploadRecord.startedAt||Date.now())>30000&&<p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">Worker may not be running. The upload is still queued.</p>}
    {(uploadRecord?.status==='queued'||uploadRecord?.status==='processing')&&<div role="status" className="mt-4 rounded-xl border border-indigo-100 p-4 dark:border-indigo-900"><p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">{uploadRecord.status==='queued'?'Waiting for recipient processing...':'Processing recipients...'}</p><p className="mt-1 text-sm text-slate-500">Rows scanned: {uploadRecord.rowsScanned??0}; recipients found: {uploadRecord.recipientsFound??0}; inserted: {uploadRecord.recipientsInserted??0}.</p><Skeleton className="mt-3 h-1.5 w-2/3"/></div>}
    {uploadRecord?.status==='processed'&&<div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">Recipients are ready. Rows scanned: {uploadRecord.rowsScanned??0}; recipients found: {uploadRecord.recipientsFound??0}; inserted: {uploadRecord.recipientsInserted??0}.</div>}
    {uploadRecord?.status==='failed'&&<div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200"><p>Upload failed: {uploadRecord.error||'Recipient processing failed.'}</p>{uploadRecord.id&&<Button variant="secondary" onClick={retryUpload} disabled={uploading} className="mt-3">{uploading?'Retrying...':'Retry upload'}</Button>}</div>}
    {statusError&&<p role="alert" className="mt-3 text-sm text-red-600">{statusError}</p>}
   </section>}
   {step===1&&campaign&&<Recipients campaignId={campaign._id}/>}
   {step===2&&<section aria-labelledby="compose-title">
    <div className="mb-5"><h2 id="compose-title" className="text-lg font-semibold">Compose your email</h2><p className="mt-1 text-sm text-slate-500">Personalize your message and preview it before sending.</p></div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
     <div>
      <label className="block text-sm font-medium">Use a saved template<Select value={selectedTemplateId} onChange={e=>applyTemplate(e.target.value)} className="mt-1.5"><option value="">Write a new message</option>{templates.map(template=><option key={template._id} value={template._id}>{template.name}{template.isDefault?' (Default)':''}</option>)}</Select></label>
      {templateError&&<p role="alert" className="mt-2 text-sm text-red-600">{templateError}</p>}
      {!templatesLoaded&&<Skeleton className="mt-2 h-4 w-44"/>}
      {templatesLoaded&&!templates.length&&!templateError&&<p className="mt-2 text-sm text-slate-500">No saved templates yet. Create one in the Templates section.</p>}
      <p className="mt-5 text-xs font-medium uppercase tracking-wide text-slate-500">Personalization fields</p>
      <div className="mt-2 flex flex-wrap gap-2">{['name','first_name','company','email','resume_link','sender_name'].map(p=><button key={p} type="button" onClick={()=>setBody(v=>v+`{{${p}}}`)} className="focus-ring rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">{`{{${p}}}`}</button>)}</div>
      <label className="mt-5 block text-sm font-medium">Subject<Input value={subject} onChange={e=>setSubject(e.target.value)} className="mt-1.5"/></label>
      <label className="mt-4 block text-sm font-medium">Message<Textarea rows={12} value={body} onChange={e=>setBody(e.target.value)} className="mt-1.5"/></label>
      <label className="mt-4 block text-sm font-medium">Campaign resume link<Input value={resumeLink} onChange={e=>setResumeLink(e.target.value)} className="mt-1.5"/></label>
      <label className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><input type="checkbox" checked={optOut} onChange={e=>setOptOut(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"/>Include opt-out line</label>
     </div>
     <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
       <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900"><p className="text-sm font-semibold">Live preview</p><p className="mt-0.5 text-xs text-slate-500">Sample recipient: Alex Morgan</p></div>
       <div className="space-y-3 p-4"><div className="text-xs text-slate-500">Subject</div><p className="font-medium">{subject.replace('{{first_name}}','Alex')||'Your subject line'}</p><div className="border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">Message</div><p className="min-h-36 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">{body.replaceAll('{{first_name}}','Alex').replaceAll('{{name}}','Alex Morgan').replaceAll('{{company}}','Example Company').replaceAll('{{email}}','alex@example.com')||'Your message preview will appear here as you write.'}</p></div>
      </div>
     </aside>
    </div>
   </section>}
   {step===3&&<section className="mx-auto max-w-xl py-6 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"><Mail size={25}/></span><h2 className="mt-4 text-xl font-semibold">Connect Gmail</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Connect the Google account you want to send this campaign from.</p><Button onClick={async()=>{const {url}=await api<{url:string}>('/api/gmail/auth-url');location.href=url}} className="mt-5">Connect Gmail</Button></section>}
   {step===4&&<section className="mx-auto max-w-2xl py-2"><div className="text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><Check size={25}/></span><h2 className="mt-4 text-xl font-semibold">Review and launch</h2><p className="mt-2 text-sm text-slate-500">One last look before your campaign goes live.</p></div>
    <dl className="mt-7 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
     <div className="flex flex-wrap justify-between gap-2 px-4 py-3.5 text-sm"><dt className="text-slate-500">Campaign</dt><dd className="font-medium">{name}</dd></div>
     <div className="flex flex-wrap justify-between gap-2 px-4 py-3.5 text-sm"><dt className="text-slate-500">Subject</dt><dd className="max-w-[70%] text-right font-medium">{subject||'—'}</dd></div>
     <div className="flex flex-wrap justify-between gap-2 px-4 py-3.5 text-sm"><dt className="text-slate-500">Resume link</dt><dd className="max-w-[70%] break-all text-right font-medium">{resumeLink||'Profile default'}</dd></div>
     <div className="flex flex-wrap justify-between gap-2 px-4 py-3.5 text-sm"><dt className="text-slate-500">Opt-out line</dt><dd><Badge status={optOut?'completed':'draft'}>{optOut?'Included':'Not included'}</Badge></dd></div>
    </dl>
    <Button onClick={()=>setConfirmLaunch(true)} className="mt-6 w-full sm:w-auto"><Send size={16}/>Launch campaign</Button>
   </section>}
   <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
    {step>0?<Button type="button" variant="secondary" onClick={()=>{setStepError('');setStep(s=>s-1);}}>Back</Button>:<span/>}
    {step<steps.length-1&&<Button type="button" disabled={savingCompose||(step===0&&(uploading||uploadRecord?.status!== 'processed'))} loading={savingCompose} onClick={continueStep}>{savingCompose?'Saving...':'Continue'}</Button>}
   </div>
  </Card>
  <ConfirmDialog open={confirmLaunch} title="Launch this campaign?" description="Your campaign will be queued to send to its recipients. You can monitor progress from the campaign details page." confirmLabel="Launch campaign" onCancel={()=>setConfirmLaunch(false)} onConfirm={()=>{setConfirmLaunch(false);void launch();}}/>
 </div>;
}
function recipientPageNumbers(totalPages:number,currentPage:number):(number|'ellipsis')[]{
 if(totalPages<=7)return Array.from({length:totalPages},(_,index)=>index+1);
 const pages=new Set([1,totalPages,currentPage,currentPage-1,currentPage+1]);
 if(currentPage<=4)for(let page=2;page<=5;page++)pages.add(page);
 if(currentPage>=totalPages-3)for(let page=totalPages-4;page<totalPages;page++)pages.add(page);
 const sorted=[...pages].filter(page=>page>=1&&page<=totalPages).sort((a,b)=>a-b);
 const result:(number|'ellipsis')[]=[];
 sorted.forEach((page,index)=>{if(index>0&&page-sorted[index-1]>1)result.push('ellipsis');result.push(page);});
 return result;
}
function Recipients({campaignId}:{campaignId:string}){
 const [page,setPage]=useState(1);const [search,setSearch]=useState('');const [status,setStatus]=useState('');const [data,setData]=useState<any>();const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const load=()=>api<any>(`/api/recipients?campaignId=${campaignId}&page=${page}&limit=20&search=${encodeURIComponent(search)}&status=${status}`);
 useEffect(()=>{let active=true;setLoading(true);load().then(value=>{if(active){setData(value);setError('');}}).catch((requestError:any)=>{if(active)setError(requestError?.message||'Could not load recipients.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false};},[campaignId,page,search,status]);
 async function deleteRecipient(id:string){try{await api(`/api/recipients/${id}`,{method:'DELETE'});const remaining=(data?.total??1)-1;setData((current:any)=>current?{...current,items:current.items.filter((recipient:any)=>recipient._id!==id),total:remaining,pages:Math.ceil(remaining/20)}:current);if(data?.items.length===1&&page>1)setPage(current=>current-1);}catch(requestError:any){setError(requestError?.message||'Could not delete recipient.');}}
 const totalPages=data?.pages??0;
 const pageNumbers=recipientPageNumbers(totalPages,page);
 return <section aria-labelledby="recipients-title">
  <div className="mb-5"><h2 id="recipients-title" className="text-lg font-semibold">Review recipients</h2><p className="mt-1 text-sm text-slate-500">Check the uploaded contacts and remove any that should not receive this campaign.</p></div>
  <div className="flex flex-col gap-3 sm:flex-row"><Input aria-label="Search recipients" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Search by name, email or company" className="sm:max-w-sm"/><Select aria-label="Filter recipient status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}} className="sm:max-w-xs"><option value="">All recipients</option><option value="invalid">Flagged invalid/role emails</option><option value="pending">Valid recipients</option></Select></div>
  {error&&<p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}
  {loading&&!data?<Card className="mt-4 space-y-3 p-4"><Skeleton className="h-9"/><Skeleton className="h-9"/><Skeleton className="h-9"/></Card>:data?.items?.length?<><p className="mt-4 text-sm text-slate-500">Showing {(page-1)*20+1}-{Math.min(page*20,data.total)} of {data.total} recipients</p><div className="mt-2"><Table>
   <thead className="sticky top-0 z-10 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950"><tr><th className="px-4 py-3 font-medium">Name</th><th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Company</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3"/></tr></thead>
   <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{data.items.map((r:any)=><tr key={r._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40"><td className="px-4 py-3.5">{r.name||'—'}</td><td className="px-4 py-3.5">{r.email}</td><td className="px-4 py-3.5 text-slate-500">{r.company||'—'}</td><td className="px-4 py-3.5">{r.status==='invalid'?<span title={r.error}><Badge status="failed">{r.errorCode==='ROLE_EMAIL'?'Role email':'Invalid email'}</Badge></span>:<Badge status="completed">Valid</Badge>}</td><td className="px-4 py-3.5 text-right"><button type="button" onClick={()=>deleteRecipient(r._id)} className="focus-ring rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950">Delete</button></td></tr>)}</tbody>
  </Table></div><nav aria-label="Recipient pages" className="mt-4 flex flex-wrap items-center gap-1">
   <Button type="button" variant="secondary" disabled={page<=1} onClick={()=>setPage(value=>value-1)}>Previous</Button>
   {pageNumbers.map((value,index)=>value==='ellipsis'?<span key={`ellipsis-${index}`} aria-hidden="true" className="px-2 text-slate-400">…</span>:<button type="button" key={value} aria-current={page===value?'page':undefined} onClick={()=>setPage(value)} className={`focus-ring min-h-10 min-w-10 rounded-lg border text-sm ${page===value?'border-indigo-600 bg-indigo-600 text-white':'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'}`}>{value}</button>)}
   <Button type="button" variant="secondary" disabled={page>=totalPages} onClick={()=>setPage(value=>value+1)}>Next</Button>
  </nav></>:<div className="mt-5"><EmptyState title="No recipients found" description="No recipients match this search or status filter."/></div>}
 </section>;
}
