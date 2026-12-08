'use client';

import { useState } from 'react';
import { formatEgp } from '@/lib/format';
import type { AdminMenuCategory, AdminMenuItem, AdminMenuVariant } from '@/lib/types';

const ERROR_MESSAGES: Record<string, string> = {
  slug_taken: 'الاسم المختصر ده مستخدم قبل كده. جرّب اسم تاني.',
  category_has_items: 'القسم ده لسه فيه أصناف. امسح الأصناف الأول أو انقلها.',
  variant_in_use: 'المقاس ده اتطلب قبل كده، فمينفعش يتمسح. غيّر سعره لو محتاج.',
  invalid_category: 'اتأكد من اسم القسم والاسم المختصر.',
  invalid_item: 'اتأكد من اسم الصنف والأسعار.',
  invalid_variant: 'اتأكد من السعر: رقم أكبر من أو يساوي صفر.',
  forbidden: 'الحساب ده مش أدمن، فمقدرش يعدّل المنيو.',
  unauthorized: 'الجلسة خلصت. سجّل دخول تاني من صفحة الموظفين.',
};

function errorMessage(error: string | undefined): string {
  if (!error) return 'حصلت مشكلة. جرّب تاني.';
  return ERROR_MESSAGES[error] ?? 'حصلت مشكلة. جرّب تاني.';
}

type ApiResult = {
  categories?: AdminMenuCategory[];
  category?: { id: number; slug: string; name: string; note: string; position: number };
  error?: string;
  result?: string;
};

