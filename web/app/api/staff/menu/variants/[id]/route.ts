import { forwardMenuRequest } from '@/lib/menu-forwarding';

type Params = { params: Promise<{ id: string }> };

/** Editing a size's label or price, and removing a size nobody ordered yet. */
export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  return forwardMenuRequest(`/api/menu/variants/${id}`, request, 'PATCH');
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  return forwardMenuRequest(`/api/menu/variants/${id}`, request, 'DELETE');
}
