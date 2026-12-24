interface AdminUnavailableNoticeProps {
  message: string;
}

export function AdminUnavailableNotice({ message }: AdminUnavailableNoticeProps) {
  return (
    <div className="flex items-start gap-3 text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm font-medium">
      <span>⚠️</span>
      <span>{message}</span>
    </div>
  );
}