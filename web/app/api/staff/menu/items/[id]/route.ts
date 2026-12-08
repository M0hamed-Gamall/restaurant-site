import { forwardMenuRequest } from '@/lib/menu-forwarding';

type Params = { params: Promise<{ id: string }> };

/** Editing a dish (name, price sizes, hiding it) and adding a size to it. */
export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  return forwardMenuRequest(`/api/menu/items/${id}`, request, 'PATCH');
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  return forwardMenuRequest(`/api/menu/items/${id}`, request, 'DELETE');
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  return forwardMenuRequest(`/api/menu/items/${id}/variants`, request, 'POST');
}
