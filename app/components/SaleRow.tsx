'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Sale } from '@/lib/definitions';

interface SaleRowProps {
  sale: Sale;
  formattedAmount: string;
}

const inputClass =
  'w-full rounded-md border border-gray-300 px-2 py-1 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';
const linkButtonClass =
  'rounded-md px-2 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50';

export default function SaleRow({ sale, formattedAmount }: SaleRowProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [date, setDate] = useState(sale.date);
  const [amount, setAmount] = useState(String(sale.amount));
  const [description, setDescription] = useState(sale.description ?? '');
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startEditing() {
    setDate(sale.date);
    setAmount(String(sale.amount));
    setDescription(sale.description ?? '');
    setError(null);
    setIsEditing(true);
  }

  async function saveChanges() {
    setIsBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/sales/${sale.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          amount: Number(amount),
          description: description.trim() === '' ? null : description.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Failed to update sale.');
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

  async function deleteSale() {
    if (
      !window.confirm(
        `Delete the sale of ${formattedAmount} on ${sale.date}? This cannot be undone.`
      )
    ) {
      return;
    }
    setIsBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/sales/${sale.id}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to delete sale.');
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
            aria-label="Sale date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={isBusy}
            className={inputClass}
          />
        </td>
        <td className="px-6 py-3">
          <input
            type="text"
            aria-label="Sale description"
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
            aria-label="Sale amount"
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
      <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">{sale.date}</td>
      <td className="px-6 py-4 text-gray-600">
        {sale.description ? (
          sale.description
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
          aria-label={`Edit sale of ${formattedAmount} on ${sale.date}`}
          className={`${linkButtonClass} text-indigo-900 hover:bg-indigo-50`}
        >
          Edit
        </button>
        <button
          type="button"
          onClick={deleteSale}
          disabled={isBusy}
          aria-label={`Delete sale of ${formattedAmount} on ${sale.date}`}
          className={`${linkButtonClass} ml-2 text-red-900 hover:bg-red-50`}
        >
          {isBusy ? 'Deleting...' : 'Delete'}
        </button>
        {errorMessage}
      </td>
    </tr>
  );
}
