import type { Metadata } from 'next';
import { KpiForm } from '@/app/components/KpiForm';
import { KpiList } from '@/app/components/KpiList';
import PageHeader from '@/app/components/PageHeader';

export const metadata: Metadata = {
  title: 'KPIs',
  description: 'Create and manage the custom KPIs of your business in DataPulse.',
};

export default function KpisPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Custom KPIs"
        description="Create and manage your business performance metrics."
      />
      <div className="space-y-8">
        <KpiForm />
        <KpiList />
      </div>
    </main>
  );
}
