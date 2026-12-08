import { forwardMenuRequest } from '@/lib/menu-forwarding';

type Params = { params: Promise<{ id: string }> };

/** Renaming a category, deleting an empty one, and adding a dish to it. */
export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  return forwardMenuRequest(`/api/menu/categories/${id}`, request, 'PATCH');
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  return forwardMenuRequest(`/api/menu/categories/${id}`, request, 'DELETE');
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  return forwardMenuRequest(`/api/menu/categories/${id}/items`, request, 'POST');
}
