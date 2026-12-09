import type { Metadata } from 'next';
import type { Expense } from '@/lib/definitions';
import { getExpensesForCurrentUser } from '@/lib/data/expenses';
import ExpenseForm from '@/app/components/ExpenseForm';
import ExpenseList from '@/app/components/ExpenseList';

export const metadata: Metadata = {
  title: 'Expenses',
  description: 'Track and categorize your business expenses in DataPulse.',
};

export const dynamic = 'force-dynamic';

async function loadExpenses(): Promise<{
  expenses: Expense[];
  fetchError: string | null;
}> {
  try {
    const rows = await getExpensesForCurrentUser();

    if (!rows) {
      return { expenses: [], fetchError: 'You must be logged in.' };
    }

    const expenses: Expense[] = rows.map((row) => ({
      ...row,
      amount: Number(row.amount),
    }));

    return { expenses, fetchError: null };
  } catch {
    return { expenses: [], fetchError: 'Unable to load expenses history.' };
  }
}

export default async function ExpensesPage() {
  const currency = 'USD';
  const { expenses, fetchError } = await loadExpenses();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Expenses</h1>
        <p className="mt-1 text-sm text-gray-700">
          Record new expenses and view your spending history.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="lg:col-span-1">
          <ExpenseForm currency={currency} />
        </section>

        <section className="lg:col-span-2">
          {fetchError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900"
            >
              {fetchError}
            </div>
          ) : (
            <ExpenseList expenses={expenses} currency={currency} />
          )}
        </section>
      </div>
    </main>
  );
}
