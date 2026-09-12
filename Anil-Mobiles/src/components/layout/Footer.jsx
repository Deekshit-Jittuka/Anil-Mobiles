import { Link } from 'react-router-dom';
import { useShopSettings } from '../../hooks/useShopSettings';

export default function Footer() {
  const { settings } = useShopSettings();

  return (
    <footer className="bg-ink-900 text-ink-200 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <h2 className="text-white font-display font-bold text-lg">{settings.shopName}</h2>
          <p className="mt-2 text-sm text-ink-400 max-w-xs">
            Your trusted mobile &amp; electronics store. Browse online, purchase in person.
          </p>
        </div>

        <div>
          <h3 className="text-white font-semibold text-sm mb-3">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white transition-colors" to="/">Home</Link></li>
            <li><Link className="hover:text-white transition-colors" to="/products">Products</Link></li>
            <li><Link className="hover:text-white transition-colors" to="/offers">Offers</Link></li>
            <li><Link className="hover:text-white transition-colors" to="/about">About</Link></li>
            <li><Link className="hover:text-white transition-colors" to="/contact">Contact</Link></li>
            <li><Link className="hover:text-white transition-colors" to="/owner-login">Owner Login</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-semibold text-sm mb-3">Visit Us</h3>
          <p className="text-sm text-ink-400">{settings.address}</p>
          <p className="text-sm text-ink-400 mt-1">{settings.phone}</p>
          <p className="text-sm text-ink-400 mt-1">{settings.openingHours}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} {settings.shopName}. All products available for purchase in-store only.
      </div>
    </footer>
  );
}