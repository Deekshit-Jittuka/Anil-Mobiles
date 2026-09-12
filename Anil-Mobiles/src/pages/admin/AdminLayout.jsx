import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ownerLogout } from '../../firebase/auth';
import { useToast } from '../../context/ToastContext';

const NAV = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/offers', label: 'Offers' },
  { to: '/admin/settings', label: 'Shop Settings' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleLogout = async () => {
    await ownerLogout();
    showToast('Signed out.');
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `block px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
      isActive ? 'bg-brand-600 text-white' : 'text-ink-600 hover:bg-ink-100'
    }`;

  return (
    <div className="min-h-screen bg-ink-50 flex flex-col md:flex-row">
      <aside className="md:w-60 bg-white border-b md:border-b-0 md:border-r border-ink-100 md:min-h-screen">
        <div className="px-5 py-5 flex items-center justify-between md:block">
          <div>
            <p className="font-display font-bold text-brand-700">Admin Dashboard</p>
            <p className="text-xs text-ink-400 mt-0.5">Owner-only area</p>
          </div>
        </div>
        <nav className="px-3 pb-4 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="mt-2 text-left px-4 py-2.5 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap"
          >
            Sign Out
          </button>
        </nav>
      </aside>

      <main className="flex-1 px-4 sm:px-8 py-8 max-w-5xl">
        <Outlet />
      </main>
    </div>
  );
}