import type { Metadata, Viewport } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';
import { RESTAURANT } from '@/lib/restaurant';

/**
 * One family for the whole site: Cairo carries Arabic at every weight the design
 * uses, including the very heavy display sizes in the hero.
 */
const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${RESTAURANT.name} — ${RESTAURANT.tagline}`,
  description: `منيو مطعم ${RESTAURANT.name} وطلب توصيل، والدفع كاش عند التسليم.`,
  icons: { icon: '/icon.png', apple: '/icon.png' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#100e0d' },
  ],
};

/**
 * Runs before the first paint: the saved choice if there is one, otherwise
 * whatever the phone is set to. Without this the page would flash white for a
 * dark-mode customer on every navigation.
 */
const themeScript = `(function(){try{var s=localStorage.getItem('makani-theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-surface text-fg antialiased">{children}</body>
    </html>
  );
}
