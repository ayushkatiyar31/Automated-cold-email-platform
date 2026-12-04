import './globals.css';
import { Providers } from '@/lib/providers';
import { ThemeProvider } from '@/lib/theme';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
export const metadata = { title: 'ColdSend', description: 'Simple, thoughtful campaign management.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body className={`${inter.className} min-h-screen`}><ThemeProvider><Providers>{children}</Providers></ThemeProvider></body></html>;
}
