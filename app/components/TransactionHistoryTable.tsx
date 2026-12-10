import type { HistoryRow } from '@/lib/data/finance-data';
import { createCurrencyFormatter } from '../lib/currency';

interface TransactionHistoryTableProps {
  records: HistoryRow[];
  currency: string;
}

export default function TransactionHistoryTable({
  records,
  currency,
}: TransactionHistoryTableProps) {
  const money = createCurrencyFormatter(currency, { maximumFractionDigits: 2 });

  const sortedRecords = [...records].sort((a, b) => {
    const dateDiff = a.date.localeCompare(b.date);
    if (dateDiff !== 0) return dateDiff;
    const createdDiff = a.createdAt.localeCompare(b.createdAt);
    if (createdDiff !== 0) return createdDiff;
    return a.recordId - b.recordId;
  });

  return (
    <section className="panel" aria-labelledby="history-table-title">
      <div className="panel-heading">
        <span className="panel-heading-icon" aria-hidden="true">
          ☰
        </span>
        <div>
          <h2 id="history-table-title">Transaction History</h2>
          <p>Sales and expenses in chronological order</p>
        </div>
      </div>

      {sortedRecords.length === 0 ? (
        <div className="chart-empty" role="status">
          <span className="empty-chart-icon" aria-hidden="true">
            ◫
          </span>
          <strong>No history records yet</strong>
          <p>Recorded sales and expenses will appear here in chronological order.</p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#dce5ef] text-xs font-semibold uppercase tracking-wider text-[#304b62]">
                <th scope="col" className="px-3 py-2.5">
                  Date
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Type
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf2f7]">
              {sortedRecords.map((row) => {
                const isSale = row.type === 'sale';
                return (
                  <tr key={row.id} className="hover:bg-[#f4f7fb]">
                    <td className="whitespace-nowrap px-3 py-3 font-medium text-[#102238]">
                      <time dateTime={row.date}>{row.date}</time>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          isSale ? 'bg-[#e5eff5] text-[#294d65]' : 'bg-rose-50 text-rose-900'
                        }`}
                      >
                        {row.type}
                      </span>
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-3 text-right font-semibold ${
                        isSale ? 'text-emerald-900' : 'text-rose-900'
                      }`}
                    >
                      {isSale ? '+' : '-'}
                      {money.format(row.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
