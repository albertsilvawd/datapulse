import type { ReactNode } from 'react';

type AlertProps = {
  children: ReactNode;
  className?: string;
};

// Shared error message used by the login, signup, sales, expenses, and KPI forms and pages.
export default function Alert({ children, className = '' }: AlertProps) {
  return (
    <div
      role="alert"
      className={`rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
