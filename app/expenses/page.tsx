// app/expenses.tsx (or app/expenses/page.tsx)
'use client';

import { useEffect, useState } from 'react';
import type { Expense } from '@/lib/definitions';
import ExpenseForm from '@/app/components/ExpenseForm';
import ExpenseList from '@/app/components/ExpenseList';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const currency = 'USD';

  useEffect(() => {
    async function loadExpenses() {
      try {
        const response = await fetch('/api/expenses');
        const data = await response.json();

        if (!response.ok) {
          setFetchError(data.error || 'Failed to load expenses.');
          return;
        }

        setExpenses(data as Expense[]);
      } catch {
        setFetchError('Unable to load expenses history.');
      } finally {
        setIsLoading(false);
      }
    }

    loadExpenses();
  }, []);

  function handleExpenseAdded(newExpense: Expense) {
    setExpenses((prev) =>
      [newExpense, ...prev].sort((a, b) => {
        if (a.date !== b.date) {
          return b.date.localeCompare(a.date);
        }
        return b.id - a.id;
      })
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Expenses
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Record new expenses and view your spending history.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="lg:col-span-1">
          <ExpenseForm currency={currency} onExpenseAdded={handleExpenseAdded} />
        </section>

        <section className="lg:col-span-2">
          {isLoading ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500 shadow-sm">
              Loading expenses...
            </div>
          ) : fetchError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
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