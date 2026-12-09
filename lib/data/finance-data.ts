import { sql } from '@/lib/db';
import type { Business, Expense, Sale } from '@/lib/definitions';

export interface HistoryRow {
  id: string;
  recordId: number;
  businessId: number;
  date: string; // 'YYYY-MM-DD'
  type: 'sale' | 'expense';
  amount: number;
  category: string | null;
  description: string | null;
  createdAt: string;
}

export async function getBusinessFinancialRecords(
  business: Business
): Promise<HistoryRow[]> {
  const [salesRows, expenseRows] = await Promise.all([
    sql`
      SELECT
        id,
        business_id AS "businessId",
        to_char(date, 'YYYY-MM-DD') AS date,
        amount::float8 AS amount,
        description,
        created_at::text AS "createdAt"
      FROM sales
      WHERE business_id = ${business.id}
      ORDER BY date ASC, created_at ASC, id ASC
    `,
    sql`
      SELECT
        id,
        business_id AS "businessId",
        to_char(date, 'YYYY-MM-DD') AS date,
        amount::float8 AS amount,
        category,
        description,
        created_at::text AS "createdAt"
      FROM expenses
      WHERE business_id = ${business.id}
      ORDER BY date ASC, created_at ASC, id ASC
    `,
  ]);

  const sales = salesRows as unknown as Sale[];
  const expenses = expenseRows as unknown as Expense[];

  const combined: HistoryRow[] = [
    ...sales.map((s) => ({
      id: `sale-${s.id}`,
      recordId: s.id,
      businessId: s.businessId,
      date: s.date,
      type: 'sale' as const,
      amount: Number(s.amount),
      category: null,
      description: s.description,
      createdAt: s.createdAt,
    })),
    ...expenses.map((e) => ({
      id: `expense-${e.id}`,
      recordId: e.id,
      businessId: e.businessId,
      date: e.date,
      type: 'expense' as const,
      amount: Number(e.amount),
      category: e.category,
      description: e.description,
      createdAt: e.createdAt,
    })),
  ];

  return combined.sort((a, b) => {
    const dateDiff = a.date.localeCompare(b.date);
    if (dateDiff !== 0) return dateDiff;
    const createdDiff = a.createdAt.localeCompare(b.createdAt);
    if (createdDiff !== 0) return createdDiff;
    return a.recordId - b.recordId;
  });
}