import { z } from 'zod';
import { sql } from '@/lib/db';
import type { Expense } from '@/lib/definitions';
import {
  AmountSchema,
  DateSchema,
  OptionalTextSchema,
  type MutationResult,
} from '@/lib/validation';
import { getCurrentBusiness } from './business';

export const ExpenseInputSchema = z.object({
  date: DateSchema,
  amount: AmountSchema,
  category: z
    .string({ message: 'Category is required.' })
    .trim()
    .min(2, 'Category must have at least 2 characters.')
    .max(50, 'Category must have at most 50 characters.'),
  description: OptionalTextSchema,
});

// Returns the expenses of the logged-in user's business, or null if nobody is logged in.
export async function getExpensesForCurrentUser(): Promise<Expense[] | null> {
  const business = await getCurrentBusiness();
  if (!business) {
    return null;
  }

  const rows = await sql`
    SELECT
      id,
      business_id                 AS "businessId",
      to_char(date, 'YYYY-MM-DD') AS "date",
      amount::float8              AS "amount",
      category,
      description,
      created_at                  AS "createdAt"
    FROM expenses
    WHERE business_id = ${business.id}
    ORDER BY date DESC, id DESC
  `;
  return rows as unknown as Expense[];
}

// Validates the input and saves an expense for the logged-in user's business.
export async function createExpenseForCurrentUser(
  input: unknown
): Promise<MutationResult<Expense>> {
  const business = await getCurrentBusiness();
  if (!business) {
    return { ok: false, status: 401, error: 'You must be logged in.' };
  }

  const parsed = ExpenseInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: parsed.error.issues[0]?.message ?? 'Invalid expense data.',
    };
  }

  const { date, amount, category, description } = parsed.data;
  const rows = await sql`
    INSERT INTO expenses (business_id, date, amount, category, description)
    VALUES (${business.id}, ${date}, ${amount}, ${category}, ${description})
    RETURNING
      id,
      business_id                 AS "businessId",
      to_char(date, 'YYYY-MM-DD') AS "date",
      amount::float8              AS "amount",
      category,
      description,
      created_at                  AS "createdAt"
  `;
  return { ok: true, data: rows[0] as Expense };
}

// Validates the input and updates an expense, only if it belongs to the logged-in user's business.
export async function updateExpenseForCurrentUser(
  id: number,
  input: unknown
): Promise<MutationResult<Expense>> {
  const business = await getCurrentBusiness();
  if (!business) {
    return { ok: false, status: 401, error: 'You must be logged in.' };
  }

  const parsed = ExpenseInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: parsed.error.issues[0]?.message ?? 'Invalid expense data.',
    };
  }

  const { date, amount, category, description } = parsed.data;
  const rows = await sql`
    UPDATE expenses
    SET date = ${date}, amount = ${amount}, category = ${category}, description = ${description}
    WHERE id = ${id} AND business_id = ${business.id}
    RETURNING
      id,
      business_id                 AS "businessId",
      to_char(date, 'YYYY-MM-DD') AS "date",
      amount::float8              AS "amount",
      category,
      description,
      created_at                  AS "createdAt"
  `;

  if (rows.length === 0) {
    return { ok: false, status: 404, error: 'Expense not found.' };
  }
  return { ok: true, data: rows[0] as Expense };
}

// Deletes an expense, only if it belongs to the logged-in user's business.
export async function deleteExpenseForCurrentUser(
  id: number
): Promise<MutationResult<{ id: number }>> {
  const business = await getCurrentBusiness();
  if (!business) {
    return { ok: false, status: 401, error: 'You must be logged in.' };
  }

  const rows = await sql`
    DELETE FROM expenses
    WHERE id = ${id} AND business_id = ${business.id}
    RETURNING id
  `;

  if (rows.length === 0) {
    return { ok: false, status: 404, error: 'Expense not found.' };
  }
  return { ok: true, data: { id: rows[0].id as number } };
}
