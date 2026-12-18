interface StatusBadgeProps {
  status?: string;
  compact?: boolean;
}

const STATUS_STYLE_MAP: Record<string, string> = {
  Completed: 'text-[#047857] bg-[#10b981]/12 border-[#10b981]/25',
  Active: 'text-[#047857] bg-[#10b981]/12 border-[#10b981]/25',
  'In Progress': 'text-[#1d4ed8] bg-[#2563eb]/12 border-[#2563eb]/25',
  'Pending Payment': 'text-[#b45309] bg-[#f59e0b]/14 border-[#f59e0b]/30',
  'Awaiting User Payment': 'text-[#b45309] bg-[#f59e0b]/14 border-[#f59e0b]/30',
  'Pending Review': 'text-[#b45309] bg-[#f59e0b]/14 border-[#f59e0b]/30',
  Cancelled: 'text-[#b91c1c] bg-[#ef4444]/12 border-[#ef4444]/25',
  Rejected: 'text-[#b91c1c] bg-[#ef4444]/12 border-[#ef4444]/25',
  Inactive: 'text-[#475569] bg-[#94a3b8]/18 border-[#94a3b8]/30',
};

export function StatusBadge({ status = 'Unknown', compact = false }: StatusBadgeProps) {
  const styles =
    STATUS_STYLE_MAP[status] ??
    'text-[#475569] bg-[#94a3b8]/15 border-[#94a3b8]/25';

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-lg border font-medium ${styles} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      {status}
    </span>
  );
}
