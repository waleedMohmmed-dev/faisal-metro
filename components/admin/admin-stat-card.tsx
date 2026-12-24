interface AdminStatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: string;
  isUnavailable?: boolean;
}

export function AdminStatCard({ title, value, icon: Icon, trend, isUnavailable }: AdminStatCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex items-center justify-between">
      <div className="space-y-1">
        <p className="text-sm font-semibold text-gray-500">{title}</p>
        <h4 className="text-3xl font-black text-[#03327D]">
          {isUnavailable ? "—" : value}
        </h4>
        {trend && <p className="text-xs font-bold text-emerald-600">{trend}</p>}
        {isUnavailable && <p className="text-xs text-amber-600 font-medium">غير متوفر حالياً</p>}
      </div>
      <div className="w-14 h-14 rounded-2xl bg-[#03327D]/5 text-[#03327D] flex items-center justify-center">
        <Icon className="w-7 h-7" />
      </div>
    </div>
  );
}
