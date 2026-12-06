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
  themeColor: '#5e0a10',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="min-h-screen bg-white text-ink antialiased">{children}</body>
    </html>
  );
}
