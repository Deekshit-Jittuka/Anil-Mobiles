import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchProductById, friendlyProductError } from '../firebase/products';
import { fetchOffersForProduct } from '../firebase/offers';
import { isOfferPubliclyVisible } from '../utils/offerStatus';
import { formatPrice, formatDate } from '../utils/format';
import StatusBadge from '../components/ui/StatusBadge';
import Loader from '../components/ui/Loader';
import ErrorState from '../components/ui/ErrorState';

export default function ProductDetails() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [activeOffer, setActiveOffer] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error | missing

  const load = () => {
    setStatus('loading');
    fetchProductById(productId)
      .then(async (p) => {
        if (!p) {
          setStatus('missing');
          return;
        }
        setProduct(p);
        const offers = await fetchOffersForProduct(productId);
        const visible = offers.find((o) => isOfferPubliclyVisible(o));
        setActiveOffer(visible || null);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  if (status === 'loading') {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader label="Loading product..." />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <ErrorState message={friendlyProductError('load')} onRetry={load} />
      </div>
    );
  }

  if (status === 'missing') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-ink-900">Product not found</h1>
        <p className="mt-2 text-ink-500">{friendlyProductError('missing')}</p>
        <Link
          to="/products"
          className="mt-6 inline-flex rounded-lg bg-brand-600 text-white font-semibold px-6 py-3 hover:bg-brand-700 transition-colors"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const specs = (product.specifications || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-brand-700"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="rounded-xl2 overflow-hidden bg-ink-50 border border-ink-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover max-h-[480px]"
          />
        </div>

        <div>
          <p className="text-sm font-semibold text-brand-600 uppercase tracking-wide">
            {product.category}
          </p>
          <h1 className="mt-1 text-3xl font-bold text-ink-900">{product.name}</h1>

          <div className="mt-4 flex items-center gap-3">
            <StatusBadge status={product.availability} />
          </div>

          <div className="mt-6">
            {activeOffer ? (
              <div className="rounded-xl2 border border-leaf-200 bg-leaf-50 p-4">
                <p className="text-xs font-bold text-leaf-700 uppercase tracking-wide">
                  {activeOffer.title}
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-leaf-700">
                    {formatPrice(activeOffer.offerPrice)}
                  </span>
                  <span className="text-base text-ink-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-500">
                  Offer ends {formatDate(activeOffer.expiryDateTime)}
                </p>
              </div>
            ) : (
              <span className="text-3xl font-bold text-ink-900">{formatPrice(product.price)}</span>
            )}
          </div>

          {product.description && (
            <p className="mt-6 text-ink-600 leading-relaxed">{product.description}</p>
          )}

          {specs.length > 0 && (
            <div className="mt-6">
              <h2 className="font-semibold text-ink-800 mb-2">Specifications</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-ink-600">
                {specs.map((spec, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-brand-600" aria-hidden="true">•</span>
                    {spec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 rounded-xl2 bg-brand-50 border border-brand-100 p-4">
            <p className="text-sm font-semibold text-brand-800">
              Visit our physical shop to purchase this product.
            </p>
            <Link
              to="/contact"
              className="mt-2 inline-flex text-sm font-semibold text-brand-700 hover:underline"
            >
              Get shop address &amp; directions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}