import type { Metadata } from 'next';
import KpiCard from '../components/KpiCard';
import { CartIcon, CoinsIcon, PercentIcon, StoreIcon } from '../components/icons';
import { ExpenseCategories, SalesPerformance } from '../components/DashboardOverview';
import SalesExpensesChart from '../components/SalesExpenseChart';
import TransactionHistoryTable from '../components/TransactionHistoryTable';
import type { ExpenseCategory, KpiMetric, SalesPoint } from '../lib/dashboard-data';
import { getDashboardTotals } from '@/lib/data/dashboard';
import { getCurrentBusiness } from '@/lib/data/business';
import { getBusinessFinancialRecords, type HistoryRow } from '@/lib/data/finance-data';
import { createCurrencyFormatter } from '../lib/currency';

export const metadata: Metadata = { title: 'Dashboard' };

const CATEGORY_COLORS: ExpenseCategory['color'][] = ['blue', 'mid', 'light', 'pale'];

// Monthly sales totals for the Sales Performance chart, oldest month first.
function buildSalesSeries(records: HistoryRow[]): SalesPoint[] {
  const totals = new Map<string, number>();
  for (const record of records) {
    if (record.type !== 'sale') continue;
    const monthKey = record.date.slice(0, 7); // 'YYYY-MM'
    totals.set(monthKey, (totals.get(monthKey) ?? 0) + record.amount);
  }
  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, value]) => ({
      month: new Date(`${monthKey}-01T00:00:00Z`).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }),
      value,
    }));
}

// Expense totals by category: the three largest, plus "Other" for the rest.
function buildExpenseCategories(records: HistoryRow[]): ExpenseCategory[] {
  const totals = new Map<string, number>();
  for (const record of records) {
    if (record.type !== 'expense') continue;
    const label = record.category?.trim() || 'Uncategorized';
    totals.set(label, (totals.get(label) ?? 0) + record.amount);
  }
  const sorted = [...totals.entries()].sort(([, a], [, b]) => b - a);
  const top = sorted.slice(0, 3);
  const otherTotal = sorted.slice(3).reduce((sum, [, value]) => sum + value, 0);
  if (otherTotal > 0) top.push(['Other', otherTotal]);
  return top.map(([label, value], index) => ({
    label,
    value,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }));
}

export default async function DashboardPage() {
  const [totals, business] = await Promise.all([getDashboardTotals(), getCurrentBusiness()]);
  const records = business ? await getBusinessFinancialRecords(business) : [];

  const currency = totals?.currency || business?.currency || 'USD';
  const hasRecords = Boolean(
    (totals && (totals.salesCount > 0 || totals.expenseCount > 0)) || records.length > 0
  );
  const money = totals ? createCurrencyFormatter(currency) : null;
  const salesSeries = buildSalesSeries(records);
  const expenseCategories = buildExpenseCategories(records);
  const expenseTotal = totals?.expenseCount && money ? money.format(totals.expenses) : null;
  const percent = new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  const metrics: KpiMetric[] = [
    {
      title: 'Total Sales',
      value: totals?.salesCount ? money!.format(totals.sales) : null,
      icon: CartIcon,
    },
    {
      title: 'Total Expenses',
      value: totals?.expenseCount ? money!.format(totals.expenses) : null,
      icon: StoreIcon,
    },
    {
      title: 'Net Profit',
      value: hasRecords && totals ? money!.format(totals.profit) : null,
      icon: CoinsIcon,
    },
    {
      title: 'Profit Margin',
      value: totals?.margin == null ? null : percent.format(totals.margin / 100),
      icon: PercentIcon,
    },
  ];

  return (
    <main className="dashboard-main">
      <div className="dashboard-heading">
        <div>
          {!hasRecords && (
            <p className="demo-badge">
              <span /> NO DATA YET
            </p>
          )}
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">Track your business KPIs and performance.</p>
        </div>
        <span className="period-select" aria-label="Reporting period: all time">
          All Time
        </span>
      </div>

      <section className="kpi-grid" aria-label="Key performance indicators">
        {metrics.map((kpi) => (
          <KpiCard key={kpi.title} {...kpi} />
        ))}
      </section>

      <section className="dashboard-charts" aria-label="Business performance charts">
        <SalesPerformance data={salesSeries} />
        <ExpenseCategories categories={expenseCategories} total={expenseTotal} />
      </section>

      <section
        className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2"
        aria-label="Sales, expenses progress, and chronological history"
      >
        <SalesExpensesChart records={records} currency={currency} />
        <TransactionHistoryTable records={records} currency={currency} />
      </section>
    </main>
  );
}
