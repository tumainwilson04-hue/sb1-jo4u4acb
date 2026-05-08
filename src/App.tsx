import { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import Deliveries from './pages/Deliveries';
import Satisfaction from './pages/Satisfaction';
import Employees from './pages/Employees';
import Notifications from './pages/Notifications';
import Uploads from './pages/Uploads';
import Officers from './pages/Officers';

type Page = 'dashboard' | 'deliveries' | 'satisfaction' | 'employees' | 'uploads' | 'officers' | 'notifications';

const pageMeta: Record<Page, { title: string; subtitle: string }> = {
  dashboard: { title: 'Operations Dashboard', subtitle: 'Real-time logistics performance overview' },
  deliveries: { title: 'Delivery Tracking', subtitle: 'Monitor and manage all active shipments' },
  satisfaction: { title: 'Customer Satisfaction', subtitle: 'Ratings, NPS scores and feedback trends' },
  employees: { title: 'Employee Directory', subtitle: 'Staff performance and department overview' },
  notifications: { title: 'Notifications', subtitle: 'Employee alerts and company announcements' },
  uploads: { title: 'Company Uploads', subtitle: 'Documents, reports and media library' },
  officers: { title: 'Logistics Officers', subtitle: 'Meet the TWE leadership and field officers' },
};

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(5);

  const meta = pageMeta[page];

  return (
    <div className="flex min-h-screen bg-[#030712]">
      {/* Subtle grid background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(6,182,212,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.025) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <Sidebar
        currentPage={page}
        onNavigate={setPage}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(c => !c)}
        unreadCount={unreadCount}
      />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <TopBar
          title={meta.title}
          subtitle={meta.subtitle}
          unreadCount={unreadCount}
          onNotifClick={() => setPage('notifications')}
        />

        <main className="flex-1 overflow-auto">
          {page === 'dashboard' && <Dashboard />}
          {page === 'deliveries' && <Deliveries />}
          {page === 'satisfaction' && <Satisfaction />}
          {page === 'employees' && <Employees />}
          {page === 'notifications' && <Notifications onCountChange={setUnreadCount} />}
          {page === 'uploads' && <Uploads />}
          {page === 'officers' && <Officers />}
        </main>
      </div>
    </div>
  );
}
