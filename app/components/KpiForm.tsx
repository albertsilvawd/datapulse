'use client';

import { useState } from 'react';
import Alert from '@/app/components/Alert';

export function KpiForm() {
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [period, setPeriod] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError('');

    if (!name.trim()) {
      setError('KPI name is required.');
      return;
    }

    if (!unit.trim()) {
      setError('Unit is required.');
      return;
    }

    if (!period) {
      setError('Please select a period.');
      return;
    }

    if (
      targetValue.trim() !== '' &&
      (!Number.isFinite(Number(targetValue)) || Math.abs(Number(targetValue)) >= 10_000_000_000)
    ) {
      setError('Please enter a valid target value.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/kpis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          unit: unit.trim(),
          target_value: targetValue.trim() === '' ? null : Number(targetValue),
          period,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to save KPI.');
        return;
      }

      // Notify the KPI list to fetch the latest records.
      window.dispatchEvent(new Event('kpis-updated'));

      // Reset the form after successful creation.
      setName('');
      setUnit('');
      setTargetValue('');
      setPeriod('');
    } catch {
      setError('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">Add custom KPI</h2>

      <p className="mt-1 mb-5 text-xs text-gray-700">Define a new metric for your business.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="kpi-name" className="block text-sm font-medium text-gray-700">
            KPI Name <span className="text-red-900">*</span>
          </label>

          <input
            id="kpi-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g. Customer Retention Rate"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
            maxLength={100}
            required
          />
        </div>

        <div>
          <label htmlFor="kpi-unit" className="block text-sm font-medium text-gray-700">
            Unit <span className="text-red-900">*</span>
          </label>

          <input
            id="kpi-unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="e.g. %, USD, customers"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
            maxLength={30}
            required
          />
        </div>

        <div>
          <label htmlFor="kpi-target-value" className="block text-sm font-medium text-gray-700">
            Target Value
            <span className="font-normal text-gray-700"> (optional)</span>
          </label>

          <input
            id="kpi-target-value"
            type="number"
            step="any"
            value={targetValue}
            onChange={(e) => {
              setTargetValue(e.target.value);
              setError('');
            }}
            placeholder="e.g. 95"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
          />
        </div>

        <div>
          <label htmlFor="kpi-period" className="block text-sm font-medium text-gray-700">
            Period <span className="text-red-900">*</span>
          </label>

          <select
            id="kpi-period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
            required
          >
            <option value="">Select a period</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        {error && <Alert>{error}</Alert>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Adding...' : 'Add KPI'}
        </button>
      </form>
    </section>
  );
}
