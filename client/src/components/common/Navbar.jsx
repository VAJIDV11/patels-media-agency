import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Calendar, LayoutDashboard, Menu, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/services', label: 'Services' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, getDashboardPath } = useAuth();
  const { settings } = useSite();

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-brand-gold' : 'text-gray-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-brand-dark/85 backdrop-blur-lg border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 font-heading font-bold text-lg text-white">
          <img
            src={settings.logoUrl || '/assets/gst-badge.png'}
            alt={settings.agencyName}
            className="w-9 h-9 rounded-lg object-cover border border-brand-gold/40"
          />
          <span>{settings.agencyName}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-semibold text-sm transition"
          >
            <Calendar className="w-4 h-4" />
            Book Shoot
          </Link>
          {user ? (
            <Link
              to={getDashboardPath(user.role)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-brand-border hover:border-brand-gold text-sm text-white transition"
            >
              <LayoutDashboard className="w-4 h-4 text-brand-gold" />
              Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg border border-brand-border hover:border-brand-gold text-sm text-gray-200 hover:text-white transition"
            >
              Sign In
            </Link>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
          className="md:hidden p-2 rounded-lg border border-brand-border text-gray-300 hover:text-white"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-brand-card border-b border-brand-border px-4 py-4 space-y-3">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block py-1.5 text-sm font-medium ${isActive ? 'text-brand-gold' : 'text-gray-300'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-brand-border flex flex-col gap-2">
            <Link
              to="/book"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2 rounded-lg bg-brand-gold text-brand-dark font-semibold text-sm"
            >
              Book Shoot
            </Link>
            {user ? (
              <Link
                to={getDashboardPath(user.role)}
                onClick={() => setOpen(false)}
                className="w-full text-center py-2 rounded-lg border border-brand-border text-sm text-white"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="w-full text-center py-2 rounded-lg border border-brand-border text-sm text-gray-200"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
