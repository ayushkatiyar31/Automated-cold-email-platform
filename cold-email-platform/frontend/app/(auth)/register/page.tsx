'use client';
import { useForm } from 'react-hook-form';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/providers';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { Button, Card, Input, Toast } from '@/components/ui';

export default function Register() {
  const { register, handleSubmit } = useForm<{ name: string; email: string; password: string; rememberMe: boolean }>();
  const { refreshUser } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = handleSubmit(async values => {
    setError('');
    setSubmitting(true);
    try {
      await api('/api/auth/register', { method: 'POST', body: JSON.stringify(values) });
      await refreshUser();
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create your account.');
    } finally {
      setSubmitting(false);
    }
  });

  return <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-white p-4 dark:from-indigo-950 dark:via-slate-950 dark:to-slate-950 sm:p-6">
    <Card className="w-full max-w-md p-6 sm:p-9">
      <div className="mb-7 text-center"><div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-lg shadow-indigo-600/20">C</div><h1 className="text-2xl font-semibold tracking-tight">Create your account</h1><p className="mt-2 text-sm text-slate-500">Start building thoughtful email campaigns.</p></div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">Name<Input {...register('name')} type="text" required minLength={2} maxLength={80} autoComplete="name" placeholder="Your name" className="mt-1.5"/></label>
        <label className="block text-sm font-medium">Email<Input {...register('email')} type="email" required autoComplete="email" placeholder="you@company.com" className="mt-1.5"/></label>
        <label className="block text-sm font-medium">Password<Input {...register('password')} type="password" required minLength={8} maxLength={72} autoComplete="new-password" placeholder="At least 8 characters" className="mt-1.5"/></label>
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><input type="checkbox" {...register('rememberMe')} defaultChecked className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"/>Keep me signed in</label>
        {error && <Toast message={error} type="error"/>}
        <Button type="submit" loading={submitting} className="w-full">{submitting ? 'Creating account...' : 'Create account'}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="focus-ring rounded font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">Sign in</Link></p>
    </Card>
  </main>;
}
