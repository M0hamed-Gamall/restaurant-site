import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AutoRefresh } from '@/components/auto-refresh';
import { CustomerLogoutButton } from '@/components/customer-logout-button';
import { DeliveryCountdown } from '@/components/delivery-countdown';
import { SiteHeader } from '@/components/site-header';
import { formatEgp, formatOrderTime } from '@/lib/format';
import { customerStatusLabel, STATUS_STYLES } from '@/lib/order-status';
import { customerToken, customerUser, fetchMyOrders } from '@/lib/customer-session';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function MyOrdersPage() {
  const user = await customerUser();
  const token = await customerToken();
  if (!user || !token) redirect('/account/login');

  let orders: Order[] = [];
  let failed = false;

  try {
    orders = await fetchMyOrders(token);
  } catch {
    failed = true;
  }

  return (
    <>
      <SiteHeader />

      <header className="bg-brand-deep text-white">
        <div className="mx-auto max-w-3xl px-4 pb-6 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-[0.25em] text-sun">MAKANI</p>
              <h1 className="mt-1 text-2xl font-black">طلباتي</h1>
              <p className="mt-1 text-xs text-white/60" dir="ltr">
                {user.phone}
              </p>
            </div>
            <CustomerLogoutButton />
          </div>
        </div>
      </header>

      <AutoRefresh />

      <main className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        {failed ? (
          <p className="mt-6 rounded-2xl bg-white p-4 text-sm text-stone-700 ring-1 ring-red-200">
            مش قادرين نجيب طلباتك دلوقتي. جرّب تحدّث الصفحة.
          </p>
        ) : orders.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
            <p className="font-bold text-stone-900">مفيش طلبات على الحساب ده لسه.</p>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              الطلبات اللي بتتعمل من غير حساب مش بتظهر هنا، حتى لو بنفس الرقم، لأننا بنتأكد من
              صاحب الرقم بعدين.
            </p>
            <Link href="/order" className="mt-4 inline-block rounded-xl bg-brand px-4 py-3 text-sm font-extrabold text-white">
              اطلب دلوقتي
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {orders.map((order) => (
              <article key={`${order.number}-${order.createdAt}`} className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
                <header className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-stone-500">
                    {order.number ? `#${order.number}` : 'طلب'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${STATUS_STYLES[order.status] ?? ''}`}
                  >
                    {customerStatusLabel(order.status)}
                  </span>
                </header>

                <p className="mt-1 text-xs text-stone-400">{formatOrderTime(order.createdAt)}</p>

                {order.confirmedAt && (order.status === 'confirmed' || order.status === 'preparing') ? (
                  <DeliveryCountdown confirmedAt={order.confirmedAt} />
                ) : null}

                {order.status === 'out_for_delivery' ? (
                  <p className="mt-2 rounded-xl bg-purple-50 px-3 py-2 text-xs font-bold text-purple-900 ring-1 ring-purple-200">
                    الطلب خرج مع الدليفري وفي الطريق إليك.
                  </p>
                ) : null}

                <ul className="mt-3 space-y-1 border-t border-stone-100 pt-3 text-sm text-stone-700">
                  {order.items.map((line) => (
                    <li key={`${line.menuItemId}-${line.variantId}`} className="flex justify-between gap-3">
                      <span>
                        {line.quantity} × {line.name}
                        {line.variantLabel ? ` — ${line.variantLabel}` : ''}
                      </span>
                      <span className="shrink-0 text-stone-500">{formatEgp(line.lineTotalEgp)}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-2 flex justify-between border-t border-stone-100 pt-2 text-sm font-black text-brand-deep">
                  <span>الإجمالي</span>
                  <span>{formatEgp(order.totalEgp)}</span>
                </p>
              </article>
            ))}
          </div>
        )}

        <p className="mt-8 flex flex-wrap gap-4 text-xs font-bold text-stone-500">
          <Link href="/order" className="hover:text-brand-dark">
            اطلب تاني
          </Link>
          <Link href="/" className="hover:text-brand-dark">
            الموقع
          </Link>
        </p>
      </main>
    </>
  );
}
