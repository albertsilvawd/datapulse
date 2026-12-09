import { deleteSaleForCurrentUser, updateSaleForCurrentUser } from '@/lib/data/sales';
import { parseId } from '@/lib/validation';

type RouteContext = { params: Promise<{ id: string }> };

// PUT /api/sales/:id: update a sale of the logged-in user's business
export async function PUT(request: Request, { params }: RouteContext): Promise<Response> {
  const id = parseId((await params).id);
  if (!id) {
    return Response.json({ error: 'Invalid sale id.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const result = await updateSaleForCurrentUser(id, body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json(result.data);
}

// DELETE /api/sales/:id: delete a sale of the logged-in user's business
export async function DELETE(_request: Request, { params }: RouteContext): Promise<Response> {
  const id = parseId((await params).id);
  if (!id) {
    return Response.json({ error: 'Invalid sale id.' }, { status: 400 });
  }

  const result = await deleteSaleForCurrentUser(id);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json(result.data);
}
