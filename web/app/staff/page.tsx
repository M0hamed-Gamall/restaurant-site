import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LogoutButton } from '@/components/logout-button';
import { OrdersBoard } from '@/components/orders-board';
import { ordersOpenLabel } from '@/lib/format';
import { fetchStaffOrders, sessionToken, sessionUser } from '@/lib/session';
import type { StaffOrder } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const user = await sessionUser();
  const token = await sessionToken();
  if (!user || !token) redirect('/staff/login');

  let orders: StaffOrder[] = [];
  let failed = false;

  try {
    orders = await fetchStaffOrders(token);
  } catch {
    failed = true;
  }

  const open = orders.filter((order) => order.status !== 'delivered' && order.status !== 'cancelled').length;

  return (
    <>
      <header className="bg-brand-deep text-white">
        <div className="mx-auto max-w-3xl px-4 pb-5 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-[0.25em] text-sun">MAKANI · الطلبات</p>
              <h1 className="mt-1 text-2xl font-black">طلبات النهاردة</h1>
              <p className="mt-1 text-xs text-white/60" dir="ltr">
                {user.email} · {user.role}
              </p>
            </div>
            <LogoutButton />
          </div>

          <p className="mt-3 text-sm text-white/80">
            {orders.length === 0 ? 'مفيش طلبات لسه.' : ordersOpenLabel(open, orders.length)}
          </p>

          <nav className="mt-4 flex gap-5 text-xs font-extrabold" aria-label="أقسام الموظفين">
            <span className="border-b-2 border-sun pb-1 text-white">الطلبات</span>
            {user.role === 'admin' ? (
              <Link href="/staff/menu" className="pb-1 text-white/70 hover:text-white">
                تعديل المنيو
              </Link>
            ) : null}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        {failed ? (
          <p className="mt-6 rounded-2xl bg-surface p-4 text-sm text-fg-soft ring-1 ring-danger-line">
            مش قادرين نجيب الطلبات دلوقتي. جرّب تحدّث الصفحة، ولو فضلت كده يبقى فيه مشكلة في الاتصال بالـ API.
          </p>
        ) : (
          <OrdersBoard orders={orders} />
        )}

        <p className="mt-8 flex flex-wrap gap-4 text-xs font-bold text-muted">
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