async function call(path: string, method: string, body?: unknown): Promise<ApiResult> {
  const response = await fetch(path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return {};
  return (await response.json().catch(() => ({ error: 'request_failed' }))) as ApiResult;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-extrabold text-muted">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-brand-text';
const smallButton =
  'rounded-lg px-3 py-2 text-xs font-extrabold transition disabled:opacity-50';
const primaryButton = `${smallButton} bg-brand text-white hover:bg-brand-dark`;
const quietButton = `${smallButton} border border-line text-muted hover:text-fg`;

function VariantRow({
  itemId,
  variant,
  onSaved,
  onError,
}: {
  itemId: number;
  variant: AdminMenuVariant;
  onSaved: (categories: AdminMenuCategory[]) => void;
  onError: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const price = Number(data.get('priceEgp'));
    setBusy(true);
    try {
      const result = await call(`/api/staff/menu/variants/${variant.id}`, 'PATCH', {
        label: String(data.get('label') ?? '').trim(),
        priceEgp: price,
      });
      if (result.error) onError(errorMessage(result.error));
      else if (result.categories) onSaved(result.categories);
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`امسح المقاس "${variant.label || 'من غير اسم'}"؟`)) return;
    setBusy(true);
    try {
      const result = await call(`/api/staff/menu/variants/${variant.id}`, 'DELETE');
      if (result.error) onError(errorMessage(result.error));
      else onSaved((await call('/api/staff/menu', 'GET')).categories ?? []);
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-wrap items-end gap-2 rounded-lg bg-surface-3 px-3 py-2.5">
      <label className="w-20">
        <span className="mb-1 block text-[11px] font-extrabold text-muted">المقاس</span>
        <input name="label" defaultValue={variant.label} placeholder="ربع" className={inputClass} />
      </label>
      <label className="w-28">
        <span className="mb-1 block text-[11px] font-extrabold text-muted">السعر (جنيه)</span>
        <input
          name="priceEgp"
          type="number"
          min={0}
          step="0.5"
          defaultValue={variant.priceEgp}
          inputMode="decimal"
          className={inputClass}
          dir="ltr"
        />
      </label>
      <span className="pb-2 text-xs font-bold text-muted">{formatEgp(variant.priceEgp)}</span>
      <span className="ms-auto flex gap-2">
        <button type="submit" disabled={busy} className={primaryButton}>
          حفظ السعر
        </button>
        <button type="button" disabled={busy} onClick={remove} className={quietButton}>
          امسح
        </button>
      </span>
    </form>
  );
}

function ItemCard({
  item,
  onSaved,
  onError,
}: {
  item: AdminMenuItem;
  onSaved: (categories: AdminMenuCategory[]) => void;
  onError: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [showAddVariant, setShowAddVariant] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    try {
      const result = await call(`/api/staff/menu/items/${item.id}`, 'PATCH', body);
      if (result.error) onError(errorMessage(result.error));
      else if (result.categories) onSaved(result.categories);
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`امسح "${item.name}" من المنيو؟ لو اتطلب قبل كده هيتخفي بس.`)) return;
    setBusy(true);
    try {
      const result = await call(`/api/staff/menu/items/${item.id}`, 'DELETE');
      if (result.error) onError(errorMessage(result.error));
      else {
        if (result.categories) onSaved(result.categories);
        if (result.result === 'hidden') onError('الصنف ده اتطلب قبل كده، فاتخفى من المنيو بدل ما يتمسح.');
      }
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  async function addVariant(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const result = await call(`/api/staff/menu/items/${item.id}/variants`, 'POST', {
        label: String(data.get('label') ?? '').trim(),
        priceEgp: Number(data.get('priceEgp')),
      });
      if (result.error) onError(errorMessage(result.error));
      else if (result.categories) {
        onSaved(result.categories);
        setShowAddVariant(false);
      }
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  async function saveDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await patch({
      name: String(data.get('name') ?? '').trim(),
      description: String(data.get('description') ?? '').trim(),
      isNew: data.get('isNew') === 'on',
    });
    setShowEdit(false);
  }

  return (
    <article className={`rounded-2xl bg-surface p-4 ring-1 ring-line ${item.isAvailable ? '' : 'opacity-70'}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="text-base font-black text-fg">
            {item.name}
            {item.isNew ? <span className="ms-2 rounded-sm bg-brand px-1.5 py-0.5 text-[10px] font-extrabold text-white">جديد</span> : null}
            {!item.isAvailable ? <span className="ms-2 rounded-sm bg-surface-3 px-1.5 py-0.5 text-[10px] font-extrabold text-muted">مخفي</span> : null}
          </h4>
          {item.description ? <p className="mt-1 text-xs leading-relaxed text-muted">{item.description}</p> : null}
        </div>
        <span className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => patch({ isAvailable: !item.isAvailable })}
            className={quietButton}
          >
            {item.isAvailable ? 'اخفيه من المنيو' : 'رجّعه للمنيو'}
          </button>
          <button type="button" disabled={busy} onClick={() => setShowEdit((value) => !value)} className={quietButton}>
            عدّل الاسم
          </button>
          <button type="button" disabled={busy} onClick={remove} className={quietButton}>
            امسح
          </button>
        </span>
      </div>

      {showEdit ? (
        <form onSubmit={saveDetails} className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
          <Field label="اسم الصنف">
            <input name="name" defaultValue={item.name} required className={inputClass} />
          </Field>
          <Field label="وصف قصير (اختياري)">
            <input name="description" defaultValue={item.description} className={inputClass} />
          </Field>
          <label className="flex items-center gap-2 text-sm font-bold text-fg-soft">
            <input type="checkbox" name="isNew" defaultChecked={item.isNew} className="h-4 w-4 accent-[#e11d22]" />
            علامة «جديد»
          </label>
          <div>
            <button type="submit" disabled={busy} className={primaryButton}>
              حفظ
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-3 space-y-2">
        {item.variants.length === 0 ? (
          <p className="rounded-lg bg-surface-3 px-3 py-2 text-xs font-bold text-muted">
            الصنف ده لسه من غير سعر، فمش باين للزباين. ضيف مقاس وسعر.
          </p>
        ) : (
          item.variants.map((variant) => (
            <VariantRow key={variant.id} itemId={item.id} variant={variant} onSaved={onSaved} onError={onError} />
          ))
        )}
      </div>

      {showAddVariant ? (
        <form onSubmit={addVariant} className="mt-2 flex flex-wrap items-end gap-2 rounded-lg bg-surface-3 px-3 py-2.5">
          <label className="w-20">
            <span className="mb-1 block text-[11px] font-extrabold text-muted">المقاس</span>
            <input name="label" placeholder="ربع" className={inputClass} />
          </label>
          <label className="w-28">
            <span className="mb-1 block text-[11px] font-extrabold text-muted">السعر (جنيه)</span>
            <input name="priceEgp" type="number" min={0} step="0.5" required inputMode="decimal" className={inputClass} dir="ltr" />
          </label>
          <button type="submit" disabled={busy} className={primaryButton}>
            ضيف المقاس
          </button>
        </form>
      ) : (
        <button type="button" disabled={busy} onClick={() => setShowAddVariant(true)} className={`${quietButton} mt-2`}>
          + ضيف مقاس وسعر
        </button>
      )}
    </article>
  );
}

function AddItemForm({
  categoryId,
  onSaved,
  onError,
}: {
  categoryId: number;
  onSaved: (categories: AdminMenuCategory[]) => void;
  onError: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [variantRows, setVariantRows] = useState(1);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const variants: { label: string; priceEgp: number }[] = [];
    for (let index = 0; index < variantRows; index += 1) {
      const price = Number(data.get(`price-${index}`));
      if (Number.isFinite(price)) {
        variants.push({ label: String(data.get(`label-${index}`) ?? '').trim(), priceEgp: price });
      }
    }
    setBusy(true);
    try {
      const result = await call(`/api/staff/menu/categories/${categoryId}/items`, 'POST', {
        name: String(data.get('name') ?? '').trim(),
        description: String(data.get('description') ?? '').trim(),
        variants,
      });
      if (result.error) onError(errorMessage(result.error));
      else if (result.categories) {
        onSaved(result.categories);
        setOpen(false);
        setVariantRows(1);
      }
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${primaryButton} mt-3`}>
        + ضيف صنف جديد
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-3 rounded-2xl bg-surface p-4 ring-1 ring-line">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="اسم الصنف">
          <input name="name" required placeholder="مثال: كفتة" className={inputClass} />
        </Field>
        <Field label="وصف قصير (اختياري)">
          <input name="description" placeholder="مثال: مع العيش والسلطة" className={inputClass} />
        </Field>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-extrabold text-muted">المقاسات والأسعار</p>
        {Array.from({ length: variantRows }, (_, index) => (
          <div key={index} className="flex flex-wrap items-end gap-2">
            <label className="w-24">
              <span className="mb-1 block text-[11px] font-extrabold text-muted">المقاس</span>
              <input name={`label-${index}`} placeholder={index === 0 ? 'ربع' : 'نص'} className={inputClass} />
            </label>
            <label className="w-28">
              <span className="mb-1 block text-[11px] font-extrabold text-muted">السعر (جنيه)</span>
              <input
                name={`price-${index}`}
                type="number"
                min={0}
                step="0.5"
                required
                inputMode="decimal"
                className={inputClass}
                dir="ltr"
              />
            </label>
          </div>
        ))}
        <button type="button" onClick={() => setVariantRows((count) => Math.min(6, count + 1))} className={quietButton}>
          + مقاس تاني
        </button>
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className={primaryButton}>
          ضيف الصنف
        </button>
        <button type="button" disabled={busy} onClick={() => setOpen(false)} className={quietButton}>
          إلغاء
        </button>
      </div>
    </form>
  );
}

function CategorySection({
  category,
  onSaved,
  onError,
}: {
  category: AdminMenuCategory;
  onSaved: (categories: AdminMenuCategory[]) => void;
  onError: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  async function remove() {
    if (category.items.length > 0) {
      onError('القسم ده لسه فيه أصناف. امسح الأصناف الأول.');
      return;
    }
    if (!window.confirm(`امسح قسم "${category.name}"؟`)) return;
    setBusy(true);
    try {
      const result = await call(`/api/staff/menu/categories/${category.id}`, 'DELETE');
      if (result.error) onError(errorMessage(result.error));
      else onSaved((await call('/api/staff/menu', 'GET')).categories ?? []);
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const result = await call(`/api/staff/menu/categories/${category.id}`, 'PATCH', {
        name: String(data.get('name') ?? '').trim(),
        note: String(data.get('note') ?? '').trim(),
      });
      if (result.error) onError(errorMessage(result.error));
      else if (result.categories) {
        onSaved(result.categories);
        setShowEdit(false);
      }
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl bg-cream p-4 ring-1 ring-line sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="display text-xl text-fg">{category.name}</h3>
          <p className="mt-1 text-xs font-bold text-muted">
            {category.items.length} صنف · الاسم المختصر: <span dir="ltr">{category.slug}</span>
          </p>
          {category.note ? <p className="mt-1 text-xs text-muted">{category.note}</p> : null}
        </div>
        <span className="flex gap-2">
          <button type="button" disabled={busy} onClick={() => setShowEdit((value) => !value)} className={quietButton}>
            عدّل القسم
          </button>
          <button type="button" disabled={busy} onClick={remove} className={quietButton}>
            امسح القسم
          </button>
        </span>
      </div>

      {showEdit ? (
        <form onSubmit={saveCategory} className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
          <Field label="اسم القسم">
            <input name="name" defaultValue={category.name} required className={inputClass} />
          </Field>
          <Field label="ملحوظة تحت الاسم (اختياري)">
            <input name="note" defaultValue={category.note} className={inputClass} />
          </Field>
          <div>
            <button type="submit" disabled={busy} className={primaryButton}>
              حفظ
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-4 space-y-3">
        {category.items.map((item) => (
          <ItemCard key={item.id} item={item} onSaved={onSaved} onError={onError} />
        ))}
      </div>

      <AddItemForm categoryId={category.id} onSaved={onSaved} onError={onError} />
    </section>
  );
}

export function MenuEditor({ initialCategories }: { initialCategories: AdminMenuCategory[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [busy, setBusy] = useState(false);

  function onSaved(next: AdminMenuCategory[]) {
    setCategories(next);
    setError('');
    setMessage('اتحفظ. المنيو اللي الزباين شايفينه اتحدّث.');
  }

  function onError(text: string) {
    setError(text);
    setMessage('');
  }

  async function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const result = await call('/api/staff/menu', 'POST', {
        slug: String(data.get('slug') ?? '')
          .trim()
          .toLowerCase(),
        name: String(data.get('name') ?? '').trim(),
        note: String(data.get('note') ?? '').trim(),
      });
      if (result.error) onError(errorMessage(result.error));
      else if (result.category) {
        const fresh = await call('/api/staff/menu', 'GET');
        if (fresh.categories) onSaved(fresh.categories);
        setShowAddCategory(false);
      }
    } catch {
      onError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 space-y-5">
      {message ? <p className="rounded-xl bg-ok-bg p-3 text-sm font-bold text-ok-fg ring-1 ring-ok-line">{message}</p> : null}
      {error ? <p className="rounded-xl bg-danger-bg p-3 text-sm font-bold text-danger-fg ring-1 ring-danger-line">{error}</p> : null}

      {categories.map((category) => (
        <CategorySection key={category.id} category={category} onSaved={onSaved} onError={onError} />
      ))}

      {showAddCategory ? (
        <form onSubmit={addCategory} className="space-y-3 rounded-2xl bg-surface p-4 ring-1 ring-line">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="اسم القسم">
              <input name="name" required placeholder="مثال: شوربة" className={inputClass} />
            </Field>
            <Field label="الاسم المختصر (إنجليزي، من غير مسافات)">
              <input name="slug" required placeholder="soups" className={inputClass} dir="ltr" />
            </Field>
            <Field label="ملحوظة (اختياري)">
              <input name="note" placeholder="" className={inputClass} />
            </Field>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className={primaryButton}>
              ضيف القسم
            </button>
            <button type="button" disabled={busy} onClick={() => setShowAddCategory(false)} className={quietButton}>
              إلغاء
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setShowAddCategory(true)} className={`${primaryButton} px-4 py-3 text-sm`}>
          + ضيف قسم جديد
        </button>
      )}
    </div>
  );
}
