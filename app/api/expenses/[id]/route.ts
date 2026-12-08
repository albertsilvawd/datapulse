import { deleteExpenseForCurrentUser, updateExpenseForCurrentUser } from '@/lib/data/expenses';
import { parseId } from '@/lib/validation';

type RouteContext = { params: Promise<{ id: string }> };

// PUT /api/expenses/:id: update an expense of the logged-in user's business
export async function PUT(request: Request, { params }: RouteContext): Promise<Response> {
  const id = parseId((await params).id);
  if (!id) {
    return Response.json({ error: 'Invalid expense id.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const result = await updateExpenseForCurrentUser(id, body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json(result.data);
}

// DELETE /api/expenses/:id: delete an expense of the logged-in user's business
export async function DELETE(_request: Request, { params }: RouteContext): Promise<Response> {
  const id = parseId((await params).id);
  if (!id) {
    return Response.json({ error: 'Invalid expense id.' }, { status: 400 });
  }

  const result = await deleteExpenseForCurrentUser(id);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json(result.data);
}
