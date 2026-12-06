import Link from 'next/link';
import { redirect } from 'next/navigation';
import { PasswordForm } from '@/components/password-form';
import { sessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function StaffPasswordPage() {
  const user = await sessionUser();
  if (!user) redirect('/staff/login');

  return (
    <main className="mx-auto max-w-sm px-4 py-14">
      <h1 className="text-2xl font-black text-brand-deep">تغيير كلمة السر</h1>
      <p className="mt-2 text-sm text-stone-600" dir="ltr">
        {user.email}
      </p>

      <PasswordForm />

      <p className="mt-8 text-xs font-bold text-stone-500">
        <Link href="/staff" className="hover:text-brand-dark">
          رجوع للطلبات
        </Link>
      </p>
    </main>
  );
}
