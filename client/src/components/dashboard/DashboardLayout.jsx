import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, CheckCheck, LogOut, Menu, X } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

export default function DashboardLayout({ title, navItems, activeTab, onTabChange, children }) {
  const { user, logout } = useAuth();
  const { settings } = useSite();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 60000);
    return () => clearInterval(timer);
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`).catch(() => {});
    loadNotifications();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all').catch(() => {});
    loadNotifications();
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-brand-border flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 font-heading font-bold text-lg text-white">
          <img
            src="/logo.png"
            alt={settings.agencyName}
            className="w-8 h-8 rounded-full object-cover border border-brand-gold/50"
          />
          <span>{settings.agencyName}</span>
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-4 border-b border-brand-border">
        <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
        <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase bg-brand-gold/20 text-brand-gold">
          {user?.role}
        </span>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? 'bg-brand-gold text-brand-dark font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-brand-dark'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-brand-border space-y-1">
        <Link
          to="/"
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-brand-dark transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Website</span>
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-transparent text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-brand-card border-r border-brand-border shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-brand-card border-r border-brand-border h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/70" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-brand-card/70 backdrop-blur border-b border-brand-border px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-brand-border text-gray-300"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">{title}</h1>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              aria-label="Notifications"
              className="relative p-2 rounded-lg border border-brand-border text-gray-300 hover:text-brand-gold transition"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-gold text-brand-dark text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 max-h-96 bg-brand-card border border-brand-border rounded-2xl shadow-2xl overflow-hidden z-50 flex flex-col">
                <div className="px-4 py-3 border-b border-brand-border flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11px] text-brand-gold hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>
                <div className="overflow-y-auto divide-y divide-brand-border">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-gray-400 text-center">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n._id}
                        onClick={() => markRead(n._id)}
                        className={`w-full text-left p-3.5 hover:bg-brand-dark/60 transition ${
                          !n.isRead ? 'bg-brand-gold/5' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">{n.title}</span>
                          {!n.isRead && <span className="w-2 h-2 rounded-full bg-brand-gold shrink-0" />}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            <Link
              to="/book"
              className="hidden sm:inline-block px-3.5 py-1.5 rounded-lg bg-brand-gold/15 text-brand-gold text-xs font-semibold hover:bg-brand-gold hover:text-brand-dark transition"
            >
              + New Booking
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
