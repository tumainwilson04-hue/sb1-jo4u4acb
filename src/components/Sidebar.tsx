import {
  LayoutDashboard,
  Truck,
  Star,
  Users,
  Upload,
  Video,
  Bell,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';

type Page = 'dashboard' | 'deliveries' | 'satisfaction' | 'employees' | 'uploads' | 'officers' | 'notifications';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  collapsed: boolean;
  onToggle: () => void;
  unreadCount: number;
}

const navItems: { id: Page; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'deliveries', label: 'Deliveries', icon: Truck },
  { id: 'satisfaction', label: 'Customer Satisfaction', icon: Star },
  { id: 'employees', label: 'Employees', icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'uploads', label: 'Company Uploads', icon: Upload },
  { id: 'officers', label: 'Officers', icon: Video },
];

export default function Sidebar({ currentPage, onNavigate, collapsed, onToggle, unreadCount }: SidebarProps) {
  return (
    <aside
      className={`relative flex flex-col bg-gray-950 border-r border-cyan-900/30 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      } min-h-screen`}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-cyan-900/30 ${collapsed ? 'justify-center' : ''}`}>
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
          <Zap size={18} className="text-cyan-400" />
        </div>
        {!collapsed && (
          <div>
            <span className="text-white font-bold text-lg tracking-wide">TWE</span>
            <p className="text-cyan-400/60 text-[10px] font-medium tracking-widest uppercase">Logistics</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map(({ id, label, icon: Icon }) => {
          const active = currentPage === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${
                active
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                  : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
              }`}
            >
              <div className="relative flex-shrink-0">
                <Icon size={18} />
                {id === 'notifications' && unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
              {!collapsed && (
                <span className="text-sm font-medium truncate">{label}</span>
              )}
              {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-cyan-400 rounded-r-full" />}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-gray-900 border border-cyan-900/50 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-500/10 transition-colors z-10"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Footer */}
      <div className={`px-4 py-4 border-t border-cyan-900/30 ${collapsed ? 'text-center' : ''}`}>
        {!collapsed ? (
          <div>
            <p className="text-[10px] text-gray-600 font-medium tracking-widest uppercase">System Status</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 text-xs font-medium">All Systems Online</span>
            </div>
          </div>
        ) : (
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
        )}
      </div>
    </aside>
  );
}
