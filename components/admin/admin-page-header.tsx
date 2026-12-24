interface AdminPageHeaderProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function AdminPageHeader({ title, description, action }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-200">
      <div className="space-y-1">
        <h2 className="text-2xl font-black text-[#03327D] tracking-tight">{title}</h2>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
