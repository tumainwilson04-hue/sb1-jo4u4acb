import { useEffect, useState } from 'react';
import { Search, Filter, MapPin, Package, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { supabase, Delivery } from '../lib/supabase';

const statusConfig: Record<string, { icon: React.ComponentType<{size?:number;className?:string}>, color: string, bg: string, border: string }> = {
  delivered: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  in_transit: { icon: Package, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
  pending: { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  delayed: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  cancelled: { icon: XCircle, color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20' },
};

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [filtered, setFiltered] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<Delivery | null>(null);

  useEffect(() => {
    supabase.from('deliveries').select('*').order('created_at', { ascending: false })
      .then(({ data }) => {
        setDeliveries(data || []);
        setFiltered(data || []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let res = deliveries;
    if (statusFilter !== 'all') res = res.filter(d => d.status === statusFilter);
    if (search) res = res.filter(d =>
      d.tracking_number.toLowerCase().includes(search.toLowerCase()) ||
      d.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      d.origin.toLowerCase().includes(search.toLowerCase()) ||
      d.destination.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(res);
  }, [search, statusFilter, deliveries]);

  const counts = {
    all: deliveries.length,
    delivered: deliveries.filter(d => d.status === 'delivered').length,
    in_transit: deliveries.filter(d => d.status === 'in_transit').length,
    pending: deliveries.filter(d => d.status === 'pending').length,
    delayed: deliveries.filter(d => d.status === 'delayed').length,
  };

  return (
    <div className="p-6 space-y-5">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tracking number, customer, route..."
            className="w-full bg-gray-900 border border-cyan-900/30 rounded-lg pl-9 pr-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
        <div className="flex items-center gap-2 bg-gray-900 border border-cyan-900/30 rounded-lg px-3 py-2 text-gray-400">
          <Filter size={14} />
          <span className="text-xs">Filter</span>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all','delivered','in_transit','pending','delayed'] as const).map(s => {
          const conf = s !== 'all' ? statusConfig[s] : null;
          const active = statusFilter === s;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                active
                  ? (conf ? `${conf.bg} ${conf.color} ${conf.border}` : 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25')
                  : 'bg-gray-900 text-gray-400 border-gray-800 hover:border-gray-700'
              }`}
            >
              <span className="capitalize">{s.replace('_', ' ')}</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] ${active ? 'bg-white/10' : 'bg-gray-800'}`}>
                {counts[s as keyof typeof counts] ?? deliveries.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-cyan-900/20 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-gray-800 bg-gray-900/50">
                <th className="text-left px-5 py-3 font-medium">Tracking</th>
                <th className="text-left px-5 py-3 font-medium">Customer</th>
                <th className="text-left px-5 py-3 font-medium hidden md:table-cell">Route</th>
                <th className="text-left px-5 py-3 font-medium hidden lg:table-cell">Driver</th>
                <th className="text-left px-5 py-3 font-medium hidden lg:table-cell">Weight</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
                <th className="text-left px-5 py-3 font-medium hidden xl:table-cell">ETA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {filtered.map(d => {
                const conf = statusConfig[d.status];
                const Icon = conf.icon;
                return (
                  <tr
                    key={d.id}
                    className="hover:bg-gray-800/30 transition-colors cursor-pointer"
                    onClick={() => setSelected(selected?.id === d.id ? null : d)}
                  >
                    <td className="px-5 py-3.5 text-cyan-400 font-mono text-xs font-medium">{d.tracking_number}</td>
                    <td className="px-5 py-3.5 text-gray-300">{d.customer_name}</td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs hidden md:table-cell">
                      <div className="flex items-center gap-1">
                        <MapPin size={10} className="text-gray-600 flex-shrink-0" />
                        {d.origin}
                        <span className="text-gray-700 mx-1">→</span>
                        {d.destination}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs hidden lg:table-cell">{d.driver_name || '—'}</td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs hidden lg:table-cell">
                      {d.weight_kg ? `${d.weight_kg.toLocaleString()} kg` : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium border ${conf.bg} ${conf.color} ${conf.border}`}>
                        <Icon size={10} />
                        {d.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs hidden xl:table-cell">
                      {d.estimated_delivery ? new Date(d.estimated_delivery).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="bg-gray-900 border border-cyan-500/20 rounded-xl p-5 animate-pulse-once">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-white font-bold text-lg">{selected.tracking_number}</h3>
              <p className="text-gray-500 text-sm">{selected.customer_name}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-gray-600 hover:text-gray-400 text-xs">Close</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Origin', value: selected.origin },
              { label: 'Destination', value: selected.destination },
              { label: 'Driver', value: selected.driver_name || 'Not assigned' },
              { label: 'Vehicle', value: selected.vehicle_id || 'Not assigned' },
              { label: 'Weight', value: selected.weight_kg ? `${selected.weight_kg} kg` : '—' },
              { label: 'Est. Delivery', value: selected.estimated_delivery ? new Date(selected.estimated_delivery).toLocaleString() : '—' },
              { label: 'Actual Delivery', value: selected.actual_delivery ? new Date(selected.actual_delivery).toLocaleString() : '—' },
              { label: 'Created', value: new Date(selected.created_at).toLocaleDateString() },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-800/50 rounded-lg p-3">
                <p className="text-gray-500 text-xs mb-1">{label}</p>
                <p className="text-gray-200 text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
