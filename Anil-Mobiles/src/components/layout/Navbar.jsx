import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useShopSettings } from '../../hooks/useShopSettings';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products' },
  { to: '/offers', label: 'Offers' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { settings } = useShopSettings();

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
      isActive ? 'text-brand-700 bg-brand-50' : 'text-ink-600 hover:text-brand-700 hover:bg-ink-50'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-ink-100">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-brand-700 text-lg">
          <span className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center text-sm">
            {settings.shopName?.trim()?.[0]?.toUpperCase() || 'S'}
          </span>
          <span className="hidden sm:inline">{settings.shopName}</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/owner-login"
            className="ml-2 px-4 py-2 rounded-lg text-sm font-semibold border border-brand-600 text-brand-700 hover:bg-brand-50 transition-colors"
          >
            Owner Login
          </Link>
        </div>

        <button
          className="md:hidden p-2 rounded-lg text-ink-700 hover:bg-ink-100"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-ink-100 bg-white px-4 py-3 flex flex-col gap-1">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/owner-login"
            onClick={() => setOpen(false)}
            className="mt-1 px-3 py-2 rounded-lg text-sm font-semibold border border-brand-600 text-brand-700 text-center"
          >
            Owner Login
          </Link>
        </div>
      )}
    </header>
  );
}