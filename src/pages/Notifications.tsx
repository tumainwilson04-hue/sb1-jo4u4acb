import { useEffect, useState } from 'react';
import { Bell, AlertTriangle, CheckCircle, Info, Zap, Check } from 'lucide-react';
import { supabase, Notification } from '../lib/supabase';

const typeConfig: Record<string, { icon: React.ComponentType<{size?:number;className?:string}>, color: string, bg: string, border: string, label: string }> = {
  info: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', label: 'Info' },
  warning: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Warning' },
  success: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Success' },
  urgent: { icon: Zap, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Urgent' },
};

export default function Notifications({ onCountChange }: { onCountChange: (n: number) => void }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newType, setNewType] = useState<'info' | 'warning' | 'success' | 'urgent'>('info');
  const [newRole, setNewRole] = useState('all');
  const [sending, setSending] = useState(false);

  const fetchNotifs = () => {
    supabase.from('notifications').select('*').order('created_at', { ascending: false })
      .then(({ data }) => {
        const notifs = data || [];
        setNotifications(notifs);
        onCountChange(notifs.filter(n => !n.is_read).length);
        setLoading(false);
      });
  };

  useEffect(() => { fetchNotifs(); }, []);

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    const updated = notifications.map(n => n.id === id ? { ...n, is_read: true } : n);
    setNotifications(updated);
    onCountChange(updated.filter(n => !n.is_read).length);
  };

  const markAllRead = async () => {
    await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    const updated = notifications.map(n => ({ ...n, is_read: true }));
    setNotifications(updated);
    onCountChange(0);
  };

  const sendNotification = async () => {
    if (!newTitle || !newMessage) return;
    setSending(true);
    const { data } = await supabase.from('notifications').insert({
      title: newTitle,
      message: newMessage,
      type: newType,
      target_role: newRole,
      is_read: false,
    }).select().single();
    if (data) {
      const updated = [data, ...notifications];
      setNotifications(updated);
      onCountChange(updated.filter(n => !n.is_read).length);
    }
    setNewTitle('');
    setNewMessage('');
    setSending(false);
  };

  const filtered = typeFilter === 'all' ? notifications : notifications.filter(n => n.type === typeFilter);

  return (
    <div className="p-6 space-y-6">
      {/* Send notification panel */}
      <div className="bg-gray-900 border border-cyan-900/20 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Bell size={16} className="text-cyan-400" />
          Send Notification
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5 block">Title</label>
            <input
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              placeholder="Notification title..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
          <div>
            <label className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5 block">Target Role</label>
            <select
              value={newRole}
              onChange={e => setNewRole(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-cyan-500/50"
            >
              {['all','Driver','Operations','Support','Warehouse','Technology'].map(r => (
                <option key={r} value={r}>{r === 'all' ? 'All Employees' : r}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mb-4">
          <label className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5 block">Message</label>
          <textarea
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            placeholder="Notification message..."
            rows={2}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 resize-none"
          />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {(['info','warning','success','urgent'] as const).map(t => {
              const conf = typeConfig[t];
              const Icon = conf.icon;
              return (
                <button
                  key={t}
                  onClick={() => setNewType(t)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition-all ${
                    newType === t ? `${conf.bg} ${conf.color} ${conf.border}` : 'bg-gray-800 text-gray-500 border-gray-700'
                  }`}
                >
                  <Icon size={12} />
                  {conf.label}
                </button>
              );
            })}
          </div>
          <button
            onClick={sendNotification}
            disabled={!newTitle || !newMessage || sending}
            className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-gray-950 font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>

      {/* Filter & actions */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          {(['all','urgent','warning','info','success'] as const).map(t => {
            const conf = t !== 'all' ? typeConfig[t] : null;
            const active = typeFilter === t;
            return (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  active
                    ? conf ? `${conf.bg} ${conf.color} ${conf.border}` : 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25'
                    : 'bg-gray-900 text-gray-400 border-gray-800 hover:border-gray-700'
                }`}
              >
                {t === 'all' ? 'All' : typeConfig[t].label}
              </button>
            );
          })}
        </div>
        <button
          onClick={markAllRead}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
        >
          <Check size={12} />
          Mark all read
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(n => {
            const conf = typeConfig[n.type];
            const Icon = conf.icon;
            return (
              <div
                key={n.id}
                className={`bg-gray-900 border rounded-xl p-4 transition-all ${
                  !n.is_read ? `${conf.border} shadow-md` : 'border-gray-800/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${conf.bg} border ${conf.border}`}>
                    <Icon size={16} className={conf.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-semibold ${n.is_read ? 'text-gray-400' : 'text-white'}`}>{n.title}</p>
                          {!n.is_read && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse flex-shrink-0" />}
                        </div>
                        <p className="text-gray-500 text-xs mt-0.5">{n.message}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-gray-600 text-xs">{new Date(n.created_at).toLocaleDateString()}</p>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${conf.bg} ${conf.color} mt-0.5 inline-block`}>
                          {n.target_role}
                        </span>
                      </div>
                    </div>
                    {!n.is_read && (
                      <button
                        onClick={() => markRead(n.id)}
                        className="mt-2 text-xs text-gray-500 hover:text-gray-300 transition-colors flex items-center gap-1"
                      >
                        <Check size={10} /> Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
