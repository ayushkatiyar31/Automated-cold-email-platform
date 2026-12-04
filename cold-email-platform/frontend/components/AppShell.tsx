'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/providers';
import { useTheme } from '@/lib/theme';
import { Spinner } from './ui';
import GmailStatus from './GmailStatus';
import { LayoutDashboard, Mail, Menu, Moon, PanelLeftClose, PanelLeftOpen, Settings, Sun, X, FileText, LogOut, ChevronDown } from 'lucide-react';

const links = [
  { label: 'Dashboard', href: '/dashboard', Icon: LayoutDashboard },
  { label: 'Campaigns', href: '/campaigns', Icon: Mail },
  { label: 'Templates', href: '/templates', Icon: FileText },
  { label: 'Settings', href: '/settings', Icon: Settings }
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [loading, user, router]);
  useEffect(() => { setMobileOpen(false); }, [path]);

  if (loading) return <div className="flex min-h-screen items-center justify-center"><Spinner size="lg"/></div>;
  if (!user) return null;

  const sidebar = <aside className={`flex h-full flex-col border-r border-slate-200 bg-white transition-[width] duration-200 dark:border-slate-800 dark:bg-slate-950 ${mobileOpen ? 'w-64' : collapsed ? 'w-[76px]' : 'w-64'}`}>
    <div className={`flex h-16 items-center gap-3 px-5 ${collapsed && !mobileOpen ? 'justify-center px-2' : ''}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-sm">C</div>
      {(!collapsed || mobileOpen) && <span className="text-lg font-semibold tracking-tight">ColdSend</span>}
    </div>
    <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-2">
      {links.map(({ label, href, Icon }) => {
        const active = path === href || (href !== '/dashboard' && path.startsWith(`${href}/`));
        return <Link key={href} href={href} title={collapsed && !mobileOpen ? label : undefined} aria-current={active ? 'page' : undefined} className={`focus-ring flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${collapsed && !mobileOpen ? 'justify-center px-0' : ''} ${active ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900'}`}>
          <Icon size={18} strokeWidth={1.8}/>{(!collapsed || mobileOpen) && label}
        </Link>;
      })}
    </nav>
    <button type="button" onClick={() => setCollapsed(value => !value)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="focus-ring mx-3 mb-4 hidden items-center justify-center rounded-lg border border-slate-200 py-2 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900 md:flex">
      {collapsed ? <PanelLeftOpen size={18}/> : <><PanelLeftClose size={18}/><span className="ml-2 text-xs">Collapse</span></>}
    </button>
  </aside>;

  return <div className="min-h-screen bg-canvas">
    <div className="fixed inset-y-0 left-0 z-30 hidden md:block">{sidebar}</div>
    {mobileOpen && <div className="fixed inset-0 z-50 md:hidden"><button aria-label="Close navigation" className="absolute inset-0 bg-slate-950/40" onClick={() => setMobileOpen(false)}/><div className="relative h-full w-[min(84vw,300px)] shadow-2xl">{sidebar}<button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="focus-ring absolute right-3 top-4 rounded-lg p-2 md:hidden"><X size={18}/></button></div></div>}
    <div className={`min-h-screen transition-[padding] duration-200 ${collapsed ? 'md:pl-[76px]' : 'md:pl-64'}`}>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Open navigation menu" onClick={() => setMobileOpen(true)} className="focus-ring rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"><Menu size={20}/></button>
          <GmailStatus compact />
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} onClick={toggleTheme} className="focus-ring rounded-lg p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button>
          <div className="relative">
            <button type="button" aria-haspopup="menu" aria-expanded={userMenuOpen} onClick={() => setUserMenuOpen(value => !value)} className="focus-ring flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-2 hover:bg-slate-100 dark:hover:bg-slate-800">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{user.name?.slice(0, 1).toUpperCase() || 'U'}</span>
              <span className="hidden max-w-36 truncate text-sm font-medium sm:block">{user.name}</span><ChevronDown size={15} className="text-slate-400"/>
            </button>
            {userMenuOpen && <div role="menu" className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <p className="truncate px-3 py-2 text-xs text-slate-500">{user.email}</p>
              <button role="menuitem" type="button" onClick={() => void logout()} className="focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"><LogOut size={16}/>Sign out</button>
            </div>}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">{children}</main>
    </div>
  </div>;
}
