import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'مكاني — ملوك الطعام الأصلي',
  description: 'منيو مطعم مكاني وطلب توصيل، والدفع كاش عند التسليم.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">{children}</body>
    </html>
  );
}
