import { useState } from 'react';
import { Play, Pause, Volume2, Award, MapPin, Calendar } from 'lucide-react';

interface Officer {
  id: string;
  name: string;
  title: string;
  department: string;
  location: string;
  yearsExp: number;
  specialization: string;
  videoThumb: string;
  videoCaption: string;
  stats: { label: string; value: string }[];
  quote: string;
  accentColor: string;
}

const officers: Officer[] = [
  {
    id: '1',
    name: 'Lena Hartmann',
    title: 'Chief Logistics Officer',
    department: 'Operations',
    location: 'Chicago HQ',
    yearsExp: 14,
    specialization: 'Supply Chain Optimization',
    videoThumb: 'https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=600',
    videoCaption: 'Welcome message from Lena — fleet strategy for 2025',
    stats: [{ label: 'Fleet Size', value: '340+' }, { label: 'Route Efficiency', value: '94%' }, { label: 'On-Time Rate', value: '96.2%' }],
    quote: 'Precision in logistics is not just about speed — it\'s about trust.',
    accentColor: '#06b6d4',
  },
  {
    id: '2',
    name: 'Marcus Reynolds',
    title: 'Senior Field Officer',
    department: 'Delivery',
    location: 'Detroit Hub',
    yearsExp: 11,
    specialization: 'Last-Mile Delivery',
    videoThumb: 'https://images.pexels.com/photos/8961155/pexels-photo-8961155.jpeg?auto=compress&cs=tinysrgb&w=600',
    videoCaption: 'Marcus walks through the Detroit hub operations',
    stats: [{ label: 'Deliveries', value: '2,840' }, { label: 'On-Time', value: '97.3%' }, { label: 'Satisfaction', value: '9.4/10' }],
    quote: 'Every delivery is a promise to a customer — I take that personally.',
    accentColor: '#10b981',
  },
  {
    id: '3',
    name: 'Priya Mehta',
    title: 'Fleet Operations Manager',
    department: 'Fleet',
    location: 'Houston Hub',
    yearsExp: 9,
    specialization: 'Fleet Maintenance & Compliance',
    videoThumb: 'https://images.pexels.com/photos/7820460/pexels-photo-7820460.jpeg?auto=compress&cs=tinysrgb&w=600',
    videoCaption: 'Priya explains TWE\'s new predictive maintenance system',
    stats: [{ label: 'Vehicles Managed', value: '120' }, { label: 'Uptime Rate', value: '98.1%' }, { label: 'Cost Savings', value: '23%' }],
    quote: 'A well-maintained fleet is the foundation of reliable service.',
    accentColor: '#f59e0b',
  },
  {
    id: '4',
    name: 'Darnell Brooks',
    title: 'Warehouse Operations Lead',
    department: 'Warehouse',
    location: 'Atlanta Depot',
    yearsExp: 12,
    specialization: 'Warehouse Management Systems',
    videoThumb: 'https://images.pexels.com/photos/4481326/pexels-photo-4481326.jpeg?auto=compress&cs=tinysrgb&w=600',
    videoCaption: 'Tour of the Atlanta depot with Darnell',
    stats: [{ label: 'Throughput/Day', value: '1,200+' }, { label: 'Accuracy Rate', value: '99.7%' }, { label: 'Team Size', value: '48' }],
    quote: 'Our warehouse is the heartbeat of every delivery we make.',
    accentColor: '#3b82f6',
  },
  {
    id: '5',
    name: 'Sofia Andersen',
    title: 'Customer Relations Director',
    department: 'Support',
    location: 'Remote / Global',
    yearsExp: 8,
    specialization: 'Customer Experience & NPS',
    videoThumb: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=600',
    videoCaption: 'Sofia on building world-class customer relationships',
    stats: [{ label: 'NPS Score', value: '8.9/10' }, { label: 'Cases Resolved', value: '99.1%' }, { label: 'Avg Response', value: '< 2h' }],
    quote: 'The customer\'s voice shapes every decision we make at TWE.',
    accentColor: '#ec4899',
  },
  {
    id: '6',
    name: 'Omar Hassan',
    title: 'Dispatch Operations Head',
    department: 'Operations',
    location: 'New York HQ',
    yearsExp: 10,
    specialization: 'Real-Time Fleet Dispatch',
    videoThumb: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=600',
    videoCaption: 'Omar demonstrates the live dispatch command center',
    stats: [{ label: 'Routes/Day', value: '280+' }, { label: 'Dispatch Speed', value: '< 4 min' }, { label: 'Fleet Coverage', value: '12 States' }],
    quote: 'In dispatch, every second counts and every decision ripples through the network.',
    accentColor: '#14b8a6',
  },
];

