import { useEffect, useState } from 'react';
import { Users, Award, Clock, Truck, Search } from 'lucide-react';
import { supabase, Employee } from '../lib/supabase';
import StatCard from '../components/StatCard';
import BarChart from '../components/charts/BarChart';

const deptColors: Record<string, string> = {
  Delivery: '#06b6d4',
  Operations: '#10b981',
  Support: '#f59e0b',
  Warehouse: '#3b82f6',
  Technology: '#8b5cf6',
};

const statusBadge = (status: string) => {
  if (status === 'active') return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
  if (status === 'on_leave') return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
  return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
};

export default function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filtered, setFiltered] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [selected, setSelected] = useState<Employee | null>(null);

  useEffect(() => {
    supabase.from('employees').select('*').order('performance_score', { ascending: false })
      .then(({ data }) => {
        setEmployees(data || []);
        setFiltered(data || []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let res = employees;
    if (deptFilter !== 'all') res = res.filter(e => e.department === deptFilter);
    if (search) res = res.filter(e =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.role.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(res);
  }, [search, deptFilter, employees]);

  const departments = ['all', ...Array.from(new Set(employees.map(e => e.department)))];
  const avgPerf = employees.length ? (employees.reduce((s, e) => s + e.performance_score, 0) / employees.length).toFixed(1) : '0';

  const deptPerfData = Array.from(new Set(employees.map(e => e.department))).map(dept => ({
    label: dept.slice(0, 4),
    value: +(employees.filter(e => e.department === dept).reduce((s, e) => s + e.performance_score, 0) / employees.filter(e => e.department === dept).length).toFixed(1),
    color: deptColors[dept] || '#06b6d4',
  }));

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Staff" value={employees.length.toString()} icon={Users} accent="cyan" subtitle="All roles" />
        <StatCard title="Active Today" value={employees.filter(e => e.status === 'active').length.toString()} icon={Clock} accent="emerald" subtitle="On shift" />
        <StatCard title="Avg Performance" value={`${avgPerf}/10`} icon={Award} accent="amber" change="+0.3" changePositive={true} />
        <StatCard title="Top Drivers" value={employees.filter(e => e.role === 'Senior Driver' || e.role === 'Driver').length.toString()} icon={Truck} accent="blue" subtitle="Delivery dept" />
      </div>

      {/* Dept performance chart */}
      <div className="bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-1">Performance by Department</h3>
        <p className="text-gray-500 text-xs mb-4">Average score out of 10</p>
        <BarChart data={deptPerfData} height={140} formatValue={v => v.toFixed(1)} />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search employees..."
            className="w-full bg-gray-900 border border-cyan-900/30 rounded-lg pl-9 pr-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {departments.map(d => (
            <button
              key={d}
              onClick={() => setDeptFilter(d)}
              style={deptFilter === d && d !== 'all' ? { borderColor: deptColors[d] + '60', color: deptColors[d], background: deptColors[d] + '18' } : {}}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                deptFilter === d
                  ? d === 'all' ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25' : ''
                  : 'bg-gray-900 text-gray-400 border-gray-800 hover:border-gray-700'
              }`}
            >
              {d === 'all' ? 'All Depts' : d}
            </button>
          ))}
        </div>
      </div>

      {/* Employee cards */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(emp => {
            const deptColor = deptColors[emp.department] || '#06b6d4';
            const isSelected = selected?.id === emp.id;
            return (
              <div
                key={emp.id}
                onClick={() => setSelected(isSelected ? null : emp)}
                className={`bg-gray-900 border rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  isSelected ? 'border-cyan-500/40 shadow-cyan-500/10 shadow-lg' : 'border-cyan-900/20 hover:border-cyan-900/40'
                }`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                    style={{ background: deptColor + '25', border: `1px solid ${deptColor}40` }}
                  >
                    <span style={{ color: deptColor }}>{emp.name.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm truncate">{emp.name}</p>
                    <p className="text-gray-400 text-xs">{emp.role}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="text-[10px] px-2 py-0.5 rounded font-medium"
                        style={{ background: deptColor + '20', color: deptColor }}
                      >
                        {emp.department}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${statusBadge(emp.status)}`}>
                        {emp.status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">{emp.performance_score.toFixed(1)}</p>
                    <p className="text-gray-600 text-[10px]">score</p>
                  </div>
                </div>

                {/* Performance bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Performance</span>
                    <span>{emp.performance_score}/10</span>
                  </div>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${emp.performance_score * 10}%`, background: deptColor }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-800/50 rounded-lg px-3 py-2">
                    <p className="text-gray-500 text-[10px]">Deliveries</p>
                    <p className="text-gray-200 text-sm font-semibold">{emp.deliveries_completed.toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg px-3 py-2">
                    <p className="text-gray-500 text-[10px]">On-Time Rate</p>
                    <p className="text-gray-200 text-sm font-semibold">{emp.on_time_rate > 0 ? `${emp.on_time_rate}%` : 'N/A'}</p>
                  </div>
                </div>

                {isSelected && (
                  <div className="mt-3 pt-3 border-t border-gray-800 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Email</span>
                      <span className="text-gray-300">{emp.email}</span>
                    </div>
                    {emp.phone && (
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Phone</span>
                        <span className="text-gray-300">{emp.phone}</span>
                      </div>
                    )}
                    {emp.hire_date && (
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Hired</span>
                        <span className="text-gray-300">{new Date(emp.hire_date).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
