import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllProducts } from '../../firebase/products';
import { fetchAllOffers } from '../../firebase/offers';
import { getOfferStatus } from '../../utils/offerStatus';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('loading');

  const load = () => {
    setStatus('loading');
    Promise.all([fetchAllProducts(), fetchAllOffers()])
      .then(([products, offers]) => {
        const now = new Date();
        setStats({
          totalProducts: products.length,
          available: products.filter((p) => p.availability === 'Available').length,
          outOfStock: products.filter((p) => p.availability === 'Out of Stock').length,
          activeOffers: offers.filter((o) => o.active && getOfferStatus(o, now) === 'active').length,
        });
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(load, []);

  if (status === 'loading') return <Loader label="Loading dashboard..." />;
  if (status === 'error') return <ErrorState message="Could not load dashboard stats." onRetry={load} />;

  const cards = [
    { label: 'Total Products', value: stats.totalProducts, to: '/admin/products' },
    { label: 'Available Products', value: stats.available, to: '/admin/products' },
    { label: 'Out of Stock', value: stats.outOfStock, to: '/admin/products' },
    { label: 'Active Offers', value: stats.activeOffers, to: '/admin/offers' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink-900">Dashboard</h1>
      <p className="mt-1 text-ink-500 text-sm">A quick overview of your catalogue, calculated live.</p>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="rounded-xl2 bg-white border border-ink-100 p-5 hover:border-brand-300 hover:shadow-card transition-all"
          >
            <p className="text-3xl font-bold text-ink-900">{card.value}</p>
            <p className="mt-1 text-sm text-ink-500">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid sm:grid-cols-2 gap-4">
        <Link
          to="/admin/products/new"
          className="rounded-xl2 border border-brand-200 bg-brand-50 p-5 hover:bg-brand-100 transition-colors"
        >
          <p className="font-semibold text-brand-800">+ Add a new product</p>
          <p className="mt-1 text-sm text-brand-700">Upload an image, set the price and go live instantly.</p>
        </Link>
        <Link
          to="/admin/offers/new"
          className="rounded-xl2 border border-leaf-200 bg-leaf-50 p-5 hover:bg-leaf-100 transition-colors"
        >
          <p className="font-semibold text-leaf-700">+ Create a new offer</p>
          <p className="mt-1 text-sm text-leaf-700">Pick an existing product and set a limited-time price.</p>
        </Link>
      </div>
    </div>
  );
}