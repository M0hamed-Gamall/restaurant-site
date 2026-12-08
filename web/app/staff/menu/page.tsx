import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LogoutButton } from '@/components/logout-button';
import { MenuEditor } from '@/components/menu-editor';
import { fetchAdminMenu, sessionToken, sessionUser } from '@/lib/session';
import type { AdminMenuCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function StaffMenuPage() {
  const user = await sessionUser();
  const token = await sessionToken();
  if (!user || !token) redirect('/staff/login');

  // The menu desk is the admin's, not every staff login's. A staff account
  // that opens this page directly gets told so instead of an empty screen.
  if (user.role !== 'admin') {
    return (
      <>
        <header className="bg-brand-deep text-white">
          <div className="mx-auto max-w-3xl px-4 pb-5 pt-5 sm:px-6">
            <p className="text-[11px] font-bold tracking-[0.25em] text-sun">MAKANI · المنيو</p>
            <h1 className="mt-1 text-2xl font-black">تعديل المنيو</h1>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
          <p className="mt-6 rounded-2xl bg-surface p-5 text-sm leading-relaxed text-fg-soft ring-1 ring-line">
            تعديل المنيو للأدمن بس. الحساب اللي انت داخل بيه ({user.email}) حساب موظف، فبيشوف
            الطلبات بس. ارجع{' '}
            <Link href="/staff" className="font-black text-brand-text-strong hover:underline">
              للطلبات
            </Link>
            .
          </p>
        </main>
      </>
    );
  }

  let categories: AdminMenuCategory[] = [];
  let failed = false;

  try {
    categories = await fetchAdminMenu(token);
  } catch {
    failed = true;
  }

  return (
    <>
      <header className="bg-brand-deep text-white">
        <div className="mx-auto max-w-3xl px-4 pb-5 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-[0.25em] text-sun">MAKANI · المنيو</p>
              <h1 className="mt-1 text-2xl font-black">تعديل المنيو</h1>
              <p className="mt-1 text-xs text-white/60" dir="ltr">
                {user.email} · {user.role}
              </p>
            </div>
            <LogoutButton />
          </div>
          <p className="mt-3 text-sm text-white/80">
            ضيف صنف أو غيّر سعر أو اخفي طبق. التعديل بيبان للزباين على طول.
          </p>

          <nav className="mt-4 flex gap-5 text-xs font-extrabold" aria-label="أقسام الموظفين">
            <Link href="/staff" className="pb-1 text-white/70 hover:text-white">
              الطلبات
            </Link>
            <span className="border-b-2 border-sun pb-1 text-white">تعديل المنيو</span>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        {failed ? (
          <p className="mt-6 rounded-2xl bg-surface p-4 text-sm text-fg-soft ring-1 ring-danger-line">
            مش قادرين نجيب المنيو دلوقتي. جرّب تحدّث الصفحة، ولو فضلت كده يبقى فيه مشكلة في الاتصال بالـ API.
          </p>
        ) : (
          <MenuEditor initialCategories={categories} />
        )}

        <p className="mt-8 flex flex-wrap gap-4 text-xs font-bold text-muted">
          <Link href="/staff" className="hover:text-brand-text-strong">
            ← الطلبات
          </Link>
          <Link href="/staff/password" className="hover:text-brand-text-strong">
            تغيير كلمة السر
          </Link>
          <Link href="/" className="hover:text-brand-text-strong">
            الموقع
          </Link>
        </p>
      </main>
    </>
  );
}
