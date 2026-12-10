type PageHeaderProps = {
  title: string;
  description: string;
};

// Shared page title used by the Sales, Expenses, and KPIs pages.
export default function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
      <p className="mt-1 text-sm text-gray-700">{description}</p>
    </div>
  );
}
