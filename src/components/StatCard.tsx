import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  changePositive?: boolean;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accent?: string;
  subtitle?: string;
}

export default function StatCard({ title, value, change, changePositive, icon: Icon, accent = 'cyan', subtitle }: StatCardProps) {
  const colors: Record<string, { border: string; bg: string; text: string; glow: string }> = {
    cyan: { border: 'border-cyan-500/20', bg: 'bg-cyan-500/10', text: 'text-cyan-400', glow: 'shadow-cyan-500/10' },
    emerald: { border: 'border-emerald-500/20', bg: 'bg-emerald-500/10', text: 'text-emerald-400', glow: 'shadow-emerald-500/10' },
    amber: { border: 'border-amber-500/20', bg: 'bg-amber-500/10', text: 'text-amber-400', glow: 'shadow-amber-500/10' },
    red: { border: 'border-red-500/20', bg: 'bg-red-500/10', text: 'text-red-400', glow: 'shadow-red-500/10' },
    blue: { border: 'border-blue-500/20', bg: 'bg-blue-500/10', text: 'text-blue-400', glow: 'shadow-blue-500/10' },
  };
  const c = colors[accent] || colors.cyan;
  return (
    <div className={`bg-gray-900 border ${c.border} rounded-xl p-5 shadow-lg ${c.glow} hover:shadow-xl transition-all duration-300 group`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg ${c.bg} border ${c.border} flex items-center justify-center`}>
          <Icon size={18} className={c.text} />
        </div>
        {change && (
          <div className={`flex items-center gap-1 text-xs font-medium ${changePositive ? 'text-emerald-400' : 'text-red-400'}`}>
            {changePositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {change}
          </div>
        )}
      </div>
      <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
      <p className="text-white text-2xl font-bold">{value}</p>
      {subtitle && <p className="text-gray-600 text-xs mt-1">{subtitle}</p>}
    </div>
  );
}
