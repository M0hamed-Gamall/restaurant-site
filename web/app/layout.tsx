import type { Metadata, Viewport } from 'next';
import './globals.css';
import { RESTAURANT } from '@/lib/restaurant';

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
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-cream text-stone-900 antialiased">{children}</body>
    </html>
  );
}
