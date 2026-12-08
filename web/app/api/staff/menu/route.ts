import { forwardMenuRequest } from '@/lib/menu-forwarding';

/** The admin menu (hidden dishes included) and creating a new category. */
export async function GET(request: Request) {
  return forwardMenuRequest('/api/menu/admin', request, 'GET');
}

export async function POST(request: Request) {
  return forwardMenuRequest('/api/menu/categories', request, 'POST');
}
