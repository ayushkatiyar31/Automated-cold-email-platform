'use client';

import { forwardRef, useEffect, useRef } from 'react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { X } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; loading?: boolean; };

export function Button({ variant = 'primary', loading = false, disabled, className = '', children, ...props }: ButtonProps) {
  const styles: Record<ButtonVariant, string> = {
    primary: 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 disabled:bg-indigo-300',
    secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
    ghost: 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  };
  return <button {...props} disabled={disabled || loading} className={`focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}>
    {loading && <Spinner size="sm" />}{children}
  </button>;
}

const fieldClass = 'focus-ring w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className = '', ...props }, ref) => <input ref={ref} {...props} className={`${fieldClass} ${className}`} />);
Input.displayName = 'Input';
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className = '', ...props }, ref) => <textarea ref={ref} {...props} className={`${fieldClass} resize-y ${className}`} />);
Textarea.displayName = 'Textarea';
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className = '', ...props }, ref) => <select ref={ref} {...props} className={`${fieldClass} ${className}`} />);
Select.displayName = 'Select';

export function Card({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`rounded-card border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900 ${className}`}>{children}</div>;
}

const statusColors: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  running: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  sending: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  paused: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  sent: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  failed: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  cancelled: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  skipped: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
};
export function Badge({ children, status, className = '' }: { children?: ReactNode; status?: string; className?: string }) {
  const label = children ?? status ?? '';
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusColors[(status ?? String(label)).toLowerCase()] ?? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'} ${className}`}>{label}</span>;
}

export function Modal({ open, onClose, title, children, className = '' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string }) {
  const dialogRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () => Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])') ?? []);
    focusable()[0]?.focus();
    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current(); return; }
      if (event.key !== 'Tab') return;
      const elements = focusable();
      if (!elements.length) { event.preventDefault(); return; }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', handleKeyboard);
    return () => {
      window.removeEventListener('keydown', handleKeyboard);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open]);
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="modal-title" className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-7 ${className}`}>
      <header className="mb-5 flex items-center justify-between gap-4"><h2 id="modal-title" className="text-lg font-semibold">{title}</h2><button type="button" aria-label="Close dialog" onClick={onClose} className="focus-ring rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><X size={18}/></button></header>{children}
    </section>
  </div>;
}
export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', onCancel, onConfirm, loading = false }: { open: boolean; title: string; description: string; confirmLabel?: string; onCancel: () => void; onConfirm: () => void; loading?: boolean }) {
  return <Modal open={open} onClose={onCancel} title={title} className="max-w-md"><p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p><div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button variant="danger" loading={loading} onClick={onConfirm}>{confirmLabel}</Button></div></Modal>;
}

export function Table({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`overflow-x-auto rounded-card border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`}><table className="w-full text-left text-sm">{children}</table></div>;
}
export function Tabs({ tabs, value, onChange }: { tabs: { label: string; value: string }[]; value: string; onChange: (value: string) => void }) {
  return <div role="tablist" className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800">{tabs.map(tab => <button key={tab.value} type="button" role="tab" aria-selected={value === tab.value} onClick={() => onChange(tab.value)} className={`focus-ring border-b-2 px-3 py-2 text-sm font-medium transition-colors ${value === tab.value ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>{tab.label}</button>)}</div>;
}
export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  const safeValue = Math.min(100, Math.max(0, value));
  return <div role="progressbar" aria-valuenow={safeValue} aria-valuemin={0} aria-valuemax={100} className={`h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${className}`}><div className="h-full rounded-full bg-indigo-600 transition-[width] duration-300" style={{ width: `${safeValue}%` }}/></div>;
}
export function Skeleton({ className = '' }: { className?: string }) { return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800 ${className}`}/>; }
export function EmptyState({ title = 'Nothing here yet', description = 'Create an item to get started.', action }: { title?: string; description?: string; action?: ReactNode }) {
  return <div className="rounded-card border border-dashed border-slate-300 px-5 py-12 text-center dark:border-slate-700"><h3 className="font-semibold">{title}</h3><p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{description}</p>{action && <div className="mt-4">{action}</div>}</div>;
}
export function Empty(props: Parameters<typeof EmptyState>[0]) { return <EmptyState {...props}/>; }
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-9 w-9' };
  return <span role="status" aria-label="Loading" className={`inline-block animate-spin rounded-full border-2 border-indigo-600 border-t-transparent ${sizes[size]}`}/>;
}
export function Toast({ message, type = 'success', onClose }: { message: string; type?: 'success' | 'error' | 'info'; onClose?: () => void }) {
  const colors = { success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200', error: 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200', info: 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-200' };
  return <div role={type === 'error' ? 'alert' : 'status'} className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${colors[type]}`}>{message}{onClose && <button aria-label="Dismiss notification" onClick={onClose} className="focus-ring rounded p-1"><X size={16}/></button>}</div>;
}
