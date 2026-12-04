'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/providers';
import { Button, Card, Input, Skeleton, Toast } from '@/components/ui';
import { CheckCircle2, Link2, Mail, UserRound } from 'lucide-react';

type GmailStatus = { connected: boolean; email: string | null; connectedAt: string | null };
const oauthErrorMessages: Record<string, string> = {
  access_denied: 'Google access was denied. To connect Gmail, choose your Google account and approve the requested permissions.',
  no_refresh_token: 'Google did not provide a refresh token. Remove this app from your Google Account third-party connections, then try again.',
  invalid_state: 'This authorization request expired or could not be verified. Return to Settings and start a new connection.',
  exchange_failed: 'Google could not complete the authorization. Try again; if it continues, verify your OAuth client and redirect URI in Google Cloud.',
  missing_send_permission: "On Google's screen, tick the checkbox 'Send email on your behalf', then continue."
};

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const params = useSearchParams();
  const gmailResult = params.get('gmail');
  const reason = params.get('reason') ?? '';
  const [name, setName] = useState(user?.name ?? '');
  const [resumeLink, setResumeLink] = useState(user?.resumeLink ?? '');
  const [gmail, setGmail] = useState<GmailStatus>();
  const [gmailLoading, setGmailLoading] = useState(true);
  const [gmailError, setGmailError] = useState('');
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  async function loadGmailStatus() {
    setGmailLoading(true);
    try {
      const response = await api<{ gmail: GmailStatus }>('/api/gmail/status');
      setGmail(response.gmail);
      setGmailError('');
    } catch (requestError) {
      setGmailError(requestError instanceof Error ? requestError.message : 'Unable to load Gmail connection status.');
    } finally { setGmailLoading(false); }
  }
  useEffect(() => { void loadGmailStatus(); }, [gmailResult]);
  useEffect(() => { setName(user?.name ?? '');setResumeLink(user?.resumeLink ?? ''); }, [user]);

  async function saveProfile() {
    setSaving(true);setActionError('');setMessage('');
    try {
      await api('/api/auth/profile', { method: 'PATCH', body: JSON.stringify({ name, resumeLink }) });
      await refreshUser();
      setMessage('Profile saved successfully.');
    } catch (requestError) {
      setActionError(requestError instanceof Error ? requestError.message : 'Could not save your profile.');
    } finally { setSaving(false); }
  }
  async function connect() {
    setConnecting(true);setActionError('');setMessage('');
    try {
      const { url } = await api<{ url: string }>('/api/gmail/auth-url');
      window.location.href = url;
    } catch (requestError) {
      setActionError(requestError instanceof Error ? requestError.message : 'Unable to start Gmail connection');
      setConnecting(false);
    }
  }
  async function disconnect() {
    setDisconnecting(true);setActionError('');setMessage('');
    try {
      await api('/api/gmail/disconnect', { method: 'POST' });
      await loadGmailStatus();
      setMessage('Gmail disconnected.');
    } catch (requestError) {
      setActionError(requestError instanceof Error ? requestError.message : 'Could not disconnect Gmail.');
    } finally { setDisconnecting(false); }
  }

  const errorMessage = reason ? (oauthErrorMessages[reason] ?? 'Gmail connection failed. Try connecting again.') : '';
  return <>
    <div><p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Workspace</p><h1 className="page-heading mt-1">Settings</h1><p className="mt-2 text-sm text-slate-500">Manage your profile and email connection.</p></div>
    <div className="mt-6 max-w-3xl space-y-5">
      {gmailResult&&<div><Toast message={gmailResult==='connected'?`Gmail connected successfully${gmail?.connected&&gmail.email?` as ${gmail.email}`:''}`:errorMessage||'Gmail connection failed.'} type={gmailResult==='connected'?'success':'error'}/>{gmailResult!=='connected'&&<Button variant="secondary" onClick={connect} loading={connecting} className="mt-2">Try again</Button>}</div>}
      {message&&<Toast message={message} type="success"/>}
      {actionError&&<Toast message={actionError} type="error"/>}
      <Card className="p-5 sm:p-7">
        <div className="flex items-start gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"><UserRound size={19}/></span><div><h2 className="font-semibold">Profile</h2><p className="mt-1 text-sm text-slate-500">Update your account name and default resume link.</p></div></div>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-medium">Name<Input value={name} onChange={event=>setName(event.target.value)} autoComplete="name" className="mt-1.5"/></label>
          <label className="block text-sm font-medium">Default resume link<Input type="url" value={resumeLink} onChange={event=>setResumeLink(event.target.value)} placeholder="https://..." className="mt-1.5"/></label>
          <div className="flex justify-end"><Button onClick={saveProfile} loading={saving}><CheckCircle2 size={16}/>Save profile</Button></div>
        </div>
      </Card>
      <Card className="p-5 sm:p-7">
        <div className="flex items-start gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300"><Mail size={19}/></span><div><h2 className="font-semibold">Gmail connection</h2><p className="mt-1 text-sm text-slate-500">Connect the account you use to send campaigns.</p></div></div>
        {gmailLoading?<div className="mt-5 space-y-2"><Skeleton className="h-5 w-48"/><Skeleton className="h-4 w-64"/></div>:gmailError?<div role="alert" className="mt-5"><Toast message={gmailError} type="error"/></div>:<div className={`mt-5 flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${gmail?.connected?'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/50':'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50'}`}>
          <div><div className="flex items-center gap-2 text-sm font-medium">{gmail?.connected?<><span className="h-2 w-2 rounded-full bg-emerald-500"/>Connected to Gmail</>:<><span className="h-2 w-2 rounded-full bg-slate-400"/>Not connected</>}</div><p className="mt-1 text-sm text-slate-500">{gmail?.connected?gmail.email:'Connect Gmail to send campaigns from your account.'}</p></div>
          {gmail?.connected?<Button variant="secondary" onClick={disconnect} loading={disconnecting}>Disconnect Gmail</Button>:<Button onClick={connect} loading={connecting}><Link2 size={16}/>{connecting?'Starting...':'Connect Gmail'}</Button>}
        </div>}
        {!gmail?.connected&&!gmailLoading&&!gmailError&&<p className="mt-3 text-xs leading-5 text-slate-500">On the next screen, tick all permission checkboxes, especially “Send email on your behalf”.</p>}
      </Card>
    </div>
  </>;
}
