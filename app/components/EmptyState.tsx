import type { ReactNode } from 'react';

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: ReactNode;
};

// Shared empty state used by the sales, expenses, and KPI lists.
export default function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="px-6 py-12 text-center">
      {icon && (
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-700">
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-gray-900">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-xs text-gray-700">{description}</p>
    </div>
  );
}
