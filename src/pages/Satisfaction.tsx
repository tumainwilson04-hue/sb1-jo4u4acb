import { useEffect, useState } from 'react';
import { Star, ThumbsUp, TrendingUp, Award } from 'lucide-react';
import { supabase, Customer, PerformanceMetric } from '../lib/supabase';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import StatCard from '../components/StatCard';

export default function Satisfaction() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('customers').select('*').order('satisfaction_score', { ascending: false }),
      supabase.from('performance_metrics').select('*').order('metric_date', { ascending: true }).limit(14),
    ]).then(([c, m]) => {
      setCustomers(c.data || []);
      setMetrics(m.data || []);
      setLoading(false);
    });
  }, []);

  const avgScore = customers.length ? (customers.reduce((s, c) => s + c.satisfaction_score, 0) / customers.length).toFixed(1) : '0';
  const avgNPS = customers.filter(c => c.nps_score).length
    ? (customers.reduce((s, c) => s + (c.nps_score ?? 0), 0) / customers.filter(c => c.nps_score).length).toFixed(1)
    : '0';
  const promoters = customers.filter(c => (c.nps_score ?? 0) >= 9).length;
  const detractors = customers.filter(c => (c.nps_score ?? 0) <= 6).length;

  const satisfactionTrend = metrics.map(m => ({
    label: new Date(m.metric_date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    value: m.avg_satisfaction,
  }));

  const scoreDistribution = [
    { label: '9-10', value: customers.filter(c => c.satisfaction_score >= 9).length, color: '#10b981' },
    { label: '7-8', value: customers.filter(c => c.satisfaction_score >= 7 && c.satisfaction_score < 9).length, color: '#06b6d4' },
    { label: '5-6', value: customers.filter(c => c.satisfaction_score >= 5 && c.satisfaction_score < 7).length, color: '#f59e0b' },
    { label: '1-4', value: customers.filter(c => c.satisfaction_score < 5).length, color: '#ef4444' },
  ];

  const renderStars = (score: number) => {
    const full = Math.floor(score / 2);
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            size={12}
            className={i < full ? 'text-amber-400 fill-amber-400' : 'text-gray-700'}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Avg Satisfaction" value={`${avgScore}/10`} icon={Star} accent="amber" change="+0.4" changePositive={true} />
        <StatCard title="Avg NPS Score" value={`${avgNPS}/10`} icon={ThumbsUp} accent="cyan" change="+0.7" changePositive={true} />
        <StatCard title="Promoters" value={promoters.toString()} icon={TrendingUp} accent="emerald" subtitle="Score 9-10" />
        <StatCard title="Detractors" value={detractors.toString()} icon={Award} accent="red" subtitle="Score 0-6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-1">Satisfaction Trend</h3>
          <p className="text-gray-500 text-xs mb-4">Daily average over 14 days</p>
          <LineChart data={satisfactionTrend} color="#f59e0b" height={160} formatValue={v => v.toFixed(1)} />
        </div>

        <div className="bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-1">Score Distribution</h3>
          <p className="text-gray-500 text-xs mb-4">Customers by rating range</p>
          <BarChart
            data={scoreDistribution}
            height={160}
          />
        </div>
      </div>

      {/* Customer table */}
      <div className="bg-gray-900 border border-cyan-900/20 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800">
          <h3 className="text-white font-semibold">Customer Ratings</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-gray-800 bg-gray-900/50">
              <th className="text-left px-5 py-3 font-medium">Customer</th>
              <th className="text-left px-5 py-3 font-medium hidden md:table-cell">Company</th>
              <th className="text-left px-5 py-3 font-medium">Score</th>
              <th className="text-left px-5 py-3 font-medium hidden sm:table-cell">Stars</th>
              <th className="text-left px-5 py-3 font-medium hidden lg:table-cell">NPS</th>
              <th className="text-left px-5 py-3 font-medium hidden lg:table-cell">Deliveries</th>
              <th className="text-left px-5 py-3 font-medium hidden xl:table-cell">Last Delivery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {customers.map(c => (
              <tr key={c.id} className="hover:bg-gray-800/30 transition-colors">
                <td className="px-5 py-3.5">
                  <p className="text-gray-200 font-medium">{c.name}</p>
                  <p className="text-gray-500 text-xs">{c.email}</p>
                </td>
                <td className="px-5 py-3.5 text-gray-400 text-sm hidden md:table-cell">{c.company || '—'}</td>
                <td className="px-5 py-3.5">
                  <span className={`font-bold text-sm ${c.satisfaction_score >= 9 ? 'text-emerald-400' : c.satisfaction_score >= 7 ? 'text-cyan-400' : c.satisfaction_score >= 5 ? 'text-amber-400' : 'text-red-400'}`}>
                    {c.satisfaction_score.toFixed(1)}
                  </span>
                </td>
                <td className="px-5 py-3.5 hidden sm:table-cell">{renderStars(c.satisfaction_score)}</td>
                <td className="px-5 py-3.5 hidden lg:table-cell">
                  <span className={`text-sm font-medium ${(c.nps_score ?? 0) >= 9 ? 'text-emerald-400' : (c.nps_score ?? 0) >= 7 ? 'text-cyan-400' : 'text-amber-400'}`}>
                    {c.nps_score ?? '—'}/10
                  </span>
                </td>
                <td className="px-5 py-3.5 text-gray-400 hidden lg:table-cell">{c.total_deliveries}</td>
                <td className="px-5 py-3.5 text-gray-400 text-xs hidden xl:table-cell">
                  {c.last_delivery_at ? new Date(c.last_delivery_at).toLocaleDateString() : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
