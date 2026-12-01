// app/sales.tsx (or app/sales/page.tsx)
'use client';

import { useEffect, useState } from 'react';
import type { Sale } from '@/lib/definitions';
import SalesForm from '@/app/components/SalesForm';
import SalesList from '@/app/components/SalesList';

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Set default currency or pass dynamically if you have a business endpoint/context
  const currency = 'USD';

  useEffect(() => {
    async function loadSales() {
      try {
        const response = await fetch('/api/sales');
        const data = await response.json();

        if (!response.ok) {
          setFetchError(data.error || 'Failed to load sales.');
          return;
        }

        setSales(data as Sale[]);
      } catch {
        setFetchError('Unable to load sales history.');
      } finally {
        setIsLoading(false);
      }
    }

    loadSales();
  }, []);

  function handleSaleAdded(newSale: Sale) {
    setSales((prev) =>
      [newSale, ...prev].sort((a, b) => {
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
          Sales
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Record new transactions and view your sales history.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="lg:col-span-1">
          <SalesForm currency={currency} onSaleAdded={handleSaleAdded} />
        </section>

        <section className="lg:col-span-2">
          {isLoading ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500 shadow-sm">
              Loading sales...
            </div>
          ) : fetchError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
            >
              {fetchError}
            </div>
          ) : (
            <SalesList sales={sales} currency={currency} />
          )}
        </section>
      </div>
    </main>
  );
}