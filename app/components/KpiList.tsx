'use client';

import { useEffect, useState } from 'react';
import type { Kpi } from '@/lib/definitions';
import { KpiEmptyState } from '@/app/components/KpiEmptyState';
import Alert from '@/app/components/Alert';

export function KpiList() {
  const [kpis, setKpis] = useState<Kpi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function loadKpis() {
    try {
      setError('');

      const response = await fetch('/api/kpis', {
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load KPIs.');
      }

      setKpis(data.kpis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load KPIs. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => {
      void loadKpis();
    });

    window.addEventListener('kpis-updated', loadKpis);
    return () => {
      window.removeEventListener('kpis-updated', loadKpis);
    };
  }, []);
  async function deleteKpi(id: number) {
    setDeletingId(id);
    setError('');

    try {
      const response = await fetch(`/api/kpis?id=${encodeURIComponent(id)}`, { method: 'DELETE' });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete KPI.');
      }

      await loadKpis();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete KPI. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return <p className="text-sm text-gray-700">Loading KPIs...</p>;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Your KPIs</h2>

          <p className="text-sm text-gray-700">Manage your custom business metrics.</p>
        </div>

        <span className="text-sm text-gray-700">{kpis.length} total</span>
      </div>

      {error && (
        <Alert>
          {error}
          <button type="button" onClick={loadKpis} className="ml-2 font-medium underline">
            Retry
          </button>
        </Alert>
      )}

      {kpis.length === 0 && !error ? (
        <KpiEmptyState />
      ) : kpis.length > 0 ? (
        <div className="space-y-3">
          {kpis.map((kpi) => (
            <div
              key={kpi.id}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="space-y-1">
                <h3 className="font-medium text-gray-900">{kpi.name}</h3>

                <p className="text-sm text-gray-700">Unit: {kpi.unit}</p>

                <p className="text-sm text-gray-700">
                  Target: {kpi.targetValue ?? 'Not specified'}
                </p>

                <p className="text-sm text-gray-700">Period: {kpi.period}</p>
              </div>

              <button
                onClick={() => deleteKpi(kpi.id)}
                disabled={deletingId === kpi.id}
                type="button"
                className="rounded-md bg-red-900 px-4 py-2 text-sm text-white hover:bg-red-950 disabled:opacity-50"
                aria-label={`Delete ${kpi.name}`}
              >
                {deletingId === kpi.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
