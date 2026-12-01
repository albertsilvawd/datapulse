// components/SalesList.tsx
import type { Sale } from '@/lib/definitions';

interface SalesListProps {
  sales: Sale[];
  currency: string;
}

export default function SalesList({ sales, currency }: SalesListProps) {
  const formatCurrency = (value: number) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency || 'USD',
      }).format(value);
    } catch {
      return `${currency} ${value.toFixed(2)}`;
    }
  };

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Sales History</h2>
          <p className="text-xs text-gray-500">{sales.length} {sales.length === 1 ? 'record' : 'records'}</p>
        </div>
        <div className="text-right">
          <span className="text-xs uppercase tracking-wider text-gray-500">Total</span>
          <p className="text-lg font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
        </div>
      </div>
      {sales.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-gray-900">No sales recorded yet</p>
          <p className="mt-1 text-xs text-gray-500">Use the form to add your first sale.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs font-medium uppercase tracking-wider text-gray-500">
              <tr>
                <th scope="col" className="px-6 py-3">Date</th>
                <th scope="col" className="px-6 py-3">Description</th>
                <th scope="col" className="px-6 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">{sale.date}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {sale.description ? (
                      sale.description
                    ) : (
                      <span className="italic text-gray-400">No description</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-gray-900">{formatCurrency(sale.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}