function VideoCard({ officer }: { officer: Officer }) {
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-opacity-60 transition-all duration-300 hover:shadow-xl group"
      style={{ '--accent': officer.accentColor } as React.CSSProperties}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Video thumbnail */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '16/9' }}>
        <img
          src={officer.videoThumb}
          alt={officer.name}
          className={`w-full h-full object-cover transition-transform duration-700 ${hovered ? 'scale-105' : 'scale-100'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-950/20 to-transparent" />

        {/* Play button */}
        <button
          onClick={() => setPlaying(!playing)}
          className="absolute inset-0 flex items-center justify-center group/play"
        >
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
              playing ? 'scale-100' : 'scale-90 group-hover/play:scale-100'
            } shadow-xl`}
            style={{ background: officer.accentColor + 'dd', boxShadow: `0 0 30px ${officer.accentColor}60` }}
          >
            {playing
              ? <Pause size={22} className="text-white" />
              : <Play size={22} className="text-white ml-1" />
            }
          </div>
        </button>

        {/* Caption */}
        <div className="absolute bottom-3 left-3 right-3">
          <p className="text-white text-xs font-medium drop-shadow-lg">{officer.videoCaption}</p>
        </div>

        {/* Volume */}
        {playing && (
          <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-950/60 flex items-center justify-center">
            <Volume2 size={14} className="text-white" />
          </button>
        )}

        {/* Duration badge */}
        <div className="absolute top-3 left-3 bg-gray-950/70 backdrop-blur-sm rounded px-2 py-0.5 text-xs text-gray-300 font-mono">
          3:24
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
            style={{ background: officer.accentColor + '25', border: `1px solid ${officer.accentColor}40` }}
          >
            <span style={{ color: officer.accentColor }}>{officer.name.charAt(0)}</span>
          </div>
          <div className="flex-1">
            <h3 className="text-white font-bold">{officer.name}</h3>
            <p style={{ color: officer.accentColor }} className="text-xs font-medium">{officer.title}</p>
          </div>
          <Award size={16} style={{ color: officer.accentColor }} className="flex-shrink-0 mt-1" />
        </div>

        <div className="flex items-center gap-3 mb-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><MapPin size={10} />{officer.location}</span>
          <span className="flex items-center gap-1"><Calendar size={10} />{officer.yearsExp} yrs exp</span>
        </div>

        <div
          className="text-xs px-3 py-1.5 rounded-lg mb-3 inline-block"
          style={{ background: officer.accentColor + '15', color: officer.accentColor }}
        >
          {officer.specialization}
        </div>

        <p className="text-gray-400 text-xs italic leading-relaxed mb-4">"{officer.quote}"</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          {officer.stats.map((stat, i) => (
            <div key={i} className="bg-gray-800/50 rounded-lg px-2 py-2 text-center">
              <p className="text-white text-sm font-bold" style={{ color: i === 0 ? officer.accentColor : 'white' }}>{stat.value}</p>
              <p className="text-gray-600 text-[9px] mt-0.5 leading-tight">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Officers() {
  const [deptFilter, setDeptFilter] = useState('all');
  const departments = ['all', ...Array.from(new Set(officers.map(o => o.department)))];
  const filtered = deptFilter === 'all' ? officers : officers.filter(o => o.department === deptFilter);

  return (
    <div className="p-6 space-y-6">
      {/* Hero */}
      <div className="relative bg-gray-900 border border-cyan-900/20 rounded-2xl overflow-hidden p-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#06b6d415,transparent_60%)]" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-3 py-1 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-cyan-400 text-xs font-medium">Meet Our Leadership</span>
          </div>
          <h2 className="text-white text-2xl font-bold mb-2">TWE Logistics Officers</h2>
          <p className="text-gray-400 max-w-xl">
            Meet the dedicated professionals driving TWE's operational excellence — from fleet management to customer experience, our officers are the backbone of every successful delivery.
          </p>
        </div>
      </div>

      {/* Dept filters */}
      <div className="flex gap-2 flex-wrap">
        {departments.map(d => (
          <button
            key={d}
            onClick={() => setDeptFilter(d)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              deptFilter === d
                ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25'
                : 'bg-gray-900 text-gray-400 border-gray-800 hover:border-gray-700'
            }`}
          >
            {d === 'all' ? 'All Officers' : d}
          </button>
        ))}
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map(officer => (
          <VideoCard key={officer.id} officer={officer} />
        ))}
      </div>
    </div>
  );
}
