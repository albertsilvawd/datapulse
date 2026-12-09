'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Expense } from '@/lib/definitions';

interface ExpenseRowProps {
  expense: Expense;
  formattedAmount: string;
}

const inputClass =
  'w-full rounded-md border border-gray-300 px-2 py-1 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';
const linkButtonClass =
  'rounded-md px-2 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50';

export default function ExpenseRow({ expense, formattedAmount }: ExpenseRowProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [date, setDate] = useState(expense.date);
  const [amount, setAmount] = useState(String(expense.amount));
  const [category, setCategory] = useState(expense.category);
  const [description, setDescription] = useState(expense.description ?? '');
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startEditing() {
    setDate(expense.date);
    setAmount(String(expense.amount));
    setCategory(expense.category);
    setDescription(expense.description ?? '');
    setError(null);
    setIsEditing(true);
  }

  async function saveChanges() {
    setIsBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/expenses/${expense.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          amount: Number(amount),
          category: category.trim(),
          description: description.trim() === '' ? null : description.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Failed to update expense.');
        return;
      }
      setIsEditing(false);
      router.refresh();
    } catch {
      setError('A network error occurred. Please try again.');
    } finally {
      setIsBusy(false);
    }
  }

  async function deleteExpense() {
    if (
      !window.confirm(
        `Delete the expense of ${formattedAmount} on ${expense.date}? This cannot be undone.`
      )
    ) {
      return;
    }
    setIsBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/expenses/${expense.id}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to delete expense.');
        return;
      }
      router.refresh();
    } catch {
      setError('A network error occurred. Please try again.');
    } finally {
      setIsBusy(false);
    }
  }

  const errorMessage = error && (
    <p role="alert" className="mt-1 text-xs text-red-900">
      {error}
    </p>
  );

  if (isEditing) {
    return (
      <tr className="bg-indigo-50/40">
        <td className="px-6 py-3">
          <input
            type="date"
            aria-label="Expense date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={isBusy}
            className={inputClass}
          />
        </td>
        <td className="px-6 py-3">
          <input
            type="text"
            aria-label="Expense category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={isBusy}
            className={inputClass}
          />
        </td>
        <td className="px-6 py-3">
          <input
            type="text"
            aria-label="Expense description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isBusy}
            className={inputClass}
          />
        </td>
        <td className="px-6 py-3">
          <input
            type="number"
            step="0.01"
            min="0.01"
            aria-label="Expense amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isBusy}
            className={`${inputClass} text-right`}
          />
        </td>
        <td className="whitespace-nowrap px-6 py-3 text-right">
          <button
            type="button"
            onClick={saveChanges}
            disabled={isBusy}
            className={`${linkButtonClass} bg-indigo-900 text-white hover:bg-indigo-950`}
          >
            {isBusy ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            disabled={isBusy}
            className={`${linkButtonClass} ml-2 text-gray-700 hover:bg-gray-100`}
          >
            Cancel
          </button>
          {errorMessage}
        </td>
      </tr>
    );
  }

  return (
    <tr className="hover:bg-gray-50">
      <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">{expense.date}</td>
      <td className="whitespace-nowrap px-6 py-4">
        <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
          {expense.category}
        </span>
      </td>
      <td className="px-6 py-4 text-gray-600">
        {expense.description ? (
          expense.description
        ) : (
          <span className="italic text-gray-700">No description</span>
        )}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-gray-900">
        {formattedAmount}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right">
        <button
          type="button"
          onClick={startEditing}
          disabled={isBusy}
          aria-label={`Edit expense of ${formattedAmount} on ${expense.date}`}
          className={`${linkButtonClass} text-indigo-900 hover:bg-indigo-50`}
        >
          Edit
        </button>
        <button
          type="button"
          onClick={deleteExpense}
          disabled={isBusy}
          aria-label={`Delete expense of ${formattedAmount} on ${expense.date}`}
          className={`${linkButtonClass} ml-2 text-red-900 hover:bg-red-50`}
        >
          {isBusy ? 'Deleting...' : 'Delete'}
        </button>
        {errorMessage}
      </td>
    </tr>
  );
}
