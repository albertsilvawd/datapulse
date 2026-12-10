import type { Metadata } from 'next';
import Alert from '@/app/components/Alert';
import PageHeader from '@/app/components/PageHeader';
import type { Sale } from '@/lib/definitions';
import { getSalesForCurrentUser } from '@/lib/data/sales';
import SalesForm from '@/app/components/SalesForm';
import SalesList from '@/app/components/SalesList';

export const metadata: Metadata = {
  title: 'Sales',
  description: 'Record and review your business sales in DataPulse.',
};

export const dynamic = 'force-dynamic';

async function loadSales(): Promise<{
  sales: Sale[];
  fetchError: string | null;
}> {
  try {
    const rows = await getSalesForCurrentUser();

    if (!rows) {
      return { sales: [], fetchError: 'You must be logged in.' };
    }

    const sales: Sale[] = rows.map((row) => ({
      ...row,
      amount: Number(row.amount),
    }));

    return { sales, fetchError: null };
  } catch {
    return { sales: [], fetchError: 'Unable to load sales history.' };
  }
}

export default async function SalesPage() {
  const currency = 'USD';
  const { sales, fetchError } = await loadSales();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Sales"
        description="Record new transactions and view your sales history."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="lg:col-span-1">
          <SalesForm currency={currency} />
        </section>

        <section className="lg:col-span-2">
          {fetchError ? (
            <Alert className="rounded-xl p-6">{fetchError}</Alert>
          ) : (
            <SalesList sales={sales} currency={currency} />
          )}
        </section>
      </div>
    </main>
  );
}
