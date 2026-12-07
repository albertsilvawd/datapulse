'use client';

import { useMemo, useState } from 'react';
import type { HistoryRow } from '@/lib/data/finance-data';

interface SalesExpensesChartProps {
  records: HistoryRow[];
  currency: string;
}

interface DailySeriesPoint {
  date: string;
  sales: number;
  expenses: number;
  netProgress: number;
}

export default function SalesExpensesChart({
  records,
  currency,
}: SalesExpensesChartProps) {
  const [showTextAlt, setShowTextAlt] = useState(false);

  const money = useMemo(
    () =>
      new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency || 'USD',
        maximumFractionDigits: 2,
      }),
    [currency]
  );

  const series: DailySeriesPoint[] = useMemo(() => {
    if (!records || records.length === 0) return [];

    const sorted = [...records].sort((a, b) => {
      const dateDiff = a.date.localeCompare(b.date);
      if (dateDiff !== 0) return dateDiff;
      const createdDiff = a.createdAt.localeCompare(b.createdAt);
      if (createdDiff !== 0) return createdDiff;
      return a.recordId - b.recordId;
    });

    const byDate = new Map<string, { date: string; sales: number; expenses: number }>();

    for (const row of sorted) {
      const current = byDate.get(row.date) ?? {
        date: row.date,
        sales: 0,
        expenses: 0,
      };
      if (row.type === 'sale') {
        current.sales += row.amount;
      } else {
        current.expenses += row.amount;
      }
      byDate.set(row.date, current);
    }

    let cumulativeNet = 0;
    return Array.from(byDate.values()).map((entry) => {
      cumulativeNet += entry.sales - entry.expenses;
      return {
        date: entry.date,
        sales: entry.sales,
        expenses: entry.expenses,
        netProgress: cumulativeNet,
      };
    });
  }, [records]);

  const totals = useMemo(() => {
    const totalSales = series.reduce((sum, p) => sum + p.sales, 0);
    const totalExpenses = series.reduce((sum, p) => sum + p.expenses, 0);
    return {
      totalSales,
      totalExpenses,
      netProgress: totalSales - totalExpenses,
    };
  }, [series]);

  const accessibleSummary =
    series.length === 0
      ? 'No sales or expenses data available yet.'
      : `Sales and expenses chart from ${series[0].date} to ${
          series[series.length - 1].date
        }. Total sales: ${money.format(totals.totalSales)}. Total expenses: ${money.format(
          totals.totalExpenses
        )}. Net progress: ${money.format(totals.netProgress)}.`;

  const width = 760;
  const height = 190;
  const maxVal = Math.max(
    ...series.flatMap((p) => [p.sales, p.expenses]),
    1
  );

  const getX = (index: number) => {
    if (series.length <= 1) return 380;
    return 48 + (index * 700) / (series.length - 1);
  };

  const getY = (val: number) => {
    return 170 - (val / maxVal) * 145;
  };

  const salesPoints = series.map((p, i) => `${getX(i)},${getY(p.sales)}`).join(' ');
  const expensePoints = series
    .map((p, i) => `${getX(i)},${getY(p.expenses)}`)
    .join(' ');

  const yLabels = [1, 0.75, 0.5, 0.25, 0].map((ratio) => {
    const val = maxVal * ratio;
    return val >= 1000 ? `${Math.round(val / 1000)}K` : Math.round(val).toString();
  });

  return (
    <section className="panel" aria-labelledby="sales-expenses-chart-title">
      <div className="panel-heading">
        <span className="panel-heading-icon" aria-hidden="true">
          ▥
        </span>
        <div className="flex flex-1 flex-wrap items-start justify-between gap-2">
          <div>
            <h2 id="sales-expenses-chart-title">Sales & Expenses Over Time</h2>
            <p>
              Net Progress:{' '}
              <strong
                className={
                  totals.netProgress >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }
              >
                {money.format(totals.netProgress)}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#20384b]">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full bg-[#356c8c]"
                aria-hidden="true"
              />
              Sales ({money.format(totals.totalSales)})
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#20384b]">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full bg-[#72c9ce]"
                aria-hidden="true"
              />
              Expenses ({money.format(totals.totalExpenses)})
            </span>
            {series.length > 0 && (
              <button
                type="button"
                onClick={() => setShowTextAlt((prev) => !prev)}
                aria-expanded={showTextAlt}
                aria-controls="sales-expenses-text-alt"
                className="rounded-lg border border-[#dce5ef] bg-white px-2.5 py-1 font-semibold text-[#172d40] hover:bg-[#f4f7fb]"
              >
                {showTextAlt ? 'Hide Text Summary' : 'Text Alternative'}
              </button>
            )}
          </div>
        </div>
      </div>

      {series.length === 0 ? (
        <div className="chart-empty" role="status">
          <span className="empty-chart-icon" aria-hidden="true">
            ⌁
          </span>
          <strong>No sales or expense data yet</strong>
          <p>Sales and expense trends will appear here once records are added.</p>
        </div>
      ) : (
        <>
          <div className="chart-wrap">
            <div className="chart-y-labels" aria-hidden="true">
              {yLabels.map((label, idx) => (
                <span key={idx}>{label}</span>
              ))}
            </div>
            <div className="chart-area">
              <svg
                className="sales-chart"
                viewBox={`0 0 ${width} ${height}`}
                role="img"
                aria-labelledby="se-chart-title se-chart-desc"
                preserveAspectRatio="none"
              >
                <title id="se-chart-title">Sales and expenses over time</title>
                <desc id="se-chart-desc">{accessibleSummary}</desc>

                {[20, 57, 94, 132, 170].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    x2="760"
                    y1={y}
                    y2={y}
                    className="chart-gridline"
                  />
                ))}

                {series.length > 1 && (
                  <>
                    <polyline
                      points={salesPoints}
                      fill="none"
                      stroke="#356c8c"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points={expensePoints}
                      fill="none"
                      stroke="#72c9ce"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                )}

                {series.map((point, index) => {
                  const x = getX(index);
                  return (
                    <g key={point.date}>
                      <circle
                        cx={x}
                        cy={getY(point.sales)}
                        r="4.5"
                        fill="white"
                        stroke="#356c8c"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx={x}
                        cy={getY(point.expenses)}
                        r="4"
                        fill="white"
                        stroke="#4d829e"
                        strokeWidth="2.5"
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="chart-months" aria-hidden="true">
                {series.map((point) => (
                  <span key={point.date}>{point.date}</span>
                ))}
              </div>
            </div>
          </div>

          <div
            id="sales-expenses-text-alt"
            className={
              showTextAlt
                ? 'mt-4 border-t border-[#dce5ef] pt-3 text-xs text-[#20384b]'
                : 'sr-only'
            }
          >
            <p className="mb-2 font-medium">{accessibleSummary}</p>
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Daily sales, expenses, and cumulative net progress
              </caption>
              <thead>
                <tr className="border-b border-[#dce5ef] text-[#50667d]">
                  <th scope="col" className="py-1.5 pr-3">Date</th>
                  <th scope="col" className="py-1.5 pr-3">Sales</th>
                  <th scope="col" className="py-1.5 pr-3">Expenses</th>
                  <th scope="col" className="py-1.5">Cumulative Net</th>
                </tr>
              </thead>
              <tbody>
                {series.map((row) => (
                  <tr key={row.date} className="border-b border-[#edf2f7]">
                    <td className="py-1.5 pr-3">{row.date}</td>
                    <td className="py-1.5 pr-3">{money.format(row.sales)}</td>
                    <td className="py-1.5 pr-3">{money.format(row.expenses)}</td>
                    <td className="py-1.5">{money.format(row.netProgress)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}