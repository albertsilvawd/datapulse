import ExpenseRow from './ExpenseRow';
import type { Expense } from '@/lib/definitions';

interface ExpenseListProps {
  expenses: Expense[];
  currency: string;
}

export default function ExpenseList({ expenses, currency }: ExpenseListProps) {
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

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Expense History</h2>
          <p className="text-xs text-gray-700">
            {expenses.length} {expenses.length === 1 ? 'record' : 'records'}
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs uppercase tracking-wider text-gray-700">Total</span>
          <p className="text-lg font-bold text-gray-900">{formatCurrency(totalExpenses)}</p>
        </div>
      </div>
      {expenses.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-gray-900">No expenses recorded yet</p>
          <p className="mt-1 text-xs text-gray-700">Use the form to add your first expense.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs font-medium uppercase tracking-wider text-gray-700">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Date
                </th>
                <th scope="col" className="px-6 py-3">
                  Category
                </th>
                <th scope="col" className="px-6 py-3">
                  Description
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {expenses.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  formattedAmount={formatCurrency(expense.amount)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
