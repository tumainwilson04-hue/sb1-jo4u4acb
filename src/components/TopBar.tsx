import { Search, Bell, RefreshCw } from 'lucide-react';

interface TopBarProps {
  title: string;
  subtitle: string;
  onRefresh?: () => void;
  isLoading?: boolean;
  unreadCount: number;
  onNotifClick: () => void;
}

export default function TopBar({ title, subtitle, onRefresh, isLoading, unreadCount, onNotifClick }: TopBarProps) {
  return (
    <header className="bg-gray-950/80 backdrop-blur border-b border-cyan-900/20 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="text-white font-bold text-xl">{title}</h1>
        <p className="text-gray-500 text-xs mt-0.5">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-gray-900 border border-cyan-900/30 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 w-48 transition-all"
          />
        </div>
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="p-2 rounded-lg bg-gray-900 border border-cyan-900/30 text-gray-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
        )}
        <button
          onClick={onNotifClick}
          className="relative p-2 rounded-lg bg-gray-900 border border-cyan-900/30 text-gray-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
        >
          <Bell size={14} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
        <div className="flex items-center gap-2 bg-gray-900 border border-cyan-900/30 rounded-lg px-3 py-1.5">
          <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-xs font-bold text-cyan-400">
            A
          </div>
          <span className="text-gray-300 text-sm hidden sm:block">Admin</span>
        </div>
      </div>
    </header>
  );
}
