import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchActiveFlaggedOffers, friendlyOfferError } from '../firebase/offers';
import { fetchProductById } from '../firebase/products';
import { isOfferPubliclyVisible } from '../utils/offerStatus';
import OfferCard from '../components/ui/OfferCard';
import { CardSkeleton } from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';

export default function Offers() {
  const [offerCards, setOfferCards] = useState([]);
  const [status, setStatus] = useState('loading');
  const [now, setNow] = useState(new Date());

  const load = () => {
    setStatus('loading');
    fetchActiveFlaggedOffers()
      .then(async (offers) => {
        const currentTime = new Date();
        const visible = offers.filter((o) => isOfferPubliclyVisible(o, currentTime));
        const withProducts = await Promise.all(
          visible.map(async (offer) => ({
            offer,
            product: await fetchProductById(offer.productId),
          }))
        );
        setOfferCards(withProducts.filter((item) => item.product));
        setNow(currentTime);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(() => {
    load();
    // Refresh the countdown/status every minute using the real clock —
    // never a cached localStorage value.
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink-900">Current Offers</h1>
        <p className="mt-2 text-ink-500">
          These offers are active right now. Prices and availability may change — visit our shop
          to confirm before you buy.
        </p>
      </div>

      {status === 'loading' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      )}

      {status === 'error' && <ErrorState message={friendlyOfferError('load')} onRetry={load} />}

      {status === 'ready' && offerCards.length === 0 && (
        <EmptyState
          title="No active offers right now"
          message="Please check back soon, or browse our full product catalogue."
          action={
            <Link
              to="/products"
              className="rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 hover:bg-brand-700 transition-colors"
            >
              Browse Products
            </Link>
          }
        />
      )}

      {status === 'ready' && offerCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {offerCards.map(({ offer, product }) => (
            <OfferCard key={offer.id} offer={offer} product={product} now={now} />
          ))}
        </div>
      )}
    </div>
  );
}