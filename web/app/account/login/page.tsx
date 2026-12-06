import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CustomerLoginForm } from '@/components/customer-login-form';
import { SiteHeader } from '@/components/site-header';
import { customerUser } from '@/lib/customer-session';

export const dynamic = 'force-dynamic';

export default async function CustomerLoginPage() {
  const user = await customerUser();
  if (user) redirect('/account/orders');

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-sm px-4 py-14">
      <p className="text-[11px] font-bold tracking-[0.25em] text-brand-text">MAKANI</p>
      <h1 className="mt-2 text-2xl font-black text-brand-deep-text">دخول العملاء</h1>
      <p className="mt-2 text-sm text-muted">
        ادخل برقمك وكلمة السر تشوف طلباتك اللي عملتها بحسابك.
      </p>

      <CustomerLoginForm />

      <p className="mt-6 text-sm text-muted">
        لسه معملتش حساب؟{' '}
        <Link href="/account/register" className="font-bold text-brand-text-strong">
          اعمل حساب
        </Link>
      </p>

      <p className="mt-8 text-xs font-bold text-muted">
        <Link href="/order" className="hover:text-brand-text-strong">
          الطلب من غير حساب
        </Link>
        <span className="mx-2 text-muted-2">·</span>
        <Link href="/" className="hover:text-brand-text-strong">
          رجوع للموقع
        </Link>
      </p>
      </main>
    </>
  );
}
