import { useEffect, useState } from 'react';
import { Truck, CheckCircle, Clock, TrendingUp, DollarSign, Star, Users, Fuel } from 'lucide-react';
import StatCard from '../components/StatCard';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import DonutChart from '../components/charts/DonutChart';
import { supabase, PerformanceMetric, Delivery } from '../lib/supabase';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('performance_metrics').select('*').order('metric_date', { ascending: true }),
      supabase.from('deliveries').select('*').order('created_at', { ascending: false }).limit(5),
    ]).then(([m, d]) => {
      setMetrics(m.data || []);
      setDeliveries(d.data || []);
      setLoading(false);
    });
  }, []);

  const latest = metrics[metrics.length - 1];
  const prev = metrics[metrics.length - 8];

  const totalDeliveriesToday = latest?.total_deliveries ?? 0;
  const onTimeRate = latest ? ((latest.on_time_deliveries / latest.total_deliveries) * 100).toFixed(1) : '0';
  const revenue = latest?.revenue ?? 0;
  const satisfaction = latest?.avg_satisfaction ?? 0;

  const deliveryLineData = metrics.slice(-14).map(m => ({
    label: new Date(m.metric_date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    value: m.total_deliveries,
    value2: m.on_time_deliveries,
  }));

  const revenueLineData = metrics.slice(-14).map(m => ({
    label: new Date(m.metric_date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    value: m.revenue / 1000,
  }));

  const deptData = [
    { label: 'Mon', value: metrics[metrics.length - 7]?.total_deliveries ?? 0 },
    { label: 'Tue', value: metrics[metrics.length - 6]?.total_deliveries ?? 0 },
    { label: 'Wed', value: metrics[metrics.length - 5]?.total_deliveries ?? 0 },
    { label: 'Thu', value: metrics[metrics.length - 4]?.total_deliveries ?? 0 },
    { label: 'Fri', value: metrics[metrics.length - 3]?.total_deliveries ?? 0 },
    { label: 'Sat', value: metrics[metrics.length - 2]?.total_deliveries ?? 0 },
    { label: 'Sun', value: metrics[metrics.length - 1]?.total_deliveries ?? 0 },
  ];

  const statusCount = {
    delivered: deliveries.filter(d => d.status === 'delivered').length,
    in_transit: deliveries.filter(d => d.status === 'in_transit').length,
    pending: deliveries.filter(d => d.status === 'pending').length,
    delayed: deliveries.filter(d => d.status === 'delayed').length,
  };

  const donutData = [
    { label: 'Delivered', value: statusCount.delivered + 4, color: '#10b981' },
    { label: 'In Transit', value: statusCount.in_transit + 3, color: '#06b6d4' },
    { label: 'Pending', value: statusCount.pending + 2, color: '#f59e0b' },
    { label: 'Delayed', value: statusCount.delayed + 1, color: '#ef4444' },
  ];

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      delivered: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
      in_transit: 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20',
      pending: 'bg-amber-500/15 text-amber-400 border border-amber-500/20',
      delayed: 'bg-red-500/15 text-red-400 border border-red-500/20',
      cancelled: 'bg-gray-500/15 text-gray-400 border border-gray-500/20',
    };
    return map[status] || map.pending;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Deliveries Today"
          value={totalDeliveriesToday.toString()}
          change={prev ? `${(((latest.total_deliveries - prev.total_deliveries) / prev.total_deliveries) * 100).toFixed(1)}%` : undefined}
          changePositive={prev ? latest.total_deliveries >= prev.total_deliveries : true}
          icon={Truck}
          accent="cyan"
          subtitle="Total dispatched"
        />
        <StatCard
          title="On-Time Rate"
          value={`${onTimeRate}%`}
          change="+1.2%"
          changePositive={true}
          icon={CheckCircle}
          accent="emerald"
          subtitle="vs last week"
        />
        <StatCard
          title="Daily Revenue"
          value={`$${(revenue / 1000).toFixed(1)}k`}
          change="+8.3%"
          changePositive={true}
          icon={DollarSign}
          accent="amber"
          subtitle="vs yesterday"
        />
        <StatCard
          title="Avg Satisfaction"
          value={`${satisfaction.toFixed(1)}/10`}
          change="+0.3"
          changePositive={true}
          icon={Star}
          accent="blue"
          subtitle="Customer rating"
        />
      </div>

      {/* Secondary stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Drivers" value="24" icon={Users} accent="cyan" subtitle="On route now" />
        <StatCard title="Fleet Utilization" value="87%" icon={Truck} accent="emerald" subtitle="Vehicles active" change="+3%" changePositive={true} />
        <StatCard title="Fuel Efficiency" value={`${latest?.fuel_efficiency?.toFixed(1) ?? '8.1'}/10`} icon={Fuel} accent="amber" subtitle="Fleet average" />
        <StatCard title="Avg Delivery Time" value="4.2h" icon={Clock} accent="blue" subtitle="This week" change="-0.3h" changePositive={true} />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white font-semibold">Delivery Performance</h3>
              <p className="text-gray-500 text-xs mt-0.5">Last 14 days — total vs on-time</p>
            </div>
            <div className="flex items-center gap-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-3 py-1">
              <TrendingUp size={12} className="text-cyan-400" />
              <span className="text-cyan-400 text-xs font-medium">+12.4%</span>
            </div>
          </div>
          <LineChart
            data={deliveryLineData}
            color="#06b6d4"
            color2="#10b981"
            height={180}
            label="Total Deliveries"
            label2="On-Time Deliveries"
          />
        </div>

        <div className="bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-1">Delivery Status</h3>
          <p className="text-gray-500 text-xs mb-4">Current breakdown</p>
          <DonutChart
            data={donutData}
            centerLabel="Total"
            centerValue={donutData.reduce((s, d) => s + d.value, 0).toString()}
          />
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-1">Weekly Deliveries</h3>
          <p className="text-gray-500 text-xs mb-4">Day-by-day volume</p>
          <BarChart data={deptData} height={160} defaultColor="#06b6d4" />
        </div>

        <div className="bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-1">Revenue Trend</h3>
          <p className="text-gray-500 text-xs mb-4">14-day revenue ($ thousands)</p>
          <LineChart
            data={revenueLineData}
            color="#f59e0b"
            height={160}
            formatValue={(v) => `$${v.toFixed(0)}k`}
          />
        </div>
      </div>

      {/* Recent Deliveries */}
      <div className="bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4">Recent Deliveries</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-gray-800">
                <th className="text-left pb-3 font-medium">Tracking #</th>
                <th className="text-left pb-3 font-medium">Customer</th>
                <th className="text-left pb-3 font-medium">Route</th>
                <th className="text-left pb-3 font-medium">Driver</th>
                <th className="text-left pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {deliveries.map(d => (
                <tr key={d.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="py-3 text-cyan-400 font-mono text-xs">{d.tracking_number}</td>
                  <td className="py-3 text-gray-300">{d.customer_name}</td>
                  <td className="py-3 text-gray-400 text-xs">{d.origin} → {d.destination}</td>
                  <td className="py-3 text-gray-400 text-xs">{d.driver_name || '—'}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadge(d.status)}`}>
                      {d.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
