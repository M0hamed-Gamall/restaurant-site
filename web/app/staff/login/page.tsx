import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/login-form';
import { sessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function StaffLoginPage() {
  const user = await sessionUser();
  if (user) redirect('/staff');

  return (
    <main className="mx-auto max-w-sm px-4 py-14">
      <p className="text-[11px] font-bold tracking-[0.25em] text-brand-text">MAKANI</p>
      <h1 className="mt-2 text-2xl font-black text-brand-deep-text">دخول الموظفين</h1>
      <p className="mt-2 text-sm text-muted">
        الصفحة دي للمطعم بس. العملاء بيطلبوا من غير حساب.
      </p>

      <LoginForm />

      <p className="mt-8 text-xs font-bold text-muted">
        <Link href="/" className="hover:text-brand-text-strong">
          رجوع للموقع
        </Link>
      </p>
    </main>
  );
}
