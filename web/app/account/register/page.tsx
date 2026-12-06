import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CustomerRegisterForm } from '@/components/customer-register-form';
import { SiteHeader } from '@/components/site-header';
import { customerUser } from '@/lib/customer-session';

export const dynamic = 'force-dynamic';

export default async function CustomerRegisterPage() {
  const user = await customerUser();
  if (user) redirect('/account/orders');

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-sm px-4 py-14">
      <p className="text-[11px] font-bold tracking-[0.25em] text-brand-text">MAKANI</p>
      <h1 className="mt-2 text-2xl font-black text-brand-deep-text">حساب جديد</h1>
      <p className="mt-2 text-sm text-muted">
        الحساب بيربط طلباتك بيك، فتقدر تشوفها بعدين. الطلب من غير حساب شغّال عادي.
      </p>

      <CustomerRegisterForm />

      <p className="mt-6 text-sm text-muted">
        عندك حساب؟{' '}
        <Link href="/account/login" className="font-bold text-brand-text-strong">
          ادخل
        </Link>
      </p>

      <p className="mt-8 text-xs font-bold text-muted">
        <Link href="/" className="hover:text-brand-text-strong">
          رجوع للموقع
        </Link>
      </p>
      </main>
    </>
  );
}
