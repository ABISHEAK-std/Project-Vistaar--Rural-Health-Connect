import { TrendingUp } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}

export function StatsCard({ label, value, icon }: StatsCardProps) {
  return (
    <div className="bg-white border border-[#E5E5E8] rounded-lg p-4">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs text-[#717182]">{label}</p>
        {icon && <div className="text-[#717182]">{icon}</div>}
      </div>
      <p className="text-2xl text-[#030213]">{value}</p>
    </div>
  );
}
