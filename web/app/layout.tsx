import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'مكاني — ملوك الطعام الأصلي',
  description: 'منيو مطعم مكاني وطلب توصيل، والدفع كاش عند التسليم.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        {children}
        <footer className="border-t border-stone-200 px-5 py-6 text-center text-sm text-stone-500">
          <p>
            © 2026 مكاني{' '}
            <a href="tel:+201010121080" className="font-semibold text-stone-700">
              010 101 210 80
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
