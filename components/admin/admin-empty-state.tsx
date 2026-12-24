import { LucideIcon, Inbox } from "lucide-react";

interface AdminEmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
}

export function AdminEmptyState({ icon: Icon = Inbox, title, description }: AdminEmptyStateProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 border-dashed p-12 flex flex-col items-center justify-center text-center space-y-3">
      <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-[#03327D]">{title}</h3>
      <p className="text-sm text-gray-500 max-w-md leading-relaxed">{description}</p>
    </div>
  );
}
