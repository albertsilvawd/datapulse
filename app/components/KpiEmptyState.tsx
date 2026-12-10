import { ChartNoAxesCombined } from 'lucide-react';
import EmptyState from '@/app/components/EmptyState';

export function KpiEmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white">
      <EmptyState
        icon={<ChartNoAxesCombined className="h-7 w-7" aria-hidden="true" />}
        title="No custom KPIs yet"
        description="You have not created any custom metrics. Add your first KPI to start tracking the business metrics that matter to you."
      />
    </div>
  );
}
