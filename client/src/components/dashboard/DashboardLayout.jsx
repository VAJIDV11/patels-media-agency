import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

export default function DashboardLayout({ title, navItems, activeTab, onTabChange, children }) {
  const { user, logout } = useAuth();
  const { settings } = useSite();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
    <div className="min-h-screen bg-brand-dark text-white flex">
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
          <Link
            to="/book"
            className="hidden sm:inline-block px-3.5 py-1.5 rounded-lg bg-brand-gold/15 text-brand-gold text-xs font-semibold hover:bg-brand-gold hover:text-brand-dark transition"
          >
            + New Booking
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
