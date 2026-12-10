import type { Metadata } from 'next';
import Alert from '@/app/components/Alert';
import PageHeader from '@/app/components/PageHeader';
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
      <PageHeader
        title="Expenses"
        description="Record new expenses and view your spending history."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="lg:col-span-1">
          <ExpenseForm currency={currency} />
        </section>

        <section className="lg:col-span-2">
          {fetchError ? (
            <Alert className="rounded-xl p-6">{fetchError}</Alert>
          ) : (
            <ExpenseList expenses={expenses} currency={currency} />
          )}
        </section>
      </div>
    </main>
  );
}
