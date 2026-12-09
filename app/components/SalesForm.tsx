'use client';

import { useState, useEffect, type FormEvent } from 'react';
import type { Sale } from '@/lib/definitions';
import { useRouter } from 'next/navigation';

interface SalesFormProps {
  currency: string;
  onSaleAdded?: (newSale: Sale) => void;
}

const DATE_STORAGE_KEY = 'salesFormDate';

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export default function SalesForm({ currency, onSaleAdded }: SalesFormProps) {
  const router = useRouter();
  const [date, setDate] = useState<string>(getTodayDate());
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedDate = window.localStorage.getItem(DATE_STORAGE_KEY);
      if (savedDate) {
        setDate(savedDate);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  function handleDateChange(nextDate: string) {
    setDate(nextDate);
    try {
      window.localStorage.setItem(DATE_STORAGE_KEY, nextDate);
    } catch {
      // Ignore storage write errors
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          amount: parsedAmount,
          description: description.trim() === '' ? null : description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to record sale.');
        return;
      }

      onSaleAdded?.(data as Sale);
      router.refresh(); // Refresh the page to show the new sale in the list
    
      // Reset amount and description while keeping date for convenience
      setAmount('');
      setDescription('');
    } catch {
      setError('A network error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">Record a Sale</h2>
      <p className="mt-1 text-xs text-gray-500">
        Enter transaction details below.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="sale-date" className="block text-sm font-medium text-gray-700">Date</label>
          <input
            id="sale-date"
            type="date"
            required
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            disabled={isSubmitting}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
          />
        </div>
        <div>
          <label htmlFor="sale-amount" className="block text-sm font-medium text-gray-700">Amount ({currency})</label>
          <input
            id="sale-amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isSubmitting}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
          />
        </div>
        <div>
          <label htmlFor="sale-description" className="block text-sm font-medium text-gray-700">Description <span className="font-normal text-gray-400">(optional)</span></label>
          <input
            id="sale-description"
            type="text"
            placeholder="e.g., Invoice #1042 or Walk-in customer"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmitting}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : 'Add Sale'}
        </button>
      </form>
    </div>
  );
}